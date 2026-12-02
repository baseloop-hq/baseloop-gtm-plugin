---
name: baseloop-gtm-diagnose
description: "\"This column shows errors\", \"why is this cell empty\", \"the column did not run\", \"it stopped running\", \"the rows did not arrive in the other table\", \"it found nothing\", \"it created duplicates\", \"the output is wrong\". Finds the cause in Baseloop, fixes it and retests the fix."
argument-hint: "[table name, field name, or problem description]"
---

# Diagnose a Workflow Error

<!-- INTERACTION-METHOD-START -->

Questions to the user follow the Interaction Method at the top of the `baseloop-gtm` start skill. In short: ask through the blocking question tool (`AskUserQuestion` in Claude Code; load its schema with `ToolSearch` first when it is not loaded), every question that can be answered now in 1 call, 4 at most, the recommended option first. Never skip a question in silence. A question about a recommendation is not a no: answer it, recommend it once more, and change the plan only on a clear no.

<!-- INTERACTION-METHOD-END -->

First, load the `baseloop-gtm` start skill (in Claude Code: the Skill tool) unless it is loaded in this session. Do not go on without it: it holds what Baseloop is, the transport choice, the cheapest-first order, the cost rule and the rules that apply to every build.

Before fixing a step, read the know-how and the pitfalls of its area: in each file only the sections its contents list names for the step or the symptom. A file with no contents list is short: read it whole.

| Area | Know-how | Pitfalls |
|---|---|---|
| Sources (how rows get in, finding people) | [area-sources.md](./references/area-sources.md) | [pitfalls-sources.md](./references/pitfalls-sources.md) |
| Enrichment (emails, mobiles, profiles, company data) | [area-enrichment.md](./references/area-enrichment.md) | [pitfalls-enrichment.md](./references/pitfalls-enrichment.md) |
| Outreach (LinkedIn sequences, email campaigns, replies) | [area-outreach.md](./references/area-outreach.md) | [pitfalls-outreach.md](./references/pitfalls-outreach.md) |
| CRM (lookups and writes) | [area-crm.md](./references/area-crm.md) | [pitfalls-crm.md](./references/pitfalls-crm.md) |
| AI research (research and AI steps) | [area-ai-research.md](./references/area-ai-research.md) | [pitfalls-ai-research.md](./references/pitfalls-ai-research.md) |
| Tables (fields, formulas, sends between tables, schedules, views) | [area-tables.md](./references/area-tables.md) | [pitfalls-tables.md](./references/pitfalls-tables.md) |

## Problem

<problem_description>$ARGUMENTS</problem_description>

If the problem description above is empty, ask: "Which table or field is having issues? Describe what you expected vs. what happened."

Before starting, read [transport.md](./references/transport.md) and [platform-discovery.md](./references/platform-discovery.md), unless read in this session, to load the transport contract and current runtime-discovery rules. `error-patterns.md` and `pitfalls.md`, the index of pitfalls by title, wait for Phase 1 Step 4. Know-how and pitfalls files are read by section. If CLI or MCP was already used successfully earlier in this workflow, continue using that transport. Otherwise select whichever transport is available and healthy, then use it consistently through investigation, fix, and verification.

## Capturing Learnings

Only when the user explicitly asks to remember, save, or document a workflow learning: read [solutions-schema.md](./references/solutions-schema.md) ("Capturing a learning") and write the learning as it says.

## Phase 0: Load Applicable Learnings

If `docs/solutions/` exists in the working directory, read `solutions-schema.md` ("Loading learnings") and follow its row for diagnose. Otherwise skip silently.

---

## Phase 1: Investigate (read-only)

Gather evidence without changing anything. Use the selected transport for every Baseloop tool call.

### Step 1: Locate the failing table and field

1. `list_tables`: identify the table mentioned in the problem.
2. `get_table_schema`: find the failing field. Look for fields whose action matches the problem description.
   Then call `get_table_schema` with its `fieldId`: only the per-field call returns its `input`, `runConditions` and extraction path.
3. If unclear which field is failing, `list_rows` with `filters` (e.g. `hasError` operator) to find rows with errors. For large tables, use `list_row_ids` with `hasError` filter to efficiently get just the IDs of failing rows without loading cell data.
4. For action fields, call `get_connected_platforms` and `list_actions` to verify the provider is connected and the action is current. Inspect `connectionMode`, `connectionStatus`, `creditCostHint`, `isBeta`, `deprecationNotice`, and `hasDetailedGuide` (a compact list leaves `isBeta` and `deprecationNotice` to `get_action_schema`: see "When the `list_actions` Catalog Is Large" in [platform-discovery.md](./references/platform-discovery.md)). A missing connection is a cause only when `connectionMode` is `required`.
5. Call `get_action_schema` for the failing action before changing config. Use `resolve_action_options` for dynamic dropdowns, CRM properties, Salesforce API names, campaign IDs, Send to Table array paths, and enum values. Use `get_table_schema` again immediately before writing field references.

### Step 2: Read the error

If a `runId` is available, read `failureReasons` (why rows failed, most common first) from `get_run_status` or `wait_for_run` before opening rows, with the run-level stats (succeeded, skippedDueToConditions, failed, total). Then take failing rows from `failedRowIds` (`get_run_status` lists at most 10).

1. `get_row_details` (without fieldId): see all cell values for a failing row. Identify which cells show "error" or unexpected nulls.
2. `get_row_details` (with fieldId): read the `errorMessage` and `fullValue` for the failing field. The `fullValue` often contains partial execution data, API responses, or AI reasoning.
3. Sanitize before reporting: redact emails, phone numbers, names, tokens, API keys, auth headers, raw API bodies, and AI reasoning. Report field names, row counts, error classes, and short sanitized excerpts only.

### Step 3: Trace upstream

For each `{{field_name}}` referenced in the failing field's config:
1. Check if the referenced field exists in `get_table_schema`.
2. Check if the referenced field has a non-null value in the failing row via `get_row_details`.
3. If the upstream value is null or wrong, the upstream field is the real problem: recurse.

### Step 4: Match against known patterns

Compare findings against [error-patterns.md](./references/error-patterns.md). Read only the section named on the line that fits, or the one its contents list names for the symptom.
- Empty errorMessage → config crash. Section: Cell status "failed" with empty or generic errorMessage
- All rows failed → configuration problem (property names, auth). Section: All rows failed in a run
- Send to Table 0 rows → sourceArrayPath or condition issue. Section: Send to Table creates 0 rows in destination
- Formula error → renamed fields or syntax. Section: Formula returns error or unexpected value
- AI empty output → upstream nulls, vague prompt. Section: Custom AI Agent returns empty, null, or irrelevant output
- CRM or API destination ignores fields → invalid property names (display names vs internal names) or enum mismatches: check each against `resolve_action_options`. Section: HubSpot create/update silently ignores fields
- Run hangs → rate limits, web search, or stuck. Section: Run hangs (processing for >5 minutes on small batch)
- autoRunCondition blocks → wrong operator or upstream data. Section: autoRunCondition prevents field from executing
- Duplicate rows, duplicate columns in a destination table, or a record, note or task created twice in the CRM → pitfalls: "Wrong sourceArrayPath in send_for_each_item" (2 direct causes of duplicate rows), "Auto-dedupe deletes rows, and its key defines a duplicate" and "Send to Table: pre-creating fields in destination" in `pitfalls-tables.md`; "A note, task or campaign add created twice cannot be undone" in `pitfalls-crm.md`; for a contact or a company created twice, "Look up before create" in `area-crm.md`

When no section fits, look for the symptom in the titles of the index `pitfalls.md` and read that pitfall before the diagnosis.

---

## Phase 2: Diagnose

A run that succeeded can still be the problem: a wrong value, a duplicate row or record, nothing found, no rows in the destination. When the user named such a result, or Phase 1 showed one, diagnose it below like a failure, with the rows that show it as the evidence.

No error found (no failed cell or run, and no wrong, duplicate or missing result either): say so with what was checked (column, rows, runs), name what empty cells are (not run yet, or a run condition not met) and ask where the user sees the problem. Never run a column to look for an error.

Present findings to the user:

```
**Symptom:** [What was observed]
**Affected field:** [table_name > field_name (action_key)]
**Error data:** [sanitized errorMessage or short sanitized fullValue excerpt]
**Root cause:** [Identified cause from error-patterns.md or investigation]
**Confidence:** High / Medium / Low
**Related pitfall:** [If a pitfall from pitfalls.md applies, reference it]
```

- **High confidence**: Error matches a known pattern exactly. Proceed to fix.
- **Medium confidence**: Error matches a pattern partially. Proceed but watch for secondary issues.
- **Low confidence**: Error is ambiguous. Ask the user for more context before fixing.

---

## Phase 3: Fix and Verify

### Step 1: Apply the fix

Before the fix and the re-run, read the know-how and the pitfalls of the step's area (the table at the top) and always "What starts on its own" in `area-tables.md`. Then, based on the diagnosis:
- **Config error** (wrong property names, field mappings, prompt): `update_field` with corrected config.
- **Upstream data issue**: Diagnose the upstream field first (recursive: go back to Phase 1 for that field).
- **Auth/rate limit**: Tell the user to reconnect the platform or wait.
- **Formula error**: Use `preview_formula` to iterate the formula until correct, then `update_field`.

### Step 2: Re-run the fixed field

1. `run_field` with `runAction: "custom_range"`, `selectedIds` holding one failing row id from Phase 1, and `skipCellsWithData: false`: it retests a row that failed. Not `first_one`, which may re-run a row that never failed and overwrite a good cell with a paid run.
2. `wait_for_run` to wait for completion.

### Step 3: Verify the fix

1. `get_row_details` with fieldId: confirm the error is gone and output looks correct.
2. If still failing, re-read the error and try a different fix. Maximum 2 attempts before escalating to the user.

### Step 4: Scale up

1. `run_field` with `runAction: "first_ten"` and `skipCellsWithData` at its default: failed cells in the range re-run, cells that already hold good data are left alone. The tool refuses `skipCellsWithData: false` with `first_ten` or `first_hundred`. When the bad output was stored as data rather than an error, collect those row IDs (`list_rows` with the `hasNoError` filter, or the rows inspected in Step 3) and pass `runAction: "custom_range"` with `selectedIds` and `skipCellsWithData: false`.
2. `wait_for_run`, then `get_run_status`: confirm 0 failures.
3. If any failures remain, investigate the failing rows (they may have different data that triggers a different error).

### Step 5: Report and handoff

Present the resolution:
```
**Fixed:** [What was wrong and what was changed]
**Verified:** [X/Y rows passing after fix]
**Next steps:**
- The full run on the remaining rows, only with user approval (the fix already ran on 10 rows)
- Check downstream tables for cascading issues
- Run `/baseloop-gtm:baseloop-gtm-diagnose` on any other failing fields
```

If the fix resolved one field but revealed issues in downstream fields, offer to diagnose those next.

## Files

| File | Read when |
|---|---|
| `transport.md`, `platform-discovery.md` | before Phase 1, unless read in this session |
| `error-patterns.md` | Phase 1 Step 4: only the section that step names |
| The 12 files of the area table | before fixing a step of that area, by section |
| [pitfalls.md](./references/pitfalls.md) | Phase 1 Step 4, when no section fits: the symptom by title |
| [pitfalls-rules.md](./references/pitfalls-rules.md) | when `pitfalls.md` names it |
| [extraction-fields.md](./references/extraction-fields.md) | the failing value is read from a result |
| [outreach.md](./references/outreach.md) | the failing step is an outreach column |
| [scaling-ladder.md](./references/scaling-ladder.md) | before the 10-row run or a full run after a fix (Phase 3 Step 4) |
| `workflow-patterns.md` (the index), `patterns-tables.md`, `patterns-crm.md`, `patterns-enrichment.md`, `patterns-ai-research.md`, `patterns-sources.md`, `patterns-outreach.md`, `patterns-qualification.md`, `patterns-inbound.md`, `patterns-more.md` | only when a know-how file or a pitfall names a pattern by title |
| `solutions-schema.md` | only when `docs/solutions/` exists, or the user asks to save a learning |
