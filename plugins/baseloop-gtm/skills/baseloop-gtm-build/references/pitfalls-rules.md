<!-- SYNC SOURCE: docs/reference-sources/pitfalls-rules.md. Run `bun run references:sync` to refresh. Do not edit directly. -->

# Common Pitfalls: Rules that apply to every build

Known failure modes when building Baseloop workflows. Each entry: symptom, cause, fix. The other topics are listed in `pitfalls.md`, the index.

**For runtime error diagnosis** (field failed, unexpected output, data not flowing), read `error-patterns.md`.

---

## Running all rows without testing first

**Symptom:** Hundreds of credits burned, garbage data in CRM, API errors discovered only after all rows processed.

**Cause:** Ran the whole table (`entire_set`, or `first_hundred` on a table with <100 rows) before checking the output of one row. A bare `run_field` on an action field runs `first_ten`, not all rows.

**Example failure mode:** Agent created a field, immediately ran it on the full table, then created the next field and ran that on the full table too. By the time a HubSpot API error was discovered at the final step, hundreds of credits had been spent and many CRM records had been created, including duplicates and invalid entries.

**Fix:** Follow the host's sample limits and approval protocol. On action fields, always pass `runAction` or explicit row IDs. Verify the sample before widening to the approved scope. For tables with >100 rows, use `list_row_ids` to paginate through all row IDs, then batch them through `run_fields` with `rowIds` (max 100 per batch). Use `hasNotRun` or `hasError` filters to only target unprocessed rows.

**Prevention:** Pass `runAction` on every action-field `run_field` (omitted, it runs `first_ten`). A source field takes no `runAction`: `run_field` refuses `selectedIds` or anything but `entire_set` there, so size an import through its own config (`maxContacts`, `maxEngagements`, a record limit) set low for the first run. Watch for `first_hundred` on small datasets: it runs everything if the table has <100 rows. For large tables, always use the `list_row_ids` → batch pattern instead of relying on `first_hundred`.

---

## Missing autoRunCondition gating

**Symptom:** Enrichment, people-finding, or AI actions run on rows that should have been filtered, producing low-value work or bad downstream data.

**Cause:** Did not set `autoRunCondition` to gate on reliable upstream prerequisites, or treated every row as eligible even after CRM/blocklist/dedupe signals narrowed the audience.

**Fix:** Gate credit-consuming actions when a reliable prerequisite exists and the gate preserves the workflow's selected quality tier. Example: gate `custom_ai_agent` on `enrich_company` being `notNull` when the prompt depends on enriched company data. Gate `hubspot_create_object` on `hubspot_lookup_object` being `isNotFound`. Do not add gates that suppress rows the workflow explicitly needs for coverage, confidence, CRM integrity, contact quality, deliverability, or downstream conversion.

---

## Placeholder IDs in runnable external fields

**Symptom:** A CRM, outreach, notification or HTTP field fails on every row, or writes to the wrong record, campaign or channel.

**Cause:** The field was created runnable with a placeholder id (`PENDING_*`, `TODO`, `TBD`, a sample id) meant to be replaced later, and a run or a new row fired it first.

**Fix:** Never create a runnable CRM, outreach, notification or HTTP field with a placeholder id. Resolve the real value (`resolve_action_options`), leave `autoRunEnabled: false`, or ask.

---

## Credentials stored in an HTTP request field

**Symptom:** An API key or webhook URL shows up in `get_table_schema` for everyone who can read the table.

**Cause:** A key or webhook URL typed into `baseloop_send_http_request` (a header, the query, the URL or the body) is stored in the field config itself.

**Fix:** Prefer the connected native action (`slack_send_message_to_channel`, the sequencer add-to-campaign actions, CRM actions). For a platform with no built-in action, the key goes in an HTTP API account chosen on the field: a member adds the account on the Integrations page, the agent cannot create one (`get_action_schema` has the input), and the field then holds no key. Only a webhook URL that is itself the secret still sits in the field, and only with the user's consent.

---

## Modifying an existing table without confirming with the user

**Symptom:** User asks to build a workflow or add fields. The AI finds a table in the workspace with a similar name or schema (e.g., "Companies", "Contacts") and starts adding fields or modifying it. The table belongs to a different workflow or contains production data the user didn't intend to modify.

**Cause:** The AI assumes an existing table is the right target because it looks relevant — similar name, matching entity type, or compatible fields. It skips confirmation and starts building.

**Fix:** Always ask the user which table to work in before creating or modifying fields. If the user's request is ambiguous (e.g., "enrich my companies"), list the tables in the workspace and ask which one they mean. Never assume a table is the correct target just because it has a similar name or schema.

**Prevention:** When `list_tables` or `get_table_schema` returns existing tables that look like a match, confirm with the user before modifying. The only exception is when the user explicitly names the table or there is only one table in the workspace and the request clearly applies to it.

---

## Also read, from other topics

These pitfalls sit in another topic's file and matter here too. The file is in this skill's references.

| Pitfall | File |
|---|---|
| Running the wrong field after a config fix | `pitfalls-tables.md` |

## Stalling the build on a connection the user declined

**Symptom:** The user says they will not connect LinkedIn or HubSpot now, the build stops, and every later "continue" re-asks for the connection or ends blocked on it again while the rest of the plan stays unbuilt.

**Cause:** A required connection was treated as a stop for the whole plan instead of for the steps that need it, and the user's answer was not carried into the next turn.

**Fix:** Build and run everything that does not need the connection, create the dependent steps configured but unrun, and end blocked naming the one connection. After the user declines it, those steps leave the phase: finish the rest, list them under what is still owed, and do not ask again.

**Prevention:** Read `connectionMode` per action: `required` blocks that action, `optional` blocks nothing (`li_find_people_at_company` runs on Baseloop credits). A missing connection is one line in the ending, never the ending itself.

---

