<!-- SYNC SOURCE: docs/reference-sources/patterns-tables.md. Run `bun run references:sync` to refresh. Do not edit directly. -->

# Workflow Patterns: Tables and automation

Workflow recipes for common Baseloop GTM patterns. Each pattern shows the architecture (tables + field chains), key decisions, and autoRunCondition gating. The other groups are listed in `workflow-patterns.md`, the index.

**Runtime rule:** Action keys in these recipes are examples from workflows that existed when the pattern was written. Before using any action, call `list_actions` to choose the current backend action and `get_action_schema` to read its live `aiDescription`. If the backend action guide conflicts with a recipe, the backend guide wins.

**Nested-data note:** Patterns below that reference nested action data assume you follow the Nested Data Rule from the build skill: run the source action on 1 row, inspect `fullValue` with `get_row_details`, then reference the value with an inline path (`{{field_name.path.to.value}}`) or create an extraction field with a verified path — deliverable values the user should see get extraction columns, step-to-step wiring goes inline. Never use example paths below without confirming them against actual action output.

---

### autoRunOnNewRow Strategy
See "Downstream table not auto-processing new rows" in `pitfalls-tables.md` (held by the start, build, review and diagnose skills): when to switch `autoRunOnNewRow` on, when to leave it off, and what `update_table` refuses.

---

### autoUpdateDependents Strategy
- **Off by default, and off for one-shot enrichment tables.** It re-runs the columns that depend on a cell when its displayed value changes through `update_row`, a grid edit, or a field run (scheduled runs included), and every re-run spends credits. An import refresh and a Send to Table landing never trigger it, and a change visible only in `fullValue` (or its extraction columns) starts nothing.
- **On for tables whose values must stay in sync after the first run**, such as a scheduled research or CRM-read column that feeds a CRM update. Switch it on with `update_table` only within the approved recurring scope, following the host's cost-presentation rules.
- **Schedule chains**: A schedule re-runs only its own column, and schedules keep no order. Schedule each column whose answer must be fresh every cycle (the import, a research call, a CRM read); columns that only read other columns' output (formulas, sends, CRM writes) follow through `autoUpdateDependents`, never with their own schedule. A scheduled action field runs every row its run condition admits, filled cells included: the run condition is the per-row gate.

---

### Template Cloning for Campaign Batches
Build a workflow workspace once (with the full enrichment + qualification + lead finding + CRM sync chain), then clone it for each new campaign or data batch. Each clone gets:
- Its own data (separate from other batches)
- The same field structure and autoRunConditions
- A "Table Source" field to track which batch rows came from

Example: "One-off | Enrichment from HubSpot" (empty template) → "One-off | Enrichment from HubSpot - {date}" (active clone with imported data).

Clone only when batches truly differ. A chain cloned once per campaign, persona or language drifts: each copy's prompts, offers and gates get edited apart. When every batch runs the same judgment, send the batches into one shared table instead, and let each copy own only its list and destination (the build rules, "A prompt change re-runs the test row, not the rows that are done").

---

## Also read, from other groups

The file is in this skill's references.

| Pattern or strategy | File | Why |
|---|---|---|
| Recency Gating | `patterns-crm.md` | the whole piece matters here too |
