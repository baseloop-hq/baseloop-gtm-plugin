<!-- SYNC SOURCE: docs/reference-sources/area-tables.md. Run `bun run references:sync` to refresh. Do not edit directly. -->

# Tables know-how

Most build mistakes are table mechanics, not GTM logic. This file holds how fields, formulas, sends, schedules and views really behave. Read it for a direct question or a small change to a table, and before planning, creating, running, reviewing or fixing a step of this area.

Running fields follows the host's approved sample and full-run limits. Verify the sample before widening it.

## Contents

- Rules: 1 table per entity type, lookup back to the parent, reference tables, a workspace per campaign batch
- Run conditions: 1 per field, replaced whole on every update
- Template resolution: `{{field_name}}` tokens in action input, plain names in Send to Table mappings
- Send to Table: the 8 steps, from the empty destination table to dedupe
- What starts on its own: what a change triggers, `autoUpdateDependents`
- Schedules: which fields take one, the 8 steps, what a fire does, a recurring chain, removing one
- Workspace templates: mark, clone, list, unmark
- View management: filters, sorting, visible and frozen fields

## Rules

- **Separation of concerns**: one table per entity type. Companies, contacts, and deals each get their own table. Use Send to Table to move data between them. Split by entity, never by category: a signal type, status, tier or persona is a column value in one table, and two tables with the same columns are one table with a type column. Exceptions: one small import table per source that sends on, and per-status tables whose downstream columns differ.
- **Lookup back to parent**: when contacts are created via Send to Table, use `lookup_single_record` to pull company-level data (HubSpot ID, AE assignment, qualification results) back into the contacts table. `lookup_single_record` returns the first match, so join children on the key the parent table is deduped on, never a shared value such as a domain several parents carry. A lookup copies the value at the moment it runs and does not follow later changes: a row whose lookup ran before the other table held the value keeps the empty copy until the lookup runs again.
- **Reusable reference tables**: blocklists, tiering data, and other lookup targets should live in their own workspace and be referenced via `lookup_single_record` from multiple workflows. Maintain them separately; never embed exclusion logic in each workflow.
- **Template workspaces for campaign batches**: build a workflow once, then clone the workspace for each new campaign batch. Each batch gets its own data but the same field structure. Clone only when batches truly differ: cloned chains drift apart, so when every batch runs the same judgment, send the batches into one shared table instead. Track the source batch with a "Table Source" formula that returns the literal, not an input field: imports and sends compute formulas on the rows they add.

## Run conditions

A field has one `autoRunCondition` and `update_field` replaces it whole. The table-level `get_table_schema` gives it in words for each field (`runsWhen`) next to what the field reads (`reads`), so the whole chain shows in 1 read. Edit it from the full condition that `get_table_schema` with `fieldId` returns, and send the whole condition, every existing rule plus the change, on every `update_field`.

## Template resolution

`{{field_name}}` in action input is resolved to actual cell values BEFORE the action executes. In Send to Table field mappings, use plain field names (e.g., `company_name_abc`), NOT `{{company_name_abc}}`. In `send_for_each_item` mode, use `column:field_name` to reference parent row fields. Mapping values may carry fullValue paths derived from observed data: `fetch_users_abc1[0].company.name` in `send_row` mode, `column:company_data_abc1.hq.city` for parent-row fields.

Action input field selectors must use explicit `{{field_name}}` tokens with field `name` values from `get_table_schema`; bare field names are not auto-wrapped. Send to Table mappings remain plain field names because they identify source fields/properties, not template values.

## Send to Table

The `fieldMappings` in Send to Table define what fields get created. **Never pre-create fields** in a Send to Table destination: it causes duplicate/mismatched fields.

1. Create the destination table first: an empty table with `create_table` (no fields, but always include an `emoji`).
2. `get_action_schema` for `send_to_table`, passing the source `tableId`.
3. Configure `fieldMappings` using plain field names (NOT `{{field_name}}`).
4. For `send_for_each_item`: set `sourceConfig.sourceColumnField` (plain name) and `sourceConfig.sourceArrayPath`. Use `resolve_action_options` for `sourceConfig.sourceArrayPath` when unsure. Set `sourceConfig.sourceItemKey` to a stable id every item carries (`"id"`, `"company.id"`) before the first run: without it a re-run matches items by position, and adding it later creates fresh rows.
5. For parent row data: use `column:field_name` prefix in mapping values.
6. Mapping values may carry fullValue paths derived from data observed in the 1-row run: `fetch_users_abc1[0].company.name` in `send_row` mode, `column:company_data_abc1.hq.city` for parent-row fields.
7. Run the send on one row first. Once that test send has created the key column, and before the full run, get approval naming the table, the column and how many rows would go (deleted rows have no Trash), then `set_auto_dedupe` on the entity key (domain for companies, LinkedIn URL for people; for a signals table, the event) with `keepRule: "oldest"`.
8. Never add a Send to Table that reads `li_find_people_at_company`'s output: it writes its own rows into its `destinationListId`, and such a send duplicates them. The web-search fallback's array goes into that same table with `send_for_each_item`.

## What starts on its own

Creating tables, running fields, and run conditions can trigger downstream effects. Before each action, ask: "What else will this trigger?"

One trigger is a table setting. When `get_table_schema` reports `table.autoUpdateDependents: true`, a cell whose displayed value changes through `update_row`, a grid edit or a field run (scheduled runs included) re-runs the columns that depend on it for that row. An import refresh and a Send to Table landing never trigger it, and a change visible only in `fullValue` (or its extraction columns) starts nothing. That uses credits and can run columns that write to a CRM or an outreach tool. Those runs start on their own and show in `list_runs` with `trigger: "auto_update"`. On such a table, never run the dependent columns yourself after an edit or a run: that pays for them twice. This is the pitfall "Dependent columns run twice on a table with autoUpdateDependents".

A run condition is read when the step dispatches: a gate that can become true later must read a column that re-runs, so the step is dispatched again when it does.

## Schedules

Two kinds of field take a schedule: **source (import) fields** and **runnable action fields** (a CELL action such as `custom_ai_agent` or an enrichment). Formula, plain, webhook, input and legacy AI fields (an AI column with no action behind it) do not; the API refuses them. To add a schedule:

1. Check `list_actions` for the action (when the list is compact, `get_action_schema`: "When the `list_actions` Catalog Is Large" in `platform-discovery.md`): `allowedScheduleUnits` lists the units it accepts (e.g. `['day', 'week', 'month']`) and `scheduleAccess` says whether the org's plan allows schedules. Only use units the action supports.
2. Pass `schedule` in `create_table`'s `sourceField` for a new import, in `create_field` for a new action field, or in `update_field` for an existing field: `{ enabled: true, interval: 1, unit: "day", time: "08:00", timezone: "UTC" }`. `update_table` takes no schedule.
3. For weekly: add `weekDays` (0=Sunday..6=Saturday) and keep `interval: 1`. A weekly schedule runs on those days every week; any other interval is refused. For monthly: add `monthDay` (1-31). `startsAt` (`YYYY-MM-DD`) delays the first fire.
4. Timezone defaults to `"UTC"`. Always ask the user for their preferred timezone, do not guess.
5. A scheduled action field re-runs **every row its run condition admits on every fire**, filled cells included, and reserves credits for every one of them: the run condition is the per-row gate that decides which rows each fire re-runs and pays for. State how many rows it admits per fire, estimate the spend internally, and follow the host's cost-presentation and approval rules before switching one on. Prefer the longest interval that serves the use case.
6. `update_field` stores the schedule exactly as sent and fills every key left out with its default (daily, 00:00, UTC), so `{ enabled: false }` alone turns a weekly schedule into a paused daily one. To pause, resume or change a schedule, read the field's `schedule` from `get_table_schema` with `fieldId` and send it back whole with only the key that changes changed (`enabled` for a pause or a resume). These tools cannot remove a schedule, the user does that in the app.
7. An organization has a limit on active schedules. When a switch-on is refused, the error says how many of how many are in use: report that to the user, and pause another schedule only if they ask.
8. A schedule re-runs only its own column; schedules keep no order and never wait for each other. Schedule only the columns whose answer must be fresh every cycle (the import, a research call, a CRM read). Columns that only read other columns' output (formulas, sends, CRM writes) follow through `autoUpdateDependents` (new imported rows through `autoRunOnNewRow`), never with their own schedule: never stagger downstream schedules. A fire is skipped while a manual or scheduled run of that column is in progress.

**What a fire does.** A manual `run_field` skips filled cells by default, a fire does not, so the run condition is the only per-row gate.

**A recurring chain.** The columns that read a scheduled column follow through the table's `autoUpdateDependents` switch (`update_table` `autoUpdateDependents: true`; Auto-update dependents in the app's Automations popover), which re-runs them only on the rows whose displayed value changed. Rows an import or a send adds start only with `autoRunOnNewRow`.

**An import's refresh starts no chain.** An import refresh never triggers `autoUpdateDependents`, and its new rows move on only through `autoRunOnNewRow`, so switch that on for a scheduled import's table. Rows the import has already seen are not re-run, so an action column that must pick up the refresh keeps its own schedule and can lag the import by a cycle or more.

**Remove.** The user removes a schedule in the app, from the Schedules page or the column's run settings.

- **Freshness view:** for each scheduled or webhook source, suggest a view sorted on `Created At` descending, so a source that stops shows: a newest row older than the interval means it stopped.

## Workspace templates

Templates save a workflow structure and clone it for new campaign batches. The clone copies all tables, fields, views, and run conditions, but no row data.

1. Build the workflow in a workspace (tables, fields, views, filters).
2. **Mark as template:** `mark_workspace_as_template` with the workspace ID. Returns a `templateId`.
3. **Clone for each batch:** `clone_workspace_template` with the template ID. Creates a new workspace with identical structure.
4. **List templates:** `list_workspace_templates` to see saved templates.
5. **Unmark:** `unmark_workspace_as_template` to remove the template flag (workspace itself is preserved).

Cross-table references (Send to Table destinations, `lookup_single_record` targets within the same workspace) are automatically remapped to the cloned table IDs.

## View management

Views control how data is displayed: visible fields, sorting, and filters. Use views to create segment-specific slices of a table (e.g. "Qualified Only", "Needs Review").

**Rows can be sorted, filtered and searched, and a field can run on exactly the rows you pick.** A row read (`list_rows`, `list_row_ids`) takes filters, a sort, a text search or a saved view, so any condition or order over the table's fields gives an exact set of row ids, and a run on named rows covers that set and nothing else. A view never limits a run: it changes what people see and what a read returns. Only the row ids passed and the field's run condition decide which rows run.

- `list_views`: shows current filters and sorting with field IDs (`fieldId`) for each rule.
- `set_view_filters`: creates or replaces the entire filter tree on a view. Supports nested rule groups (AND/OR with sub-rules). Use field IDs from `get_table_schema` as `fieldId` values.
- `delete_view_filters`: clears all filters from a view.
- `set_view_sorting`: creates or replaces sorting criteria on a view. Each rule needs a `fieldId` and direction (`asc`/`desc`). Pass an empty array to clear sorting.
- `delete_view_sorting`: clears all sorting criteria from a view.
- `create_view`: duplicates an existing view (copies fields, sorting, filters). Rename after creation with `update_view`.
- `reorder_fields`: reorder fields in a view by passing fieldIds in desired order. **Frozen fields cannot be reordered.**
- `update_view_fields`: show, hide, resize or place fields in a view. No tool freezes or unfreezes a field. **Frozen fields cannot be hidden.**
