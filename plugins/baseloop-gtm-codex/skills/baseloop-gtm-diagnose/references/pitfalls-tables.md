<!-- SYNC SOURCE: docs/reference-sources/pitfalls-tables.md. Run `bun run references:sync` to refresh. Do not edit directly. -->

# Common Pitfalls: Tables, fields and formulas

Known failure modes when building Baseloop workflows. Each entry: symptom, cause, fix. The other areas are listed in `pitfalls.md`, the index.

## Contents

- Referencing action field output instead of its fullValue data
- Send to Table: pre-creating fields in destination
- Auto-dedupe deletes rows, and its key defines a duplicate
- Template resolution in field mappings
- Re-running AI fields upstream
- Sentinel words pass every not-empty gate
- Wrong sourceArrayPath in send_for_each_item
- Per-candidate slot columns
- Running the wrong field after a config fix
- Formula field not evaluating correctly
- Trying to run formula or data-extraction fields
- Formula used for open-ended semantic classification
- AND vs OR confusion in filters and autoRunConditions
  - Available operators for filters and autoRunConditions
- Downstream table not auto-processing new rows
- Dependent columns run twice on a table with autoUpdateDependents
- Cloned workspace missing source-specific tags
- One table per signal, persona or stage
- Guessing paths without inspecting fullValue
- Cascading field name changes when recreating extraction fields
- Using boolean/number/select types for output fields or extraction fields
- Attempting to modify system fields
- Copying from a table with Input source creates plain fields on destination
- A scheduled refresh that the rest of the chain never follows
- Also read, from other areas

**For runtime error diagnosis** (field failed, unexpected output, data not flowing), read `error-patterns.md`.

---

## Referencing action field output instead of its fullValue data

**Symptom:** Downstream action receives `"Found"`, `"Sent"`, or `"Created"` instead of the actual data it needs (e.g., HubSpot object ID). HubSpot Update rejects the recordId. HTTP Request sends wrong body.

**Cause:** Used `{{action_field_name}}` directly. `{{field_name}}` resolves to display output, not `fullValue`. `extraction-fields.md` has the details.

**Fix:** Reference the nested value with an inline path derived from the observed `fullValue` (e.g. `{{action_field_name.results[0].id}}`), or create a data extraction field (`extractorFieldId` + `extractionPath`) only when the value must be a column: a person reads, sorts or filters it, a run condition gates on it (rules take a `fieldId`, never a path), its key contains spaces, or several fields reuse it.

**Prevention:** Before using `{{field_name}}` for any action field, ask: "Does this field's display output contain the actual value I need, or is it just a status string?" If it's a status string (Found, Sent, etc.), you need a path into `fullValue` or an extraction field. A bare `{{field_name}}` is right in two cases: the display value is the datum itself (an email finder's cell is the email), and an AI prompt (`custom_ai_agent`, `parallel_research`), which also receives the referenced column's `fullValue` as context.

---

## Send to Table: pre-creating fields in destination

**Symptom:** Duplicate fields (e.g., "Company Name" and "Company Name (1)") in the destination table.

**Cause:** Created fields in the destination table before configuring Send to Table. Send to Table auto-creates fields from fieldMappings keys.

**Fix:** Always start with an empty destination table created via `create_table` with no fields. The field mappings define the fields. Run the send on one row first: it creates the Input field and one column per mapping key. Then, with the user's approval, `set_auto_dedupe` on the entity key column (`keepRule: "oldest"`) before the full run.

A second send whose mapping key matches the label of a column an earlier send created writes into that column, so several senders can feed one table. A column created by hand is never reused: the send adds a "(1)" copy beside it. The tools enforce this: `create_field` refuses a plain column whose label is one of a sender's mapping keys, and refuses a send whose empty destination already holds such columns. A mapping key with the label of a column that another Send to table or `li_find_people_at_company` created writes into that column, so more senders can feed the same table.

---

## Auto-dedupe deletes rows, and its key defines a duplicate

**Symptom:** Rows vanish after `set_auto_dedupe`, rows that were already in the table included. Or distinct records (two companies with the same name) collapse into one.

**Cause:** `set_auto_dedupe` deletes every row whose key column repeats (case-insensitive; blanks and values over 200 characters skipped), rows already in the table included, keeping `oldest` or `newest`. Rows have no Trash.

**Fix:** Get approval naming the table, the column and how many rows would go. Key on what makes a record unique: domain for companies, LinkedIn URL for people, the event or signal id for signals, never the company name alone. For a Send to Table destination, switch it on after the one-row test send has created the key column and before the full run, keep `oldest`.

**Prevention:** Never dedupe a table on a column its own source import refreshes: the next import re-creates the deleted rows and runs their paid columns again. Dedupe the table it sends to instead. A lookup plus a not-found gate misses rows that arrive in the same batch, so keep auto-dedupe on beside it.

---

## Template resolution in field mappings

**Symptom:** Send to Table field mapping values are empty or null in the destination.

**Cause:** Used `{{field_name}}` syntax in fieldMappings. The template engine resolves `{{}}` to actual cell values before the action runs, so the action receives the resolved value instead of the field reference.

**Fix:** Use plain field names in `send_row` mode (e.g., `company_name_abc`). In `send_for_each_item` mode, use `column:field_name` for parent row fields. Never wrap in `{{}}`. Mapping values may carry fullValue paths derived from observed data (`fetch_users_abc1[0].company.name`; `column:company_data_abc1.hq.city` for parent-row fields), still without braces.

---

## Re-running AI fields upstream

**Symptom:** Different results than before, orphan rows in downstream tables, data inconsistency.

**Cause:** Re-ran an upstream Custom AI Agent field that already had correct data. AI is non-deterministic — it produces different results each run. Downstream Send to Table then creates new rows (from different AI output) while old rows remain.

**Fix:** Re-run only the field whose *configuration* changed; re-running upstream fields does not fix a downstream issue. When the user asks for an upstream re-run anyway, do it on the rows they name and warn once that AI output changes and downstream rows may duplicate.

How a re-run of a `send_for_each_item` matches destination rows (`sourceConfig.sourceItemKey`) is under "Wrong sourceArrayPath in send_for_each_item".

---

## Sentinel words pass every not-empty gate

**Symptom:** Paid steps, sends or CRM writes run on rows whose upstream answer was "Not found", "NONE" or "N/A".

**Cause:** A step told to return "Not found" or "NONE" when it finds nothing still writes a value, and that value passes every `notNull` and not-empty gate. Models also add a full stop, so an `!=` rule on the word misses too.

**Fix:** Prompt for an empty value when nothing is found. End each table in one Result formula (for example Done, Not found, Failed, Pending) and gate every send and CRM write on it.

---

## Wrong sourceArrayPath in send_for_each_item

**Symptom:** Send to Table creates no rows or creates rows with wrong data in `send_for_each_item` mode.

**Cause:** `sourceArrayPath` doesn't match the actual JSON structure of the source field's output.

**Fix:**
- Read the current `send_to_table` guide via `get_action_schema`; its `aiDescription` is authoritative for modes, source configuration, and mapping behavior.
- Inspect the source field's `fullValue` with `get_row_details` using the source field ID.
- Call `resolve_action_options` for `sourceConfig.sourceArrayPath` instead of guessing array paths.
- If the source action has its own destination-table behavior, follow that action's current `get_action_schema` guide before adding Send to Table.
- Never route `li_find_people_at_company` through Send to Table: it writes one row per found contact into its own `destinationListId` table, and its `fullValue` is an object whose array is `contacts`, so a `send_for_each_item` on `fullValue` fails every row and any send duplicates the contacts.

In `send_for_each_item`, a re-run updates destination rows by item position unless `sourceConfig.sourceItemKey` names an id every item carries (a required, always-filled schema property). Set it before the first run: adding or changing it later creates fresh rows.

---

## Per-candidate slot columns

**Symptom:** A table grows "Decision maker 1", "Decision maker 2", "Decision maker 3" columns, and each candidate needs its own copy of every enrichment, dedupe and CRM step.

**Cause:** Multi-record output was spread across numbered columns instead of rows. Slot columns cannot be enriched, deduplicated or synced as records.

**Fix:** Produce the list in one `custom_ai_agent` column with a JSON Schema array (`outputFormat: "jsonSchema"`), then one Send to Table `send_for_each_item` into a child table, one row per candidate. Enrich, dedupe and sync there. When the user asks for one column per candidate instead, build that after explaining the maintenance tradeoff.

---

## Running the wrong field after a config fix

**Symptom:** Fixed a field's config but the old (wrong) data persists.

**Cause:** Ran `run_field` with default `skipCellsWithData: true`, which skipped cells that already had data from the previous (wrong) configuration.

**Fix:** After fixing a field config with `update_field`, re-run that field on named rows with `skipCellsWithData: false`: `custom_range` with one affected row ID (`first_one` only when that row is the first row) to check the fix (a range such as `first_ten` is refused with the flag off). Only that specific field, not upstream fields. When the user asks for an upstream re-run anyway, do it on the rows they name after explaining the repeat charge. Completed rows are paid for: re-run the remaining affected row IDs only when the user asks, after stating how many rows will be charged again.

---

## Formula field not evaluating correctly

**Symptom:** Formula returns unexpected values or errors.

**Cause:** Formula references field names that don't exist or uses wrong syntax.

**Fix:** Always use `preview_formula` to test the formula before creating the field. The preview shows sample evaluations on actual row data. Iterate until the output looks correct, then pass the same prompt to `create_field`.

---

## Trying to run formula or data-extraction fields

**Risk level:** LOW — usually surfaces immediately as a rejected `run_field` call, but can lead agents to misunderstand when values refresh.

**Symptom:** `run_field` fails with "Field is not runnable" or similar after creating a formula or data-extraction field.

**Cause:** Formula and data-extraction fields are not action fields. They evaluate automatically from referenced cell values and are outside the `run_field` / `autoRunEnabled` lifecycle.

**Fix:** Do not run these fields. For formulas, use `preview_formula` before creating or updating the field, then inspect row values after upstream cells have data. For extraction fields, ensure the referenced source cells have data (e.g. by running the upstream action field that produces the JSON/text, or by populating whatever referenced cell feeds the extraction), then inspect the extraction field value.

**Prevention:** Only discuss `autoRunEnabled`, `runAction`, `run_field`, and `run_fields` for runnable action/AI fields. For formulas and data extraction, describe validation as previewing or row inspection, not running.

---

## Formula used for open-ended semantic classification

**Symptom:** A formula becomes large, brittle, or slow because it embeds long lists of countries, cities, industries, job titles, or synonyms. Classification misses obvious cases or requires constant maintenance.

**Cause:** Treated "formulas are free" as "formulas should classify everything." Formulas are best for compact deterministic logic, not ambiguous or high-cardinality natural-language values.

**Example failure mode:** A source column contains a mix of countries and cities. The agent creates a formula with many country and city names inside it to classify each value. This is inefficient and fragile because geography lists are large, overlapping, multilingual, and incomplete.

**Fix:** Use a `custom_ai_agent` field for the classification and constrain the output. For mixed location values, ask the AI agent to return labels such as `country`, `city`, `region`, or `unknown`, plus a normalized value when confident. Gate it on the source field being `notNull`, test on the approved sample rows, then use downstream formulas only for deterministic gates based on the AI output.

**Prevention:** Before creating a formula, ask: "Is this compact deterministic logic, a long but fixed list, or open-ended judgment?" A long but fixed list (countries, country or currency codes) stays free: normalise the value, match it in a formula or with `lookup_single_record` into a codes table, and send only the leftovers to AI. Values that need judgment get a gated AI classification field.

---

## AND vs OR confusion in filters and autoRunConditions

**A field has exactly one `autoRunCondition`; each `update_field` replaces it whole.** Read the current condition, preserve its existing gates and send the complete merged condition. A send that routes on a verdict reads the Result word, never the producer's `hasNoError`.

**Symptom:** Filter shows no rows when it should show some (or shows too many). AutoRunCondition skips rows that should execute, or runs on rows that should be skipped.

**Cause:** AND and OR combinators are commonly mixed up. Key rules:

1. **AND** = ALL rules must be true. Use for narrowing: "must be Active AND must be in USA."
2. **OR** = AT LEAST ONE rule must be true. Use for alternatives: "Country = USA OR Country = Canada."
3. **A field has exactly one `autoRunCondition`, and `update_field` replaces it whole.** To add a rule, read the current condition (`get_table_schema` with `fieldId`) and send every existing rule back plus the new one. For OR logic, set its `combinator: "or"` or nest an `"or"` group. Groups nest one level deep.
4. **Default combinator is "and"** if not explicitly set. Adding rules without setting the combinator gives AND behavior.

**Fix:** Before creating an autoRunCondition, think: "Do ALL of these need to be true (AND), or does at least one need to be true (OR)?"

- Same field, multiple values (e.g., Country = USA or Canada): **single condition, combinator: "or"**
- Different fields, all required (e.g., Status = Active AND Score > 80): **single condition, combinator: "and"**
- Mixed logic (e.g., (Country = USA OR Country = Canada) AND Status = Active): **one condition, combinator: "and"**, holding an `"or"` group for the countries plus the status rule. Groups nest one level deep: a group's rules are all leaf rules.

**Nested combinator groups** are supported one level deep. You can nest rule groups for logic like `(A OR B) AND (C OR D)`:
```json
{
  "combinator": "and",
  "rules": [
    {
      "combinator": "or",
      "rules": [
        { "fieldId": "country_abc", "operator": "=", "value": "USA" },
        { "fieldId": "country_abc", "operator": "=", "value": "Canada" }
      ]
    },
    {
      "combinator": "or",
      "rules": [
        { "fieldId": "score_xyz", "operator": ">", "value": "80" },
        { "fieldId": "tier_def", "operator": "=", "value": "enterprise" }
      ]
    }
  ]
}
```

**Value coercion:** All condition values are coerced to strings before comparison. Boolean `true` becomes `"true"`, number `1` becomes `"1"`. When writing conditions against formula or AI output, always use string values (e.g., `"value": "true"` not `"value": true`).

### Available operators for filters and autoRunConditions

Use the correct operator `name` value (left field) when configuring rules:

**No-value operators** (status checks — don't need a `value` field):
| Operator | Label | Use for |
|---|---|---|
| `notNull` | is not empty | Gate on upstream field being populated |
| `null` | is empty | Gate on field being empty/missing |
| `hasError` | has an error | Filter rows where field errored |
| `hasNoError` | has no error | True for every cell that has not failed: succeeded, skipped by its run condition, or never run. Never gate a write or routing send on it; gate on the verdict value (`= "Qualified"`, `isFound`, a Result word) |
| `isFound` | has results | Gate on lookup returning a match (enrichment, HubSpot lookup) |
| `isNotFound` | has no results | Gate on lookup returning no match (create-if-not-exists pattern) |
| `hasNotRun` | has not run | Filter rows where field hasn't executed yet |
| `runConditionNotMet` | run condition not met | Filter rows where autoRunCondition blocked execution |

**Value operators** (require a `value` field):
| Operator | Label | Value type | Use for |
|---|---|---|---|
| `=` | is equal to | string, number, date | Exact match |
| `!=` | is not equal to | string, number, date | Exclude specific value |
| `>` | is greater than | number, date | Threshold check |
| `>=` | is greater than or equal to | number, date | Threshold check (inclusive) |
| `<` | is less than | number, date | Upper bound check |
| `<=` | is less than or equal to | number, date | Upper bound check (inclusive) |
| `contains` | does contain | string | Substring search |
| `doesNotContain` | does not contain | string | Exclude substring |
| `startsWith` | starts with | string | Prefix match |
| `containsAnyOf` | does contain any of | array (JSON) | Match any of multiple keywords (max 20) |
| `doesNotContainAnyOf` | does not contain any of | array (JSON) | Exclude multiple keywords (max 20) |
| `in` | is any of | array | Value is one of the options |
| `notIn` | is none of | array | Value is not any of the options |
| `isDatePreset` | is | string | Relative date preset. Values: `today`, `tomorrow`, `yesterday`, `thisWeek`, `lastWeek`, `thisMonth`, `lastMonth`, `thisQuarter`, `lastQuarter`, `thisYear`, `lastYear`, `last7Days`, `last14Days`, `last30Days`, `last60Days`, `last90Days`, `last180Days`, `last365Days` |
| `between` | is between | object `{start, end}` | Absolute date range (ISO date strings) |

**Common autoRunCondition patterns:**
- Gate enrichment on upstream being populated: `operator: "notNull"`, field = upstream field
- Gate CRM create on lookup miss: `operator: "isNotFound"`, field = lookup field
- Gate on qualification result: `operator: "="`, field = AI qualifier field, value = "Qualified"
- Gate on multiple alternatives: `combinator: "or"`, rules with `operator: "="` for each valid value

---

## Downstream table not auto-processing new rows

**Symptom:** Send to Table or a scheduled import creates rows in the table, but action fields there don't run.

**Cause:** `autoRunOnNewRow` is `false` on the table (the default). Imports and Send to Table start a table's action fields only through `autoRunOnNewRow`.

**Fix:** After verifying the workflow works end-to-end, and only when the user wants arriving rows processed on their own (a bounded test leaves it off), switch `autoRunOnNewRow` on (`update_table`) for every source table whose new rows must move on: a scheduled import, or a Send to Table destination once the first send has created its Input field. New rows then run every action field with `autoRunEnabled: true`. Keep it off only on tables run by hand. `update_table` refuses it until the table has a source field and at least one runnable field.

---

## Dependent columns run twice on a table with autoUpdateDependents

**Symptom:** After `update_row` or `run_field`, `list_runs` shows runs you did not start, with `trigger: "auto_update"`. Or a dependent field was charged twice for the same rows.

**Cause:** The table has `autoUpdateDependents: true` (`get_table_schema` reports it on `table`). When a cell's displayed value changes through `update_row`, a grid edit or a field run (scheduled runs included), the fields that depend on it re-run for that row only, in dependency order. An import refresh and a Send to Table landing never trigger it, and a change visible only in `fullValue` (or in its extraction columns) starts nothing. Running those fields by hand afterwards repeats the same work and pays for it again.

**Fix:** Before editing rows or running a field, read `table.autoUpdateDependents`. When it is on, change or run the upstream field, then follow the `auto_update` runs with `wait_for_run` instead of calling `run_field` on the dependents. In their progress, `skippedInputUnchanged` means the field it reads came back with the same value, so the row kept its result, and `skippedUpstreamFailed` means the field it reads failed. Neither costs credits. A failed upstream still creates the dependent's `auto_update` run: its rows close without running, keep their value and cost nothing.

**Prevention:** Switch `autoUpdateDependents` on (`update_table`) only when the user asked for values to stay in sync, a recurring refresh whose later columns must follow it included, and say first that every change, manual edits included, spends credits on the dependent fields and can write to external systems. Action and AI fields with `autoRunEnabled: false` are left out of the re-run; formulas and extraction fields still update, because they are computed from their inputs rather than run.

---

## Cloned workspace missing source-specific tags

**Symptom:** Downstream systems (CRM, outreach) can't distinguish which campaign batch a record came from.

**Cause:** Cloned a template workspace but didn't update the "Table Source" or campaign tag fields.

**Fix:** Always include a "Table Source" formula returning a literal that identifies the batch (campaign name, batch label, end date). Examples: "Target Account Batch", "LinkedIn Followers", "Content Campaign Q1". Update the formula in each workspace clone before running the workflow. Never use an Input field or hand-filled cells for it: imports and Send to Table compute every formula on the rows they add, while an `update_row` fill covers only the rows in the table today.

---

## One table per signal, persona or stage

**Symptom:** The plan has a table per signal type, persona or funnel stage, all with the same columns, and every fix has to be repeated in each.

**Cause:** Treated a category as a table instead of a column value.

**Fix:** Put the category in a column of one table and let gates read it. Two planned tables with the same columns are one table with a type column. Exceptions: one small import table per source that sends on to the shared table, and per-status tables whose downstream columns differ. A user who asks for separate tables gets separate tables: explain the tradeoff once, then build what was asked.

---

## Guessing paths without inspecting fullValue

**Risk level:** HIGH — causes silent null values across entire fields, often not caught until downstream actions fail.

**Symptom:** Extraction field or inline `{{field.path}}` reference is empty despite source action succeeding.

**Cause:** Writing extraction fields or inline path references with assumed JMESPath expressions instead of inspecting the actual action output. Different actions return different JSON structures (e.g., `hubspot_create_object` returns flat `{"id": "..."}` while `hubspot_lookup_object` returns nested `{"results": [...]}`). There is no universal pattern, and resolution is fail-empty: a wrong path yields an empty value, never an error. See the build skill's nested-data rule for the mandatory inspection protocol.

**Prevention:**
1. Create the action field first
2. `run_field` on at least 1 row
3. `get_row_details` with the action field's `fieldId` — read the complete `fullValue`
4. Derive the path from the actual JSON structure you see
5. THEN wire the inline reference or create the extraction field

**If you already made this mistake:**
1. `get_row_details` on a successful row to see the real `fullValue`
2. Fix the path in place, never delete and recreate: `update_field` with the new `extractionPath` on the same extraction field (id, name and every reference survive, and existing rows re-extract in the same call; check `matchedRows` and `sample`), or `update_field` on the consumer whose inline `{{field.path}}` is wrong
3. Never re-run the source field to fill an extraction column. A consumer action field that already ran on the empty value: re-run its test row (`custom_range` with its row ID and `skipCellsWithData: false`), and its other completed rows only when the user asks, after stating how many rows will be charged again

---

## Cascading field name changes when recreating extraction fields

**Risk level:** MEDIUM — silently breaks downstream formulas and action templates.

**Symptom:** After deleting and recreating an extraction field, downstream formulas return empty.

**Cause:** Deleting and recreating an extraction field generates a new `name` (e.g., `lookup_company_hs_id_zefz` instead of `lookup_company_hs_id_abc1`). Any formula or action template referencing `{{old_name}}` now resolves to null — silently, without erroring.

**Prevention:** Never delete and recreate an extraction field to fix its path: `update_field` with the new `extractionPath` on the same field keeps its id, name and every reference, and re-extracts existing rows in the same call. Recreate only a field that truly has to be recreated (for example a non-text extraction column that `update_field` refuses to change to text), and then:
1. `get_table_schema` — note the new field's `name`
2. Search all downstream fields for references to the old name
3. `update_field` on each downstream field to replace old name with new name

**If you already made this mistake:**
- `get_table_schema` to find the new name
- `update_field` on every downstream field that referenced the old name
- Re-run the affected fields on the test row: `custom_range` with its ID and `skipCellsWithData: false` (failed cells alone need no flag). Re-run the other completed rows only when the user asks, after stating how many rows will be charged again

---

## Using boolean/number/select types for output fields or extraction fields

**Risk level:** HIGH — causes silent null values and broken autoRunConditions.

**Symptom:** Extraction columns show null or silently coerced values. Downstream `autoRunCondition` with `=` operator fails because it's comparing against a boolean instead of a string.

**Cause:** An older extraction column has a type other than `text` (e.g., `"boolean"`, `"number"`, `"select"`). `create_field` creates every extraction column as text, so this is a column the table already had.

**Why this breaks:**
- Boolean fields coerce AI output. If the AI returns `"Yes"` instead of `true`, the boolean field stores `null`.
- Number fields reject non-numeric AI output silently.
- Select fields reject values not in the predefined options list.
- autoRunConditions using `=` or `contains` behave differently on booleans vs text strings.
- Text fields accept ANY value the AI or API returns, making them the only safe default.

**Fix:** Change the field to text with `update_field` (`type: "text"`): types convert among the plain types, and the field keeps its id, its name and every reference. Delete and recreate it as text only where the change is refused, then update the downstream references to the new field name ("Cascading field name changes when recreating extraction fields").

**Prevention:** Every extraction field must use `type: "text"` (`create_field` always creates extraction columns as text), regardless of whether the data "looks like" a boolean, number, or enum. A `custom_ai_agent` output field is different: `outputFields` may declare a `columnType` (`select` with `options`, `checkbox`, `number`) to constrain the model's answer, and that is fine.

---

## Attempting to modify system fields

**Symptom:** `update_field` returns an error: "System fields (Created At, Updated At, Created By) are read-only and cannot be modified."

**Cause:** Tried to update or reconfigure a system-generated field. Every table has three read-only system fields: Created At, Updated At, and Created By.

**Fix:** These fields cannot be modified via `update_field`. If you need custom timestamp or user tracking, create a separate field (e.g., a formula that references the system field value).

**Prevention:** Before calling `update_field`, check `get_table_schema` — system fields have `isSystem: true`. Skip them in any batch update logic.

---

## Copying from a table with Input source creates plain fields on destination

**Symptom:** User asks to "copy data from Table A to Table B." Table A receives its data via Send to Table (Input source) and has extraction fields. The AI creates Send to Table from A → B but creates plain text fields on Table B instead of replicating the Input + extraction field structure. Table B ends up with empty or disconnected fields.

**Cause:** The AI sees Table A's extraction fields and tries to recreate them on Table B, but since Table B has no Input source, it falls back to creating plain primitive fields. Plain fields have no `extractorFieldId` or `extractionPath`, so they can't extract data from the incoming Send to Table payload.

**Fix (structure replication, copy Table A's schema to Table B):** `duplicate_table` on Table A. It copies any table's fields, the source included, with no rows, as "<name> (Copy)" in the same workspace. Extraction paths show only in `get_table_schema` with the field's `fieldId`; the table-level call omits them.

**Fix (new pipeline — set up Send to Table from A → B where you don't know the payload structure):**
1. Create Table B as an empty table, without fields
2. Create Send to Table on Table A → Table B with one mapping key per value Table B needs (`fieldMappings` referencing Table A's field names)
3. Run Send to Table on 1 row: it creates Table B's Input field and one column per mapping key
4. `get_row_details` on the Table B row to check the values arrived
5. To bring over another value, add a mapping key to the send (its value may carry a fullValue path), never a column by hand

**Prevention:** To copy a table's structure, use `duplicate_table`. For a Send to Table copy, leave the destination without fields and add mapping keys to the send, never columns by hand. Never create plain fields to hold data that should come from an Input source.

**A source cannot be added later.** For a table with an import or webhook source (HubSpot import, LinkedIn import, webhook, etc.), use `duplicate_table`, or create a new table with the same `sourceField`: `create_field` rejects source action keys, so a table created without one never gains one.

---

## Also read, from other areas

These pitfalls sit in another area's file and matter here too. The file is in this skill's references.

| Pitfall | File |
|---|---|
| Enriching recently contacted accounts | `pitfalls-enrichment.md` |
## A scheduled refresh that the rest of the chain never follows

**Symptom:** The scheduled column refreshes every week, but the judgment, the capture rows and the CRM tasks never change after the first build. Or the table carries a schedule on nearly every column, at fire times spaced a few minutes apart. Or the only schedule sits on a check in front of the research, and the research never refreshes after the first week.

**Cause:** A schedule re-runs only its own column, and the columns that read it re-run only through the table's `autoUpdateDependents`. With the switch off, a build either stops at the one schedule, so everything downstream keeps its first answer, or gives every column its own schedule and spaces the times to imitate the order. Schedules do not wait for each other, so a slow research fire leaves the next column reading last week's evidence, and every fire re-runs every row whether anything changed. A cascade also reaches only the rows where the scheduled column's displayed value changed, so a schedule on a CRM check whose value rarely changes re-runs nothing behind it.

**Fix:** Keep the import's own schedule, the schedule on each column whose answer must be fresh every cycle, the one on an action column that picks up an import's refresh and the one on the send that feeds a monitor when the user wants new records to join, and add one where such a column has none. Before pausing another outside read that matters only when a scheduled column changes, give it a run condition that reads that column (`notNull` on it), added to the rules it already has, so it rides the chain. Pause the others by sending each one's current `schedule` with `enabled: false` (`update_field`: a schedule sent with `enabled` alone resets its timing; the user removes them in the app), and switch `autoUpdateDependents` on with `update_table` after stating what else on the table it would re-run, or move the chain to a monitor table of its own. The next fire then runs the chain in dependency order, and a row whose scheduled value came back the same starts nothing downstream.

**Prevention:** Read the scheduling and dependency rules in `area-tables.md`.

---

