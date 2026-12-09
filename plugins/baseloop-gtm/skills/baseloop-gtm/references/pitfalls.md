<!-- SYNC SOURCE: docs/reference-sources/pitfalls.md. Run `bun run references:sync` to refresh. Do not edit directly. -->

# Common Pitfalls: index

Known failure modes when building Baseloop workflows, cut by area. Find the pitfall by its title, then open the file named beside it. The file is in this skill's references.

**For runtime error diagnosis** (field failed, unexpected output, data not flowing), read `error-patterns.md`.

The table of run-condition operators, which every area that writes a gate needs, is inside "AND vs OR confusion in filters and autoRunConditions" in `pitfalls-tables.md`.

| Pitfall | File | Note |
|---|---|---|
| Referencing action field output instead of its fullValue data | `pitfalls-tables.md` | Also for: crm. |
| Running all rows without testing first | `pitfalls-rules.md` | |
| Send to Table: pre-creating fields in destination | `pitfalls-tables.md` | |
| Auto-dedupe deletes rows, and its key defines a duplicate | `pitfalls-tables.md` | |
| Template resolution in field mappings | `pitfalls-tables.md` | |
| Re-running AI fields upstream | `pitfalls-tables.md` | Also for: ai-research. |
| Source action not running after create_table | `pitfalls-sources.md` | |
| Missing autoRunCondition gating | `pitfalls-rules.md` | |
| Sentinel words pass every not-empty gate | `pitfalls-tables.md` | Also for: ai-research, outreach. |
| Wrong sourceArrayPath in send_for_each_item | `pitfalls-tables.md` | Also for: sources. |
| Per-candidate slot columns | `pitfalls-tables.md` | Also for: ai-research. |
| Missing parent IDs in CRM sync | `pitfalls-crm.md` | |
| Updating contact company as flat text without Company object | `pitfalls-crm.md` | |
| HubSpot property name mismatch | `pitfalls-crm.md` | |
| Placeholder IDs in runnable external fields | `pitfalls-rules.md` | |
| Running the wrong field after a config fix | `pitfalls-tables.md` | Also for: rules. |
| Formula field not evaluating correctly | `pitfalls-tables.md` | |
| Trying to run formula or data-extraction fields | `pitfalls-tables.md` | |
| Formula used for open-ended semantic classification | `pitfalls-tables.md` | Also for: ai-research, outreach. |
| Missing LinkedIn URL blocks entire enrichment chain | `pitfalls-enrichment.md` | |
| LinkedIn search returns "Not Found" for non-LinkedIn audiences | `pitfalls-sources.md` | |
| Changed-jobs filter used to find the buying committee | `pitfalls-sources.md` | |
| No blocklist check before enrichment | `pitfalls-enrichment.md` | |
| AND vs OR confusion in filters and autoRunConditions | `pitfalls-tables.md` | |
| Downstream table not auto-processing new rows | `pitfalls-tables.md` | Also for: sources. |
| Dependent columns run twice on a table with autoUpdateDependents | `pitfalls-tables.md` | |
| Not writing engagement notes for disqualification reasons | `pitfalls-crm.md` | |
| A note, task or campaign add created twice cannot be undone | `pitfalls-crm.md` | Also for: outreach. |
| Data quality issues from mismatched company names | `pitfalls-enrichment.md` | Also for: crm. |
| Enriching recently contacted accounts | `pitfalls-enrichment.md` | Also for: crm, tables. |
| Domain mismatch between input and enrichment result | `pitfalls-crm.md` | Also for: enrichment. |
| No email verification before routing | `pitfalls-outreach.md` | Also for: enrichment. |
| Credentials stored in an HTTP request field | `pitfalls-rules.md` | Also for: outreach. |
| Cloned workspace missing source-specific tags | `pitfalls-tables.md` | |
| Single HubSpot lookup returning incomplete data | `pitfalls-crm.md` | |
| Slack notifications for all outreach reply types | `pitfalls-outreach.md` | |
| Missing two-hop CRM lookup for outreach reply context | `pitfalls-outreach.md` | Also for: crm. |
| Hardcoded campaign routing with many fields | `pitfalls-outreach.md` | |
| One table per signal, persona or stage | `pitfalls-tables.md` | |
| Shortened or missing company website breaks enrichment chain | `pitfalls-enrichment.md` | |
| Web search turns off the system prompt | `pitfalls-ai-research.md` | |
| Junk replies polluting classification workflow | `pitfalls-outreach.md` | |
| Not feeding classification back to outreach platform | `pitfalls-outreach.md` | |
| Same email copy regardless of CRM usage | `pitfalls-outreach.md` | Also for: ai-research. |
| Company intelligence not propagated to contact tables | `pitfalls-ai-research.md` | Also for: enrichment. |
| Guessing paths without inspecting fullValue | `pitfalls-tables.md` | |
| HubSpot enum property mismatch | `pitfalls-crm.md` | |
| Cascading field name changes when recreating extraction fields | `pitfalls-tables.md` | |
| Using boolean/number/select types for output fields or extraction fields | `pitfalls-tables.md` | Also for: ai-research. |
| Custom AI Agent schema rejected at save time | `pitfalls-ai-research.md` | |
| Attempting to modify system fields | `pitfalls-tables.md` | |
| Copying from a table with Input source creates plain fields on destination | `pitfalls-tables.md` | Also for: sources. |
| Modifying an existing table without confirming with the user | `pitfalls-rules.md` | |

| Stalling the build on a connection the user declined | `pitfalls-rules.md` | |

| A scheduled refresh that the rest of the chain never follows | `pitfalls-tables.md` | |
