---
name: baseloop-gtm-review
description: "\"Check my workflow\", \"review this before I run it\", \"is this set up right\", \"why is this using so many credits\", \"audit this workspace\". Reads an existing Baseloop workspace or table and lists mistakes, wasted credits and risky CRM or outreach steps by severity. Changes nothing."
argument-hint: "[workspace name or table name to audit]"
---

# Review: Proactive Workflow Audit

<!-- INTERACTION-METHOD-START -->

Questions to the user follow the Interaction Method at the top of the `baseloop-gtm` start skill. In short: ask through the blocking question tool (`AskUserQuestion` in Claude Code; load its schema with `ToolSearch` first when it is not loaded), every question that can be answered now in 1 call, 4 at most, the recommended option first. Never skip a question in silence. A question about a recommendation is not a no: answer it, recommend it once more, and change the plan only on a clear no.

<!-- INTERACTION-METHOD-END -->

First, load the `baseloop-gtm` start skill (in Claude Code: the Skill tool) unless it is loaded in this session. Do not go on without it: it holds what Baseloop is, the transport choice, the cheapest-first order, the cost rule and the rules that apply to every build.

The know-how and the pitfalls of each area of the product are files in `references/`. No check needs them up front: the tables under "Files" say when each is read.

Inspect an existing workflow for known pitfalls, missing safeguards, low-value work, and data-quality risks. This skill is **read-only**: it never creates, updates, or deletes anything.

## Target

<audit_target>$ARGUMENTS</audit_target>

If the target above is empty, ask: "Which workspace or table should I audit? I'll check it for known pitfalls and missing safeguards."

Before starting, read [transport.md](./references/transport.md) and [platform-discovery.md](./references/platform-discovery.md), unless read in this session, and [review-checklist.md](./references/review-checklist.md) in full: it is the audit. Do not read the pitfalls files, the know-how files or `error-patterns.md` up front. If CLI or MCP was already used successfully earlier in this workflow, continue using that transport. Otherwise select whichever transport is available and healthy, then keep this audit read-only under that transport.

## Phase 0: Load Applicable Learnings

If `docs/solutions/` exists in the working directory, read `solutions-schema.md` ("Loading learnings") and follow its row for the review. Otherwise skip silently.

---

## Phase 1: Discover

Use the selected transport for every Baseloop tool call:

1. `list_workspaces`: find the target workspace.
2. `list_tables`: get all tables in the workspace.
3. `get_connected_platforms`: load org-specific provider connection state.
4. `list_actions`: load current action metadata, including `connectionStatus`, `creditCostHint`, lifecycle flags, and detailed-guide availability.
5. For each table: `get_table_schema` without `fieldId` for fields, types, `table.rowCount`, `autoRunOnNewRow` and `autoUpdateDependents`; then `get_table_schema` with `fieldId` for every action field. The table-level call gives, for each field, what it reads (`reads`) and its run condition in words (`runsWhen`); the per-field call returns `input` and the full run condition, so confirm there before reporting a run condition as missing.
6. For action fields whose schema or guide matters to the audit, call `get_action_schema`. Use `resolve_action_options` when validating CRM properties, campaign IDs, enum values, Send to Table paths, or other dynamic options.
7. For tables with data: `list_rows` (limit 5). Spot-check for errors, nulls, or unexpected values.

Build a mental map of the workflow: source tables → enrichment tables → routing tables → CRM sync tables.

---

## Phase 2: Audit

Check every table and field against the checklist in `review-checklist.md`: 7 Critical, 11 Warning and 4 Info checks. For each finding, record the severity and specific field.

When a check fires and the finding needs the rule or the fix behind it, read the file the tables under "Files" name for it, and not before.

---

## Phase 3: Report

Present findings grouped by severity. Number findings sequentially across the whole report, and renumber after pruning a false positive, so the user can answer by number:

```
## Workflow Audit: [workspace name]

**Tables audited:** [count]
**Fields inspected:** [count]

### Critical ([count])
1. **C1** [table > field]: [description]
2. **C2** [table > field]: [description]
...

### Warning ([count])
3. **W1** [table]: [description]
...

### Info ([count])
4. **I1** [table > field]: [description]
...

### Summary
- [X] critical issues that should be fixed before running at scale
- [Y] warnings that may cause problems
- [Z] informational suggestions

### Recommended Next Steps
1. Fix critical issues first (`/baseloop-gtm:baseloop-gtm-diagnose` for a failing column; `/baseloop-gtm:baseloop-gtm-plan` or `/baseloop-gtm:baseloop-gtm-build` for a design finding)
2. Address warnings before scaling to full dataset
3. Consider info items for workflow optimization
```

Where a fix goes: a failing column (it errors, stays empty or returns a wrong value) goes to diagnose. A design finding (a missing run condition or lookup, a write with no approval, a wrong order of steps) goes back to the plan when the design itself must change, and to the build when the design holds and a column must be added or set right. This skill fixes nothing itself.

If zero findings: "Workflow looks healthy. No known pitfalls detected."

## Files

All in `references/`.

**By area.** Read a file of this table only when a check fires and the finding needs the rule or the fix behind it: the know-how file for the rule, the pitfalls file for the failure and its fix.

| Know-how | Pitfalls |
|---|---|
| [area-sources.md](./references/area-sources.md): how rows get in, finding people | [pitfalls-sources.md](./references/pitfalls-sources.md) |
| [area-enrichment.md](./references/area-enrichment.md): emails, mobiles, profiles, company data | [pitfalls-enrichment.md](./references/pitfalls-enrichment.md) |
| [area-outreach.md](./references/area-outreach.md): LinkedIn sequences, email campaigns, replies | [pitfalls-outreach.md](./references/pitfalls-outreach.md) |
| [area-crm.md](./references/area-crm.md): lookups and writes | [pitfalls-crm.md](./references/pitfalls-crm.md) |
| [area-ai-research.md](./references/area-ai-research.md): research and AI steps | [pitfalls-ai-research.md](./references/pitfalls-ai-research.md) |
| [area-tables.md](./references/area-tables.md): fields, formulas, sends between tables, schedules, views | [pitfalls-tables.md](./references/pitfalls-tables.md) |

**The other files.**

| File | Read when |
|---|---|
| [transport.md](./references/transport.md), [platform-discovery.md](./references/platform-discovery.md) | before Phase 1, unless read in this session |
| [review-checklist.md](./references/review-checklist.md) | before Phase 1, in full: it is the audit |
| [pitfalls.md](./references/pitfalls.md) (index), [pitfalls-rules.md](./references/pitfalls-rules.md) | only when a check fires: the index to find a pitfall by its title, `pitfalls-rules.md` for a pitfall of no single area (a full run with no test, a missing run condition, a placeholder id, a credential in an HTTP field) |
| [scaling-ladder.md](./references/scaling-ladder.md) | checks C4b and I1 |
| [outreach.md](./references/outreach.md) | check C4b on a Send to sequence column |
| [extraction-fields.md](./references/extraction-fields.md) | only when a finding is about a value read out of a result (a nested reference or an extraction column) and needs the rule behind it |
| Patterns files: `workflow-patterns.md` (index), `patterns-tables.md`, `patterns-crm.md`, `patterns-enrichment.md`, `patterns-ai-research.md`, `patterns-sources.md`, `patterns-outreach.md`, `patterns-qualification.md`, `patterns-inbound.md`, `patterns-more.md` | only when a finding's fix is a pattern that a know-how file or a pitfall names by title |
| [error-patterns.md](./references/error-patterns.md) | a spot-check row shows an error |
| [solutions-schema.md](./references/solutions-schema.md) | only when `docs/solutions/` exists in the working directory |
