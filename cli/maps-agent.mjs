#!/usr/bin/env node
import { parseArgs } from "node:util";
import { readFileSync } from "node:fs";

// MAPS_AGENT_MCP_URL points the CLI at another build of the same server (a local check); the default is the public one.
const endpoint = process.env.MAPS_AGENT_MCP_URL || "https://maps-agent.com/mcp";
const { version } = JSON.parse(readFileSync(new URL("./package.json", import.meta.url), "utf8"));

// One command per tool of the server, named as the tool (corp AGENT-EXPERIENCE §11.4). `arg` takes the words after the
// command; `flags` map options to tool arguments.
const commands = new Map([
  ["search", { arg: "query", hint: "<question>", required: true, example: 'search "Why is my business not showing on Google Maps?"' }],
  ["fetch", { arg: "id", hint: "<page URL, path or ID>", required: true, example: "fetch /pricing" }],
  ["list_articles", { arg: "form", hint: "[form]", example: "list_articles guide" }],
  ["define_term", { arg: "term", hint: "<term>", required: true, example: 'define_term "primary category"' }],
  ["get_research", { arg: "ref", hint: "[study URL, path or slug]", example: "get_research" }],
  ["get_checklist", { arg: "topic", hint: "[task, e.g. suspended profile]", example: 'get_checklist "suspended profile"' }],
  ["get_ranking_factors", { arg: "scope", hint: "[maps|ai_answers]", example: "get_ranking_factors maps" }],
  ["find_categories", { arg: "query", hint: "<business type>", required: true, example: "find_categories plumber" }],
  ["get_changes", { arg: "since", hint: "[YYYY-MM-DD]", example: "get_changes 2026-11-01" }],
  ["get_plans", { hint: "", example: "get_plans" }],
  ["send_feedback", {
    hint: "<missing_data|data_error|request> <message>",
    example: 'send_feedback missing_data "No checklist for a moved business"',
    build: (words) => {
      const [kind, ...message] = words;
      if (!kind || !message.length) throw usageError("Provide a kind (missing_data, data_error or request) and a message for send_feedback.");
      return { kind, message: message.join(" ") };
    },
  }],
  ["audit_business", {
    hint: "--name <business> --location <city, region, country> --place-id <id> | --report-id <id>",
    example: 'audit_business --name "Joe\'s Plumbing" --location "Austin, TX, USA" --place-id ChIJ...',
    build: (words, values) => {
      if (words.length) throw usageError("audit_business takes options, not words: --name, --location and --place-id, or --report-id.");
      if (values["report-id"] !== undefined) return { report_id: values["report-id"] };
      const args = { business_name: values.name, location: values.location, place_id: values["place-id"] };
      if (Object.values(args).some((v) => v === undefined)) throw usageError("Provide --name, --location and --place-id, or --report-id to check a started audit.");
      return args;
    },
  }],
]);
const PAGED = new Set(["fetch", "get_research", "get_checklist", "get_ranking_factors"]);
const OPTIONS = {
  help: { type: "boolean", short: "h" },
  version: { type: "boolean", short: "v" },
  json: { type: "boolean" },
  text: { type: "boolean" },
  part: { type: "string" },
  name: { type: "string" },
  location: { type: "string" },
  "place-id": { type: "string" },
  "report-id": { type: "string" },
};

const usage = [
  `maps-agent ${version} - Maps Agent's Google Maps knowledge from the terminal, through ${endpoint}`,
  "",
  "Usage: maps-agent [--json | --text] [--part <number>] <command> [argument]",
  "",
  "Commands (one per tool of the Maps Agent MCP server):",
  ...Array.from(commands, ([name, { hint }]) => `  ${name} ${hint}`.trimEnd()),
  "",
  "Examples:",
  ...Array.from(commands.values(), ({ example }) => `  maps-agent ${example}`),
  "",
  "Output is JSON with --json or when it does not go to a terminal (--text keeps text). An error exits 1;",
  "in JSON it is {\"error\":{\"message\":...,\"code\":...}} on stderr.",
].join("\n");

function usageError(message) {
  return Object.assign(new Error(message), { code: "INVALID_ARGUMENTS" });
}

/** The asked command as one tools/call, or null for help and version. */
function readCommand(argv) {
  const { values, positionals: [name, ...words] } = parseArgs({ args: argv, options: OPTIONS, allowPositionals: true });
  const json = Boolean(values.json) || (!values.text && !process.stdout.isTTY);
  if (values.version) return { json, print: version };
  if (values.help || !name) return { json, print: usage };

  const command = commands.get(name);
  if (!command) throw usageError(`Unknown command: ${name}. Run maps-agent --help for the list.`);
  let args;
  if (command.build) {
    args = command.build(words, values);
  } else {
    const value = words.join(" ").trim();
    if (command.required && !value) throw usageError(`Provide ${command.hint} for ${name}.`);
    if (value && !command.arg) throw usageError(`${name} takes no argument.`);
    args = value ? { [command.arg]: value } : {};
  }
  if (values.part !== undefined) {
    if (!PAGED.has(name) || (name === "get_research" && !args.ref)) {
      throw usageError("Use --part with fetch, a named study, get_checklist or get_ranking_factors.");
    }
    const part = Number(values.part);
    if (!Number.isSafeInteger(part) || part < 1) throw usageError("Provide a positive integer for --part.");
    args.part = part;
  }
  return { name, args, json };
}

async function call({ name, args }) {
  let response;
  try {
    response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream", "User-Agent": `maps-agent-cli/${version}` },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args } }),
      signal: AbortSignal.timeout(name === "audit_business" ? 60_000 : 20_000),
    });
  } catch (error) {
    throw Object.assign(new Error(`Could not reach ${endpoint}: ${error.message}`), { code: "NETWORK_ERROR" });
  }
  if (response.status === 429) throw Object.assign(new Error("Too many requests: about 60 a minute per address. Try again in a minute."), { code: "RATE_LIMITED" });
  if (!response.ok) throw Object.assign(new Error(`HTTP ${response.status} from ${endpoint}`), { code: `HTTP_${response.status}` });

  const { result, error } = await response.json();
  if (error || !result) throw Object.assign(new Error(error?.message ?? "No result from Maps Agent"), { code: error ? `RPC_${error.code}` : "NO_RESULT" });
  const text = result.content?.filter(({ type }) => type === "text").map(({ text: t }) => t).join("\n\n");
  if (result.isError) throw Object.assign(new Error(text || "Maps Agent returned an error"), { code: result.structuredContent?.code ?? "TOOL_ERROR" });
  return { result, text };
}

function print({ result, text }, json) {
  if (json) {
    console.log(JSON.stringify(result.structuredContent ?? result.content, null, 2));
    return;
  }
  // The text block carries the whole answer (1.4.0: a page's markdown rides in the text and in the structure).
  // A server before 1.4.0 kept a page's markdown in the structure only.
  const { body_markdown: body, part, total_parts: total } = result.structuredContent ?? {};
  console.log(body && !text?.includes(body) ? body : text);
  if (part < total) console.error(`Part ${part} of ${total}. Pass --part ${part + 1} to continue.`);
}

const argv = process.argv.slice(2);
let json = argv.includes("--json") || (!argv.includes("--text") && !process.stdout.isTTY);
try {
  const request = readCommand(argv);
  json = request.json;
  if (request.print !== undefined) console.log(json && request.print === version ? JSON.stringify({ version }) : request.print);
  else print(await call(request), json);
} catch (error) {
  const code = error.code && !String(error.code).startsWith("ERR_PARSE_ARGS") ? error.code : "INVALID_ARGUMENTS";
  if (json) console.error(JSON.stringify({ error: { message: error.message, code } }));
  else console.error(`maps-agent: ${error.message}${code === "INVALID_ARGUMENTS" ? "\nRun maps-agent --help for the commands." : ""}`);
  process.exitCode = 1;
}
