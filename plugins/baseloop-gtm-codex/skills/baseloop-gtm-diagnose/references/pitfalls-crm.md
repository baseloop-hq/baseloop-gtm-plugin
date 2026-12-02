<!-- SYNC SOURCE: docs/reference-sources/pitfalls-crm.md. Run `bun run references:sync` to refresh. Do not edit directly. -->

# Common Pitfalls: CRM

Known failure modes when building Baseloop workflows. Each entry: symptom, cause, fix. The other areas are listed in `pitfalls.md`, the index.

## Contents

- Missing parent IDs in CRM sync
- Updating contact company as flat text without Company object
- HubSpot property name mismatch
- Not writing engagement notes for disqualification reasons
- A note, task or campaign add created twice cannot be undone
- Domain mismatch between input and enrichment result
- Single HubSpot lookup returning incomplete data
- HubSpot enum property mismatch
- Also read, from other areas

**For runtime error diagnosis** (field failed, unexpected output, data not flowing), see `error-patterns.md` in this skill's references where it has one, or use the `baseloop-gtm-diagnose` skill.

---

## Missing parent IDs in CRM sync

**Symptom:** Contacts created in HubSpot without company association (orphan records).

**Cause:** Did not pass the company's HubSpot object ID when creating contacts.

**Fix:** Carry the parent company/account ID into the contact table, then configure the CRM create/update action to associate the child record with that parent. Use `get_action_schema` for the routing action and CRM action, `get_table_schema` for field names, and `resolve_action_options` for association or property options. Do not hardcode mapping syntax from memory.

---

## Updating contact company as flat text without Company object

**Symptom:** Contact's company field is updated in HubSpot, but the contact has no Company object association. HubSpot's company-level reporting, deal pipelines, and ABM features show incomplete data. Sales reps can't navigate from the contact to the company record.

**Cause:** Workflow detects a job change and pushes the new company name as a text field on the contact, but never creates the Company object in HubSpot or associates the contact with it.

**Fix:** Any workflow that updates a contact's company after a job change must include the full company chain:

1. **Resolve company identity** — produce a stable domain or CRM lookup key, using enrichment output or a gated AI/web-research fallback when needed.
2. **Lookup company/account** — use the current CRM lookup action guide and gate on a non-null lookup key.
3. **Create company/account if missing, from a companies table**: a HubSpot company create never dedupes, so create each company once from a companies table (auto-dedupe on domain) when the lookup reports not found, never from a contacts table, where three contacts at one company create three companies. Then look the company id back up from the contacts table.
4. **Consolidate company/account ID** — use a formula or extraction field to get the ID from whichever source produced it.
5. **Associate the contact** — configure the CRM contact create/update action from its live `get_action_schema` guide so it links to the consolidated company/account ID.

**Prevention:** Before designing any job-change or company-enrichment workflow, ask: "Does this workflow create/link the Company object, or just update flat text?" If the answer is flat text, the workflow is incomplete.

---

## HubSpot property name mismatch

**Symptom:** HubSpot create/update fails or ignores fields silently.

**Cause:** Used display names instead of internal property names (e.g., "Lead Status" instead of `hs_lead_status`).

**Fix:** Always use `resolve_action_options` to get valid HubSpot property internal names. Never guess property names.

---

## Not writing engagement notes for disqualification reasons

**Symptom:** CRM records have no context on why a company wasn't pursued. Sales reps can't tell why an account was skipped.

**Cause:** Workflow only writes HubSpot engagement notes for qualified companies, not for disqualified ones.

**Fix:** Write one note per record per outcome, with the reason in its body. One `hubspot_create_engagement` field whose body is a formula naming the outcome and the data behind it, gated on Note Needed (see "A note, task or campaign add created twice cannot be undone"). Separate note fields per reason post several notes when a record fails several checks. The reasons the body formula covers, for example:
- "NOTE: Size Disqualified" — gated on staff qualification = "Disqualified"
- "NOTE: Country Count Disqualified" — gated on country qualification = "Disqualified"
- "NOTE: LinkedIn Not Found": gated on LinkedIn URL being `null`

Each note should include the specific data that triggered disqualification (e.g., "Staff count: 45, required: {threshold}+"). This creates a full audit trail in the CRM. Gate each note on a key so a re-run cannot post it twice (see "A note, task or campaign add created twice cannot be undone").

---

## A note, task or campaign add created twice cannot be undone

**Symptom:** The same CRM note or task appears two or more times on a record, or a lead is enrolled twice, after a re-run, a config fix or an upstream edit.

**Cause:** A note, task or record created twice cannot be undone from the table. With `autoUpdateDependents` on, any change to a column the note reads re-runs it with skip-filled-cells off and posts again.

**Fix:** Gate each create on a key the destination or a history table already holds: a property the same run writes, or a `lookup_single_record` into a table of delivered notes. Keep the sequencer's duplicate checks on. Put events in a dated note and states in a property. For notes, one buildable gate is **Note Needed**: a formula that is `yes` when the row's outcome differs from the outcome the CRM record last noted (a property the same run writes, read back by the HubSpot lookup); gate the note on `Note Needed = yes`. Run conditions compare a column with a fixed value, so the comparison lives in the formula.

---

## Domain mismatch between input and enrichment result

**Symptom:** HubSpot lookup finds no match even though the company exists in CRM. Or enrichment data is for a subsidiary instead of the parent company.

**Cause:** The enriched company profile has a different domain than the input (common with regional sites like `.fr` vs `.com`, subsidiaries, or rebrands).

**Fix:** Do two HubSpot lookups: one on the input domain, one on the enrichment-discovered domain. Merge both lookups into one Effective ID formula that returns whichever id was found (lookup ids only, never the create's output). Keep exactly one create, one update and one note: gate the create on both lookups being `isNotFound` and give it every property the update writes; gate the update on either lookup being `isFound` (one `or` condition) and point its record id at the Effective ID. Never add a create, update or note per lookup path.

---

## Single HubSpot lookup returning incomplete data

**Symptom:** Missing CRM data fields despite the record existing in HubSpot. Or engagement data is empty while account data is present.

**Cause:** A single `hubspot_lookup_object` field can only extract a limited set of properties. Different property types (account data vs engagement data) may require separate queries.

**Fix:** Use multiple `hubspot_lookup_object` fields on the same table, each pulling different property sets. Example: one lookup for account metadata and company ID, a second lookup for engagement metadata such as notes and last contacted date. Name them clearly (e.g., "Lookup Object (Engagement)").

---

## HubSpot enum property mismatch

**Risk level:** MEDIUM — causes row-level failures that block CRM sync.

**Symptom:** `INVALID_OPTION` error on HubSpot create/update. Error message lists allowed values in SCREAMING_SNAKE_CASE.

**Cause:** Mapping a field like `industry` or `lifecyclestage` with human-readable values ("Computer Software", "IT Services and IT Consulting") instead of HubSpot's internal enum format (SCREAMING_SNAKE_CASE). This happens when sourcing data from external enrichment providers — their format will NOT match HubSpot's enum format.

**Prevention:**
- Use `resolve_action_options` to check valid enum values before mapping
- When sourcing data from external enrichment, assume the format will NOT match HubSpot's enum format
- Omit enum fields from automated mappings unless you can guarantee format conversion

**If you already made this mistake:**
- `update_field` to remove the enum field from fieldMapping
- Re-run the failed rows: `run_field` with `runAction: "custom_range"`, `selectedIds` set to the `failedRowIds` from `get_run_status` and `skipCellsWithData: false` (allowed on named rows, so the retry runs even when a failed row kept its old value)

---

## Also read, from other areas

These pitfalls sit in another area's file and matter here too. The file is in this skill's references.

| Pitfall | File |
|---|---|
| Referencing action field output instead of its fullValue data | `pitfalls-tables.md` |
| Data quality issues from mismatched company names | `pitfalls-enrichment.md` |
| Enriching recently contacted accounts | `pitfalls-enrichment.md` |
| Missing two-hop CRM lookup for outreach reply context | `pitfalls-outreach.md` |
