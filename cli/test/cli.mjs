// The CLI against a stand-in server: the request it sends and what it prints (node --test, no network).
import { test } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { execFile } from "node:child_process";
import { fileURLToPath } from "node:url";
import { readFileSync } from "node:fs";

const BIN = fileURLToPath(new URL("../maps-agent.mjs", import.meta.url));

function serve(reply) {
  const calls = [];
  const server = http.createServer((req, res) => {
    let body = "";
    req.on("data", (c) => { body += c; });
    req.on("end", () => {
      calls.push(JSON.parse(body));
      res.setHeader("content-type", "application/json");
      res.end(JSON.stringify({ jsonrpc: "2.0", id: 1, result: reply }));
    });
  });
  return new Promise((resolve) => server.listen(0, "127.0.0.1", () => resolve({ server, calls, url: `http://127.0.0.1:${server.address().port}/mcp` })));
}

function cli(url, args) {
  return new Promise((resolve) => execFile(process.execPath, [BIN, ...args], { env: { ...process.env, MAPS_AGENT_MCP_URL: url } },
    (error, stdout, stderr) => resolve({ code: error?.code ?? 0, stdout, stderr })));
}

test("search sends one tools/call and prints the text answer", async () => {
  const { server, calls, url } = await serve({ isError: false, content: [{ type: "text", text: "Results for reviews: 1." }], structuredContent: { results: [] } });
  const out = await cli(url, ["--text", "search", "how", "to", "get", "reviews"]);
  server.close();
  assert.equal(out.code, 0);
  assert.match(out.stdout, /Results for reviews: 1\./);
  assert.deepEqual(calls[0].params, { name: "search", arguments: { query: "how to get reviews" } });
});

test("get_checklist takes --part and reports the next part", async () => {
  const { server, calls, url } = await serve({ isError: false, content: [{ type: "text", text: "# Checklist\n\n- [ ] Step" }], structuredContent: { part: 1, total_parts: 2, body_markdown: "- [ ] Step" } });
  const out = await cli(url, ["--text", "--part", "1", "get_checklist", "suspended profile"]);
  server.close();
  assert.equal(out.code, 0);
  assert.match(out.stdout, /- \[ \] Step/);
  assert.match(out.stderr, /--part 2/);
  assert.deepEqual(calls[0].params.arguments, { topic: "suspended profile", part: 1 });
});

test("a tool error exits 1 with its text, and so does a bad command", async () => {
  const { server, url } = await serve({ isError: true, content: [{ type: "text", text: "Use scope maps or ai_answers." }] });
  const bad = await cli(url, ["--text", "get_ranking_factors", "everything"]);
  const unknown = await cli(url, ["--text", "nope"]);
  const extra = await cli(url, ["--text", "get_plans", "now"]);
  server.close();
  assert.equal(bad.code, 1);
  assert.match(bad.stderr, /Use scope maps or ai_answers\./);
  assert.equal(unknown.code, 1);
  assert.equal(extra.code, 1);
});

test("out of a terminal the output is JSON, and an error is {error: {message, code}} on stderr", async () => {
  const { server, url } = await serve({ isError: false, content: [{ type: "text", text: "Plans." }], structuredContent: { plans: [{ name: "AI Team" }] } });
  const out = await cli(url, ["get_plans"]);
  const unknown = await cli(url, ["nope"]);
  server.close();
  assert.equal(out.code, 0);
  assert.deepEqual(JSON.parse(out.stdout), { plans: [{ name: "AI Team" }] });
  assert.equal(unknown.code, 1);
  assert.equal(unknown.stdout, "");
  assert.deepEqual(Object.keys(JSON.parse(unknown.stderr).error), ["message", "code"]);
  assert.equal(JSON.parse(unknown.stderr).error.code, "INVALID_ARGUMENTS");
});

test("a tool error carries the server's code", async () => {
  const { server, url } = await serve({ isError: true, content: [{ type: "text", text: "Audits through MCP are limited." }], structuredContent: { code: "RATE_LIMITED", http_status: 429 } });
  const out = await cli(url, ["audit_business", "--report-id", "00000000-0000-4000-8000-000000000000"]);
  server.close();
  assert.equal(out.code, 1);
  assert.deepEqual(JSON.parse(out.stderr), { error: { message: "Audits through MCP are limited.", code: "RATE_LIMITED" } });
});

test("send_feedback sends a kind and a message", async () => {
  const { server, calls, url } = await serve({ isError: false, content: [{ type: "text", text: "Thank you." }], structuredContent: { recorded: true, url: "https://maps-agent.com/changelog" } });
  const out = await cli(url, ["send_feedback", "missing_data", "No", "checklist", "for", "a", "moved", "business"]);
  const bad = await cli(url, ["send_feedback", "missing_data"]);
  server.close();
  assert.equal(out.code, 0);
  assert.deepEqual(calls[0].params, { name: "send_feedback", arguments: { kind: "missing_data", message: "No checklist for a moved business" } });
  assert.equal(bad.code, 1);
  assert.equal(calls.length, 1);
});

test("audit_business starts with name, location and place ID, or checks a report ID", async () => {
  const { server, calls, url } = await serve({ isError: false, content: [{ type: "text", text: "The audit is running." }], structuredContent: { status: "pending", report_id: "r1", url: "https://maps-agent.com/audit/r1" } });
  const start = await cli(url, ["audit_business", "--name", "Joe's Plumbing", "--location", "Austin, TX, USA", "--place-id", "ChIJabc"]);
  const check = await cli(url, ["audit_business", "--report-id", "r1"]);
  const half = await cli(url, ["audit_business", "--name", "Joe's Plumbing"]);
  server.close();
  assert.equal(start.code, 0);
  assert.equal(check.code, 0);
  assert.deepEqual(calls.map((c) => c.params.arguments), [
    { business_name: "Joe's Plumbing", location: "Austin, TX, USA", place_id: "ChIJabc" },
    { report_id: "r1" },
  ]);
  assert.equal(half.code, 1);
});

test("--help names every command with an example; --version reads the package", async () => {
  const help = await cli("http://127.0.0.1:9/mcp", ["--help"]);
  const ver = await cli("http://127.0.0.1:9/mcp", ["--version"]);
  for (const name of ["search", "fetch", "list_articles", "define_term", "get_research", "get_checklist", "get_ranking_factors", "find_categories", "get_changes", "get_plans", "send_feedback", "audit_business"]) {
    assert.match(help.stdout, new RegExp(`^  ${name}\\b`, "m"), name);
    assert.match(help.stdout, new RegExp(`^  maps-agent ${name}\\b`, "m"), name);
  }
  assert.equal(JSON.parse(ver.stdout).version, JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")).version);
});

test("a server that cannot be reached is NETWORK_ERROR", async () => {
  const out = await cli("http://127.0.0.1:9/mcp", ["get_plans"]);
  assert.equal(out.code, 1);
  assert.equal(JSON.parse(out.stderr).error.code, "NETWORK_ERROR");
});
