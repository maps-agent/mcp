# Maps Agent CLI

> status: live · 2026-12-04


Read Maps Agent's Google Maps and Google Business Profile knowledge from a terminal. The CLI calls the public Maps Agent MCP server (`https://maps-agent.com/mcp`), one command per tool, and needs Node.js 20 or later. No login or key.

```sh
npx maps-agent search "Why is my business not showing on Google Maps?"
npx maps-agent fetch /pricing
npx maps-agent list_articles guide
npx maps-agent define_term "primary category"
npx maps-agent get_research
npx maps-agent find_categories plumber
npx maps-agent get_checklist "suspended profile"
npx maps-agent get_ranking_factors maps
npx maps-agent get_changes 2026-11-01
npx maps-agent get_plans
npx maps-agent send_feedback missing_data "No checklist for a moved business"
npx maps-agent audit_business --name "Joe's Plumbing" --location "Austin, TX, USA" --place-id ChIJ...
npx maps-agent audit_business --report-id <report_id>
```

Or install it once: `npm install -g maps-agent`, then `maps-agent --help`.

**For agents and scripts.** Output is JSON with `--json`, and also when it does not go to a terminal; `--text` keeps text in a pipe. Exit code 0 on success, 1 on any error; in JSON the error is `{"error":{"message":"...","code":"..."}}` on stderr (`INVALID_ARGUMENTS`, `NETWORK_ERROR`, `RATE_LIMITED`, `HTTP_<status>`, or the tool's own code). The CLI never asks a question while it runs.

For a long page, pass `--part 2` to continue reading. `audit_business` shares the MCP server's audit share for all agents (5 an hour and 10 a day). `MAPS_AGENT_MCP_URL` points the CLI at another build of the server.

For MCP client setup, see [Connect your AI agent](https://maps-agent.com/agents).
