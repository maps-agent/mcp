// The CLI against a stand-in server: the request it sends and what it prints (node --test, no network).
import { test } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { execFile } from "node:child_process";
import { fileURLToPath } from "node:url";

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
  const out = await cli(url, ["search", "how", "to", "get", "reviews"]);
  server.close();
  assert.equal(out.code, 0);
  assert.match(out.stdout, /Results for reviews: 1\./);
  assert.deepEqual(calls[0].params, { name: "search", arguments: { query: "how to get reviews" } });
});

test("get_checklist takes --part and reports the next part", async () => {
  const { server, calls, url } = await serve({ isError: false, content: [{ type: "text", text: "# Checklist\n\n- [ ] Step" }], structuredContent: { part: 1, total_parts: 2, body_markdown: "- [ ] Step" } });
  const out = await cli(url, ["--part", "1", "get_checklist", "suspended profile"]);
  server.close();
  assert.equal(out.code, 0);
  assert.match(out.stdout, /- \[ \] Step/);
  assert.match(out.stderr, /--part 2/);
  assert.deepEqual(calls[0].params.arguments, { topic: "suspended profile", part: 1 });
});

test("a tool error exits 1 with its text; a bad command exits 2", async () => {
  const { server, url } = await serve({ isError: true, content: [{ type: "text", text: "Use scope maps or ai_answers." }] });
  const bad = await cli(url, ["get_ranking_factors", "everything"]);
  const unknown = await cli(url, ["nope"]);
  const extra = await cli(url, ["get_plans", "now"]);
  server.close();
  assert.equal(bad.code, 1);
  assert.match(bad.stderr, /Use scope maps or ai_answers\./);
  assert.equal(unknown.code, 2);
  assert.equal(extra.code, 2);
});
