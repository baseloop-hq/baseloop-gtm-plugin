# Review checklist

The 22 checks of a workflow audit, by severity: 7 Critical, 11 Warning, 4 Info. The review skill reads this file in full before the audit and holds every table and field against it.

## Contents

- Critical (credit waste, material quality loss, or data corruption): C1, C1b, C2, C3, C4, C4b, C5
- Warning (likely bugs or inefficiencies): W1 to W11
- Info (best practices): I1 to I4

## Critical (credit waste, material quality loss, or data corruption)

**C1: Missing autoRunCondition on paid or variable-credit actions**
For each field whose current `list_actions` metadata has `creditCostHint` other than `free`, or whose `get_action_schema` guide indicates credit usage.
- If the field has an obvious prerequisite, blocklist, CRM lookup, qualification result, required source value, or dedupe check and no `autoRunCondition` → **Critical** when it can create bad CRM data or large low-value runs; otherwise **Warning**.
- If the action is intentionally supposed to run on every row in the selected audience, do not flag missing gating by itself. Note the expected row volume and whether the selected audience is already narrowed upstream.

**C1b: Disconnected, legacy, or deprecated action**
For each action field, compare the stored action key against `list_actions`.
- Is the provider disconnected, the action missing, or the metadata marked with `deprecationNotice` (from `get_action_schema` when the list is compact: see "When the `list_actions` Catalog Is Large" in `platform-discovery.md`)? → **Critical** if the field cannot run, otherwise **Warning** with the required reconnection or migration step.

**C2: Referencing action output instead of extracting fullValue**
For each field whose input config contains `{{field_name}}` where `field_name` is an action field (not a formula, not an input, not an extraction):
- Not a finding when the display value is the datum itself (an email finder's cell is the email), or when the reference sits in an AI prompt (`custom_ai_agent` prompt or system prompt, `parallel_research`): those also receive the column's `fullValue`.
- When the display value is a status word ("Found", "Sent", "Created"), the downstream field receives that word instead of the data → **Critical**: "Field [name] references action field [ref] directly and receives its status word. Use an inline path from the observed `fullValue` (`{{ref.path}}`); create an extraction field only when the value must be a column."

**C3: Non-text types on extraction or AI output fields**
For each field with `receivesDataFrom` (an extraction column, or a storage column an AI action's `outputFields` writes):
- Is the field type something other than `text`? → **Critical**: "Field [name] uses type [type] for extraction/AI output. Must be `text` to avoid silent coercion."
- Not a finding: outputs declared with a `columnType`, and typed columns created by a source import, Send to Table, `li_find_people_at_company` (their `receivesDataFrom` names the table's source or Input field) or an enrichment action's output selection.

**C4: CRM create without lookup-before-create**
For each CRM record-creation action returned by current `list_actions`/`get_action_schema` metadata:
- Is there a corresponding CRM lookup field on the same table gating creation with `isNotFound`? If not → **Critical**: "Field [name] creates CRM records without checking for duplicates first."

**C4b: Unsafe CRM or outreach mutation**
For each CRM update, CRM activity/note, outreach sync, or external POST action:
- Does the field target a canonical lookup ID or validated endpoint, resolve property/enum options with `resolve_action_options`, and avoid overwriting owner, lifecycle stage, email, domain, association, or similarly identity/routing-critical fields without explicit approval? If not → **Critical**: "Field [name] can mutate CRM/outreach data without resolved targets, validated properties, or overwrite approval."
- Does it overwrite description, website or industry with AI-written text, or has a CRM write run (or is set to run) on the full table without a value-by-value review of a sample's written values first (Rung 3 in `scaling-ladder.md`)? → **Critical**: "Field [name] writes [property] to [CRM] from AI text or at full scale without a reviewed sample."
- Is a Send to sequence column (`linkedin_outreach`) set to run on its own (auto-run on, or a schedule)? → **Critical**: "Field [name] can enrol people in a LinkedIn sequence without a person starting it. Switch off its auto-run and its schedule: a person starts every send (`outreach.md`)."
- Does LinkedIn outreach go to an outside tool while nothing says the team chose that tool? → **Info**: "LinkedIn outreach runs through [tool]. Baseloop can send LinkedIn sequences itself from the team's connected accounts; keep [tool] only if the team wants it."

**C5: Send to Table destination has pre-created fields**
For each `send_to_table` field, check the destination table:
- Read the current `send_to_table` guide via `get_action_schema`. If it still owns destination field creation, check whether fields were manually created before routing was configured. Look for a label with a `(1)` twin, or a plain field with no action and no `receivesDataFrom`; columns Send to Table created carry `receivesDataFrom` and are not findings → **Critical**: "Destination table [name] may have pre-created fields that conflict with Send to Table behavior."

## Warning (likely bugs or inefficiencies)

**W1: Missing blocklist check**
Does the workflow have enrichment fields but no `lookup_single_record` against a blocklist table before them? → **Warning**: "No blocklist check before enrichment. Existing customers or churned accounts may repeat low-value enrichment."

**W2: No email verification before outreach routing**
Does the workflow send to an outreach platform, CRM or API before the recipient and payload fields that send needs are verified (email verification for email outreach)? → **Warning**: "[Field] sends before [required field] is verified. Expect bounces or rejected records."

**W3: Missing engagement notes for disqualification**
Does the workflow create HubSpot engagement notes only for qualified leads? Check if there are engagement fields gated on disqualification conditions → **Warning**: "No engagement notes for disqualified leads. CRM will lack context on why accounts were skipped."

**W4: autoRunOnNewRow not enabled on destination tables**
For tables that receive data via Send to Table:
- Is `autoRunOnNewRow` enabled? If not → **Warning**: "Table [name] receives rows from Send to Table but autoRunOnNewRow is off. Action fields won't cascade automatically."

**W5: Source table not triggered after create_table**
For tables with a source field (HubSpot import, LinkedIn import):
- Does the table have data rows? If 0 rows → **Warning**: "Table [name] has a source field but no data. The source import may not have been triggered after creation."
- Not a finding while an import is running or has not fired yet: check `list_runs` first (imports take 10 to 30+ minutes; a scheduled import waits for its next fire).

**W6: Company intelligence not propagated to contact tables**
For contact-level tables that have AI email/outreach fields:
- Is there a `lookup_single_record` back to the companies table? If not → **Warning**: "Table [name] has AI outreach fields but no lookup to company intelligence. Emails will be generic."

**W7: Oversized formula used for semantic classification**
For formula fields that classify free-text values:
- Does the config/prompt embed long enumerations, geography lists, industry lists, job-title dictionaries, or synonym maps? Does the source column contain ambiguous values such as mixed countries and cities? If yes → **Warning**: "Field [name] uses a formula for open-ended semantic classification. Replace with a tightly gated `custom_ai_agent` field and use formulas only for downstream deterministic gates."

**W8: autoUpdateDependents on with paid or external-write fields downstream**
For tables where `get_table_schema` reports `table.autoUpdateDependents: true`:
- Do paid actions, CRM writes or outreach enrollments depend on fields that change often (a scheduled or manual field run, hand edits, `update_row`; an import's refresh and a send from another table re-run nothing)? If yes → **Warning**: "Table [name] re-runs [fields] on every value change, manual edits included. Each change spends credits and can write to [system]. Confirm this is intended."

**W9: Scheduled action field on a large table**
For action fields whose `schedule.enabled` is true:
- Every fire re-runs every row its run condition admits, filled cells included: the run condition is the per-row gate. Is the row count times the cost per row, at that interval, something the user agreed to? If it looks unplanned → **Warning**: "Field [name] re-runs [N] rows every [interval]. Confirm the recurring credit cost, and add a refresh rule to the run condition (the gap column empty, or a value older than the agreed age), not only a longer interval."

**W10: Schedule chain gaps**
For tables with a scheduled field or import → **Warning** when:
- A scheduled field only reads other columns' output (a send, a CRM write, a formula-like step) instead of following through `autoUpdateDependents`: its own clock keeps no order with the column it reads.
- A scheduled action field has dependents while `table.autoUpdateDependents` is false: they keep their first answer.
- Two scheduled fields feed one paid or writing field: it runs once per change. Name the double run.
- A must-be-fresh field (research, enrichment) has no schedule and follows only an import: an import refresh reaches no dependents.
Message: "Field [name]: [gap]. Schedule the column that must be fresh, let readers follow through autoUpdateDependents, and remove schedules from readers."

**W11: Destructive or duplicating automation**
→ **Warning** when:
- `table.autoDedupe` is on for a column the table's own source import refreshes: the next import re-creates the deleted rows and runs their paid columns again. Dedupe the table it sends to instead.
- A note, task or campaign add has no key (a property the same run writes, a lookup into a delivered table) and sits on a table with `autoUpdateDependents` on: any change to a column it reads posts it again. Gate it on a key the destination or a history table already holds.
- A send or CRM write is gated on a producer's `hasNoError` (true for skipped and never-run cells too) or on a not-empty test of a column that can hold a sentinel word ("Not found", "NONE"): gate on the verdict value or a Result formula.
- A runnable CRM, outreach, notification or HTTP field holds a placeholder id (`PENDING_*`, `TODO`, `TBD`, a sample id): resolve the real id, or leave `autoRunEnabled: false`.
- A `baseloop_send_http_request` field holds an API key or webhook URL: `get_table_schema` returns it to everyone who can read the table. Prefer the connected native action.

## Info (best practices)

**I1: Scaling Ladder compliance**
Check `list_runs` for recent runs; it reports `totalRows`, not the run action. Is there a manual run (`trigger: "manual"`) of a paid field whose `totalRows` equals `table.rowCount`, with no smaller run of that field before it? Skip source fields: their runs always cover the whole set. → **Info**: "Field [name] was run on all rows at once. Consider using the Scaling Ladder (first_one → first_ten → full)."

**I2: CRM lookup misses a property or id the workflow needs downstream**
For CRM-syncing workflows, does the CRM lookup return every property and object id the workflow needs downstream (the record id for updates, the company id for associations, the properties gates and prompts read)? If not → **Info**: "Lookup [name] does not return [property or id]. Add it to the lookup's fields or add a second lookup."

**I3: Missing table source tag**
For workflows cloned from templates, does each table have a "Table Source" field or formula? → **Info**: "No table source identifier. Downstream systems can't distinguish which campaign batch records came from."

**I4: Quiet source**
For each scheduled or webhook source: compare the newest row's Created At (`list_rows` with `sorting` on the Created At field, `desc`, limit 1) with the interval, and for a scheduled import read `list_runs` on the source field for failed fires. No new rows for several intervals, or a failed fire → **Info**: "Source [name] has created no rows since [date] (interval [interval]). A source that stopped returning rows looks like one with nothing new."
