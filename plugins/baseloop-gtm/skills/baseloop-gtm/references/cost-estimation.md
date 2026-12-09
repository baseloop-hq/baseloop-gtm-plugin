<!-- SYNC SOURCE: docs/reference-sources/cost-estimation.md. Run `bun run references:sync` to refresh. Do not edit directly. -->

# Cost Estimation

Estimate the planned work from live metadata and observed samples. The host controls cost presentation, sample limits and approval.

Estimate credit exposure before running workflows at scale, and explain the expected workflow quality or coverage benefits. Runtime action metadata is the starting point; rung testing is the confirmation step.

## Runtime Cost Source

Use `list_actions` to discover actions. Compact catalogs may omit prices and capability details; read each selected action's `get_action_schema`, including `creditCostHint`:

- `free`: expected to consume no Baseloop credits.
- `paid`: expected to consume credits per row, per result, or per run.
- `variable`: cost depends on provider behavior, model choice, search depth, output size, number of returned contacts, or similar runtime factors.

Treat `creditCostHint` as a planning hint, not a billable guarantee: it gives no amount. For the amount, read `creditCost` in `get_action_schema` with the planned configuration in `input` (`amount` is the most a row reserves, `base` the typical bill where an action reserves more than it bills, `billing` the unit charged and what a run with no result costs, when the action reports it), and read the balance and the plan from `get_credit_balance`. If the action's guide describes cost behavior more specifically, include that in the estimate. If metadata is missing or unclear, call it out as unknown and test on a small rung before scale. Never quote a credit figure from memory or from a skill file.

## Estimation Protocol

1. Read `get_action_schema` with the planned inputs for each selected action, including its credit cost and billing rule.
2. Gate credit-consuming actions behind free filters, lookups, blocklists, and required upstream values when the gate preserves the promised workflow quality.
3. Call `get_action_schema` for every credit-consuming action and read its `aiDescription`.
4. Estimate the first approved sample from its planned path.
5. Run that sample and inspect actual outputs, fan-out counts, skipped rows, and any provider-specific behavior.
6. Within the host's approved sample limit, calculate observed credits per successful row when usage data is available.
7. Estimate the remaining approved scope from observed pass rates and fan-out counts, not only from the original row count.
8. Keep the estimate available for budgeting. Follow the host's reporting and approval protocol before full-scale execution.

## Cost Shapes

Most workflow costs fall into a few shapes:

- **Per input row:** one action run per source row. A scheduled field pays again on every fire: each fire reserves credits for every row its run condition admits, filled cells included.
- **Per returned result:** people-finding or enrichment fan-out where cost scales with contacts or records found.
- **Per model/search workload:** AI and research actions where prompt length, web search, model choice, and output size affect consumption.
- **External account cost:** actions that are free in Baseloop but may consume quota or budget in a connected provider.

Use the live action guide to identify which shape applies.

## Outcome-Per-Credit Guidance

1. Optimize for workflow outcome per credit, not simply the lowest-cost path.
2. Filter cheap before expensive when the cheap filter is reliable: formulas, lookups, and blocklists should run before credit-consuming actions.
3. Prefer connected native actions when they solve the job cleanly. Use `creditCostHint` to explain cost/value tradeoffs, and avoid weakening the workflow just because a lower-credit alternative exists.
4. Keep enrichment, AI research, validation, fallback, or QA steps when they materially improve coverage, confidence, CRM integrity, deduplication, contact quality, deliverability, or downstream conversion.
5. Avoid redundant web search. Enable it when the task requires current web evidence, missing data recovery, or confidence that deterministic sources cannot provide.
6. Do company-level intelligence once, then propagate it to contact tables with `lookup_single_record`.
7. Never re-run upstream AI fields just to fix downstream configuration. Re-run only the field whose configuration changed.
8. Use `skipCellsWithData: true` when preserving existing good outputs. Re-running completed rows charges them again: after a config change, re-run only the test row with `skipCellsWithData: false`, and re-run completed rows only when the user asks, after stating how many rows will be charged again. Name the rows when you do: `first_one` or `custom_range` (`rowIds` for `run_fields`); a range re-run with the flag off is refused.

## Measuring recorded spend

**Chat also spends credits.** When reporting what a build or test cost, read `get_credit_balance`: `chatSpend` reports recorded chat credits separately from `list_runs` action spend. Label action-only numbers as such. Report conversation chat spend with its scope; organization totals may include other conversations. Never attribute either cumulative total to one test or add overlapping totals together. Without a before/after measurement for the same scope, the test's chat cost is unknown. The current reply and delayed usage writes may be missing, so say “recorded so far”, not final total. Missing `chatSpend` means unavailable, not free. When budgeting, leave room for continuing chat; do not promise the entire balance to actions or invent a fixed chat price.

For spend over specific dates, pass the same `startDate` (inclusive) and `endDate` (exclusive), with timezone, to `list_runs` and `get_credit_balance`. Include the entire last requested day: Nov 9 through Nov 11 ends at midnight Nov 12. Use `list_runs.creditsUsed`, which covers every matching accessible run, not a sum of the returned page; `nextOffset` is for run details. These workflow costs belong to runs **started** in the window and include reservations for unfinished runs; they are not a ledger of charges posted in the window. Report recorded chat spend separately from `chatSpend.organization` for that date range. State that inaccessible or trashed tables are excluded from workflow totals; do not call that a complete organization billing total. An unavailable total is unknown, never zero.

