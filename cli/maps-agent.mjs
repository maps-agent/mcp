#!/usr/bin/env node
import { parseArgs } from "node:util";

// MAPS_AGENT_MCP_URL points the CLI at another build of the same server (a local check); the default is the public one.
const endpoint = process.env.MAPS_AGENT_MCP_URL || "https://maps-agent.com/mcp";
const commands = new Map([
  ["search", { arg: "query", hint: "<question>", required: true }],
  ["fetch", { arg: "id", hint: "<page URL, path or ID>", required: true }],
  ["list_articles", { arg: "form", hint: "[form]" }],
  ["define_term", { arg: "term", hint: "<term>", required: true }],
  ["get_research", { arg: "ref", hint: "[study URL, path or slug]" }],
  ["get_checklist", { arg: "topic", hint: "[task, e.g. suspended profile]" }],
  ["get_ranking_factors", { arg: "scope", hint: "[maps|ai_answers]" }],
  ["find_categories", { arg: "query", hint: "<business type>", required: true }],
  ["get_changes", { arg: "since", hint: "[YYYY-MM-DD]" }],
  ["get_plans", { hint: "" }],
]);
const PAGED = new Set(["fetch", "get_research", "get_checklist", "get_ranking_factors"]);

const usage = [
  "Usage: maps-agent [--json] [--part <number>] <command> [argument]",
  ...Array.from(commands, ([name, { hint }]) => `  ${name} ${hint}`.trimEnd()),
].join("\n");

function readCommand() {
  try {
    const { values, positionals: [name, ...words] } = parseArgs({
      options: { help: { type: "boolean", short: "h" }, json: { type: "boolean" }, part: { type: "string" } },
      allowPositionals: true,
    });
    if (values.help || !name) {
      console.log(usage);
      return;
    }

    const command = commands.get(name);
    if (!command) throw new Error(`Unknown command: ${name}`);
    const value = words.join(" ").trim();
    if (command.required && !value) throw new Error(`Provide ${command.hint} for ${name}.`);
    if (value && !command.arg) throw new Error(`${name} takes no argument.`);
    const args = value ? { [command.arg]: value } : {};
    if (values.part !== undefined) {
      if (!PAGED.has(name) || (name === "get_research" && !value)) {
        throw new Error("Use --part with fetch, a named study, get_checklist or get_ranking_factors.");
      }
      const part = Number(values.part);
      if (!Number.isSafeInteger(part) || part < 1) throw new Error("Provide a positive integer for --part.");
      args.part = part;
    }
    return { name, args, json: values.json };
  } catch (error) {
    console.error(error.message, "\n" + usage);
    process.exitCode = 2;
  }
}

async function run({ name, args, json }) {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args } }),
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status} from ${endpoint}`);

  const { result, error } = await response.json();
  if (error || !result) throw new Error(error?.message ?? "No result from Maps Agent");

  const output = result.content?.filter(({ type }) => type === "text").map(({ text }) => text).join("\n\n");
  if (result.isError) throw new Error(output || "Maps Agent returned an error");
  if (json) {
    console.log(JSON.stringify(result.structuredContent ?? result.content, null, 2));
  } else {
    // The text block carries the whole answer (1.4.0: a page's markdown rides in the text and in the structure).
    // A server before 1.4.0 kept a page's markdown in the structure only.
    const { body_markdown: body, part, total_parts: total } = result.structuredContent ?? {};
    console.log(body && !output?.includes(body) ? body : output);
    if (part < total) console.error(`Part ${part} of ${total}. Pass --part ${part + 1} to continue.`);
  }
}

const request = readCommand();
if (request) {
  try {
    await run(request);
  } catch (error) {
    console.error(`maps-agent: ${error.message}`);
    process.exitCode = 1;
  }
}
