<!-- SYNC SOURCE: docs/reference-sources/patterns-more.md. Run `bun run references:sync` to refresh. Do not edit directly. -->

# Workflow Patterns: Call data and network analysis

Workflow recipes for common Baseloop GTM patterns. Each pattern shows the architecture (tables + field chains), key decisions, and autoRunCondition gating. The other groups are listed in `workflow-patterns.md`, the index.

**Runtime rule:** Action keys in these recipes are examples from workflows that existed when the pattern was written. Before using any action, call `list_actions` to choose the current backend action and `get_action_schema` to read its live `aiDescription`. If the backend action guide conflicts with a recipe, the backend guide wins.

**Nested-data note:** Patterns below that reference nested action data assume you follow the Nested Data Rule from the build skill: run the source action on 1 row, inspect `fullValue` with `get_row_details`, then reference the value with an inline path (`{{field_name.path.to.value}}`) or create an extraction field with a verified path — deliverable values the user should see get extraction columns, step-to-step wiring goes inline. Never use example paths below without confirming them against actual action output.

---

## Pattern 9: Call Data Analysis + Phone Number Workflow

**Goal:** Analyze sales call outcomes from a dialer platform by enriching call data with CRM context. Separately, receive new phone numbers from enrichment providers and push to HubSpot.

### Architecture

```
Call Data (import) → HubSpot Lookup (enrich with CRM data)
Phone Provider (webhook) → HubSpot Update (push new numbers)
```

**Call Data Table**
| # | Field | Action | autoRunCondition | Purpose |
|---|---|---|---|---|
| — | Input | import | — | Call data: user, disposition, duration, prospect, transcript, recording |
| 1 | Record ID | formula | — | Extract HubSpot Record ID from dialer link URL |
| 2 | Lookup Object | `hubspot_lookup_object` | always | Pull CRM context: last contacted, create date, LinkedIn URL, campaigns |

**New Phone Numbers Table** (`autoRunOnNewRow: true`)
| # | Field | Action | autoRunCondition | Purpose |
|---|---|---|---|---|
| 1 | Webhook | webhook | — | Receives: phone number, email, name, data provider, record ID |
| 2 | Update Object | `hubspot_update_object` | always | Push new phone number to HubSpot contact |

### Key Decisions
- **Call analytics enrichment**: Dialer call data lacks CRM context. By looking up each prospect in HubSpot, you can analyze call outcomes against CRM fields (last contacted date, campaigns, create date). This powers call strategy optimization.
- **Formula-based ID extraction**: The dialer link URL contains the HubSpot Record ID. A formula extracts it, enabling the HubSpot lookup.
- **Zero-touch phone number workflow**: External phone enrichment providers push new numbers via webhook → `autoRunOnNewRow: true` → HubSpot update. Fully automated, no manual intervention.
- **Region-specific tables**: US and EMEA phone numbers get separate tables, allowing different processing rules or providers per region.

---

## Pattern 10: LinkedIn Network Analysis (Bidirectional Cross-Table Lookup)

**Goal:** Analyze a team member's LinkedIn connections to find contacts at target companies, and find which companies in the target list have known connections.

### Architecture

```
Companies (webhook) ←→ People (webhook)
    ↕ HubSpot Lookup                    ↕ lookup_multiple_records
```

**Companies Table**
| # | Field | Action | autoRunCondition | Purpose |
|---|---|---|---|---|
| 1 | Webhook | webhook | — | Company data from LinkedIn export |
| 2 | Lookup People | `lookup_multiple_records` | always | Find connections at this company |
| 3 | Lookup People (alt) | `lookup_multiple_records` | always | Second lookup (different matching criteria) |
| 4 | HubSpot Lookup | `hubspot_lookup_object` | always | Pull account tier, owner, external data ID |
| 5 | HubSpot Lookup (engagement) | `hubspot_lookup_object` | always | Pull Notes Last Contacted separately |

**People Table**
| # | Field | Action | autoRunCondition | Purpose |
|---|---|---|---|---|
| 1 | Webhook | webhook | — | Contact data from LinkedIn export |
| 2 | Lookup Companies | `lookup_multiple_records` | always | Find which target companies this person connects to |

### Key Decisions
- **Bidirectional cross-table lookup**: Companies → lookup_multiple_records → People, AND People → lookup_multiple_records → Companies. Creates a network graph: "which connections work at target accounts?"
- **Multiple HubSpot lookups on same table**: One lookup for account data, a separate lookup for engagement data. Different HubSpot endpoints or property sets may require separate queries.
- **Warm introduction identification**: By matching LinkedIn connections against target accounts, sales reps can identify warm introduction paths instead of cold outreach.
