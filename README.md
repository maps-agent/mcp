# Maps Agent MCP

![Maps Agent MCP](assets/cover.png)

Find guides, studies and definitions about Google Business Profile and local SEO. Use sources on reviews, categories and Google Maps rankings, and request a public profile audit where available.

- **MCP** `https://maps-agent.com/mcp` (Streamable HTTP). No sign-in or API key. Some tools submit data, see "What a call sends".
- **MCP Registry** `com.maps-agent/knowledge` · `1.4.0`
- **Skills** [`maps-agent`](skills/maps-agent/SKILL.md), [`profile-owner-week`](skills/profile-owner-week/SKILL.md), [`profile-self-audit`](skills/profile-self-audit/SKILL.md), [`profile-suspended`](skills/profile-suspended/SKILL.md)

## Tools

| Tool | Purpose |
| --- | --- |
| `search` | Search Maps Agent knowledge |
| `fetch` | Read a page in full |
| `list_articles` | List published pages |
| `define_term` | Define a local SEO term |
| `get_research` | Read a study with its method |
| `get_ranking_factors` | What moves a place in Google Maps and AI answers |
| `get_checklist` | Get a checklist or template |
| `find_categories` | Find Google Business Profile categories |
| `get_changes` | What Google changed |
| `get_plans` | Maps Agent plans and prices |
| `audit_business` | Audit a business on Google Maps |
| `send_feedback` | Send Maps Agent feedback |

## Tool reference

Generated from the live `tools/list`. `*` marks a required input.

| Tool | What it answers | Inputs | Returns | Access |
| --- | --- | --- | --- | --- |
| `search` | Search everything Maps Agent publishes about Google Maps and Google Business Profile for local businesses, in titles and in the full text of every page: answers, guides, research, glossary, blog, industry pages, the changelog and the site's own pages. | `query`* (string), `form` (string), `limit` (integer) | structured: `query`, `results`, `terms`; text summary | read-only |
| `fetch` | The full text of one maps-agent.com page as markdown: title, canonical URL, last-updated date, the answer-first opening, the body with tables, FAQs and numbered sources. | `id`* (string), `part` (integer), `detail` (string), `form` (string) | structured: `id`, `form`, `slug`, `title`, `summary`, `topic`, `updated`, `url` ...; text summary | read-only |
| `list_articles` | What Maps Agent has published, newest first. | `form` (string), `topic` (string), `limit` (integer), `offset` (integer) | structured: `forms`, `form`, `topic`, `total`, `offset`, `results`, `terms`; text summary | read-only |
| `define_term` | What a Google Maps, Google Business Profile or local SEO term means, from the Maps Agent glossary, with the page to cite: 'what does map pack mean', 'primary category', 'local citation', 'review gating', 'service area business'. | `term`* (string) | structured: `term`, `id`, `form`, `slug`, `title`, `summary`, `topic`, `updated` ...; text summary | read-only |
| `get_research` | One Maps Agent research or statistics page: findings, published key figures, sources and datasets. | `ref` (string), `part` (integer), `detail` (string), `limit` (integer), `offset` (integer) | structured: `id`, `form`, `slug`, `title`, `summary`, `topic`, `updated`, `url` ...; text summary | read-only |
| `get_ranking_factors` | Maps Agent's published summary of what moves a local business up in Google Maps results (scope maps) or into AI assistants' answers (scope ai_answers), each factor with its method and public sources. | `scope` (string), `part` (integer), `detail` (string) | structured: `scope`, `published`, `id`, `form`, `slug`, `title`, `summary`, `topic` ...; text summary | read-only |
| `get_checklist` | One of Maps Agent's published checklists and templates for a Google Business Profile task, in full as markdown with its page URL: launching a profile, a suspension appeal, verification, moving, reviews, holiday hours, monthly upkeep and more. | `topic` (string), `limit` (integer), `part` (integer), `detail` (string) | structured: `query`, `id`, `form`, `slug`, `title`, `summary`, `topic`, `updated` ...; text summary | read-only |
| `find_categories` | Look up Google's official US English Business Profile category names and IDs for a trade or business type, such as 'plumber' or 'pediatric dentist'. | `query`* (string), `limit` (integer) | structured: `query`, `market`, `updated`, `source`, `guidance`, `selection`, `categories`, `industry` ...; text summary | read-only |
| `get_changes` | Dated changes to Google Business Profile, Google Maps and local Search from the Maps Agent changelog, newest first, each with its date, what changed, the source to open and our story when we wrote one. | `since` (string), `limit` (integer) | structured: `since`, `total`, `updated`, `url`, `changes`, `terms`; text summary | read-only |
| `get_plans` | The Maps Agent plans with their monthly price, what each includes, whether a plan can be started now or has a waitlist, the next step and the page to take it on maps-agent.com, and the billing terms (month to month, refunds, cancelling). | none | structured: `plans`, `availability_updated`, `billing`, `url`, `terms`; text summary | read-only |
| `audit_business` | Start a free Google Maps visibility audit using the exact business name, city, region, country and Google Maps place ID. | `business_name` (string), `location` (string), `place_id` (string), `report_id` (string) | structured: `status`, `report_id`, `url`, `reused`, `code`, `http_status`, `retry_after_seconds`, `terms`; text summary | sends data |
| `send_feedback` | Report missing data, a data error or a request to Maps Agent. | `kind`* (string), `message`* (string) | structured: `recorded`, `url`, `terms`; text summary | sends data |

### What a call sends

Read-only tools send only the question you ask. These tools submit data:

- `audit_business` - Start a free Google Maps visibility audit using the exact business name, city, region, country and Google Maps place ID. The call sends its inputs (`business_name` (string), `location` (string), `place_id` (string), `report_id` (string)) to https://maps-agent.com.
- `send_feedback` - Report missing data, a data error or a request to Maps Agent. The call sends its inputs (`kind`* (string), `message`* (string)) to https://maps-agent.com.

## One-click installation

[Claude](https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=Maps%20Agent&connectorUrl=https%3A%2F%2Fmaps-agent.com%2Fmcp) · [Cursor](https://cursor.com/install-mcp?name=maps-agent&config=eyJ1cmwiOiJodHRwczovL21hcHMtYWdlbnQuY29tL21jcCJ9) · [VS Code](https://vscode.dev/redirect?url=vscode%3Amcp%2Finstall%3F%257B%2522name%2522%253A%2522maps-agent%2522%252C%2522type%2522%253A%2522http%2522%252C%2522url%2522%253A%2522https%253A%252F%252Fmaps-agent.com%252Fmcp%2522%257D) · [Kiro](https://kiro.dev/launch/mcp/add?name=maps-agent&config=%7B%22url%22%3A%22https%3A%2F%2Fmaps-agent.com%2Fmcp%22%7D) · [Goose](goose://extension?url=https%3A%2F%2Fmaps-agent.com%2Fmcp&type=streamable_http&timeout=300&id=maps-agent&name=Maps%20Agent&description=Find%20Google%20Business%20Profile%20guides%2C%20local%20SEO%20research%20and%20practical%20answers.) · [Qoder](qoder://aicoding.aicoding-deeplink/mcp/add?name=maps-agent&config=JTdCJTIydXJsJTIyJTNBJTIyaHR0cHMlM0ElMkYlMkZtYXBzLWFnZW50LmNvbSUyRm1jcCUyMiU3RA%3D%3D) · [Replit](https://replit.com/integrations?mcp=eyJkaXNwbGF5TmFtZSI6Ik1hcHMgQWdlbnQiLCJiYXNlVXJsIjoiaHR0cHM6Ly9tYXBzLWFnZW50LmNvbS9tY3AifQ%3D%3D) · [LM Studio](lmstudio://add_mcp?name=maps-agent&config=eyJ1cmwiOiJodHRwczovL21hcHMtYWdlbnQuY29tL21jcCJ9)

If GitHub hides the application links, paste the corresponding link into your browser:

- Goose - `goose://extension?url=https%3A%2F%2Fmaps-agent.com%2Fmcp&type=streamable_http&timeout=300&id=maps-agent&name=Maps%20Agent&description=Find%20Google%20Business%20Profile%20guides%2C%20local%20SEO%20research%20and%20practical%20answers.`
- Qoder - `qoder://aicoding.aicoding-deeplink/mcp/add?name=maps-agent&config=JTdCJTIydXJsJTIyJTNBJTIyaHR0cHMlM0ElMkYlMkZtYXBzLWFnZW50LmNvbSUyRm1jcCUyMiU3RA%3D%3D`
- LM Studio - `lmstudio://add_mcp?name=maps-agent&config=eyJ1cmwiOiJodHRwczovL21hcHMtYWdlbnQuY29tL21jcCJ9`

[Install link data](install-links.json)

```sh
claude mcp add --transport http maps-agent https://maps-agent.com/mcp
claude plugin install maps-agent --marketplace maps-agent/mcp
codex mcp add maps-agent --url https://maps-agent.com/mcp
agy plugin install https://github.com/maps-agent/mcp/tree/main/antigravity/maps-agent
gemini extensions install https://github.com/maps-agent/mcp
```

## Command line

```sh
npx maps-agent --help
npx maps-agent --json search "How do I get more Google reviews for my local business?"
```

The CLI calls the same MCP server; `--json` prints the structured result for programs.
Source: [cli/](cli/), npm: [`maps-agent`](https://www.npmjs.com/package/maps-agent), releases are published from this repository by GitHub Actions (npm trusted publishing).

## Glama

[![Maps Agent MCP server](https://glama.ai/mcp/servers/maps-agent/mcp/badges/score.svg)](https://glama.ai/mcp/servers/maps-agent/mcp)

On the [Glama listing](https://glama.ai/mcp/servers/maps-agent/mcp) you can browse the tools, check the quality score and try the server online in the [MCP Inspector](https://glama.ai/mcp/inspector) before installing it.

## Package formats

| Client | File |
| --- | --- |
| Claude | [marketplace.json](.claude-plugin/marketplace.json) |
| ChatGPT / Codex | [plugin.json](openai/maps-agent/plugin.json) · [marketplace.json](.agents/plugins/marketplace.json) |
| Antigravity | [plugin.json](antigravity/maps-agent/plugin.json) |
| Gemini CLI | [gemini-extension.json](gemini-extension.json) · [Skills](skills/) |
| Cursor | [plugin.json](.cursor-plugin/plugin.json) |
| Kiro | [POWER.md](kiro/maps-agent/POWER.md) |
| Kilo | [MCP.yaml](MCP.yaml) |
| Cline | [entry.json](entry.json) · [llms-install.md](llms-install.md) |
| Devin | [plugin.json](devin/maps-agent/.devin-plugin/plugin.json) |
| Agent Plugins | [plugin.json](plugin.json) |
| MCP Registry | [server.json](server.json) |

## Example questions

- How do I get more Google reviews for my local business?
- How should I choose my Google Business Profile primary category?
- What does proximity mean in Google Maps rankings?

## Terms and privacy

- [Terms](https://maps-agent.com/terms)
- [Privacy](https://maps-agent.com/privacy)
- Support: hello@maps-agent.com
- [MIT](LICENSE) · [Changelog](CHANGELOG.md)

The MIT license covers the files of this repository (manifests, skill text). Data and photos the service returns are given under the site terms above.
