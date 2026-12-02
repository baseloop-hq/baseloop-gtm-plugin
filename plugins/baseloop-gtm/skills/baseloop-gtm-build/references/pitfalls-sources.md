<!-- SYNC SOURCE: docs/reference-sources/pitfalls-sources.md. Run `bun run references:sync` to refresh. Do not edit directly. -->

# Common Pitfalls: Sources and finding people

Known failure modes when building Baseloop workflows. Each entry: symptom, cause, fix. The other areas are listed in `pitfalls.md`, the index.

**For runtime error diagnosis** (field failed, unexpected output, data not flowing), see `error-patterns.md` in this skill's references where it has one, or use the `baseloop-gtm-diagnose` skill.

---

## Source action not running after create_table

**Symptom:** Table created with source field but contains no data rows.

**Cause:** `create_table` with `sourceField` creates the table and source field but does NOT auto-trigger the import.

**Fix:** After creating the table:
1. Use the source's own sampling controls when available (for example, `recordLimit`, `maxJobs`, list selection, criteria, or selected properties from `get_action_schema`).
2. Call `run_field` with only the table ID and source field ID. Omit `runAction` and `selectedIds`; source imports execute as `entire_set` internally and create or update their own rows.
3. `wait_for_run` and inspect `sourceImportSummary` when available.
4. Verify imported data with `list_rows` or `get_row_details`.

---

## LinkedIn search returns "Not Found" for non-LinkedIn audiences

**Symptom:** `li_find_people_at_company` returns "Not Found" for a large percentage of rows. The workflow dead-ends for those companies — no contacts found, no downstream processing.

**Cause:** The target group isn't active on LinkedIn. Common with small businesses, non-tech industries (e.g., local services, agriculture, construction), or specific regions with low LinkedIn adoption.

**Fix:** Add a `custom_ai_agent` field with `enableWebSearch: true` and `outputFormat: "jsonSchema"` as a fallback. Gate it on the Find People field being `isNotFound` OR `hasError` (one condition, `combinator: "or"`): a provider error never sets not found. The AI searches company websites, team pages, Crunchbase, press releases, and other public sources. Route its `contacts` array with a Send to Table `send_for_each_item` into the same table Find People writes to (its `destinationListId`). Both paths converge into the same downstream workflow.

**JSON Schema example for the fallback AI:**
```json
{
  "type": "object",
  "properties": {
    "contacts": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "full_name": { "type": "string" },
          "first_name": { "type": "string" },
          "last_name": { "type": "string" },
          "title": { "type": "string" },
          "email": { "type": "string" },
          "linkedin_url": { "type": "string" }
        },
        "required": ["full_name", "first_name", "last_name"]
      }
    }
  },
  "required": ["contacts"]
}
```

---

## Changed-jobs filter used to find the buying committee

**Symptom:** `li_find_people_at_company` returns a handful of contacts, or none, at companies that clearly have people in the target roles.

**Cause:** Set `changedJobs: true`. It keeps only people who started a new position in the last 90 days, and it is off by default.

**Fix:** Leave `changedJobs` off for a role list (buyers, decision makers, a department). Set it only when the audience is recent movers (new hires, people who just joined). A leadership-change signal ("new CRO this year") is a research question: ask it in an AI research column (`parallel_research` by default) that returns a dated source.

---

## Also read, from other areas

These pitfalls sit in another area's file and matter here too. The file is in this skill's references.

| Pitfall | File |
|---|---|
| Wrong sourceArrayPath in send_for_each_item | `pitfalls-tables.md` |
| Downstream table not auto-processing new rows | `pitfalls-tables.md` |
| Copying from a table with Input source creates plain fields on destination | `pitfalls-tables.md` |
