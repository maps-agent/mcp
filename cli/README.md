# Maps Agent CLI

> status: live · 2026-12-01


Search Google's local-business topics from a terminal. The CLI reads from the public Maps Agent MCP server and needs Node.js 20 or later.

```sh
maps-agent search "Why is my business not showing on Google Maps?"
maps-agent fetch /pricing
maps-agent list_articles guide
maps-agent define_term "primary category"
maps-agent get_research
maps-agent find_categories plumber
maps-agent get_checklist "suspended profile"
maps-agent get_ranking_factors maps
maps-agent get_changes 2026-11-01
maps-agent get_plans
```

Add `--json` to get the structured result for use in another program. For a long page, pass `--part 2` to continue reading. `MAPS_AGENT_MCP_URL` points the CLI at another build of the server.

For MCP client setup, see [Connect your AI agent](https://maps-agent.com/agents).
