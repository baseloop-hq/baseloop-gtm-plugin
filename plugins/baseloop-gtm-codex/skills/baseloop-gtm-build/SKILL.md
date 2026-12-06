---
name: baseloop-gtm-build
description: "\"Build it\", \"go ahead\", \"create the tables\", \"set it up\", \"run it\", said after a Baseloop plan was agreed. Builds that plan: creates the tables and columns, tests each step on 1 row and then 10, checks each result and asks before the full run."
argument-hint: "[plan description or reference to a previous /baseloop-gtm:baseloop-gtm-plan output]"
---

# Build a GTM Workflow

<!-- INTERACTION-METHOD-START -->

Questions to the user follow the Interaction Method at the top of the `baseloop-gtm` start skill. In short: ask through the blocking question tool (`AskUserQuestion` in Claude Code; load its schema with `ToolSearch` first when it is not loaded), every question that can be answered now in 1 call, 4 at most, the recommended option first. Never skip a question in silence. A question about a recommendation is not a no: answer it, recommend it once more, and change the plan only on a clear no.

<!-- INTERACTION-METHOD-END -->

First, load the `baseloop-gtm` start skill (in Claude Code: the Skill tool) unless it is loaded in this session. Do not go on without it: it holds what Baseloop is, the transport choice, the cheapest-first order, the cost rule and the rules that apply to every build.

Before you create or run a step, read the know-how file of its area. Read the index `pitfalls.md` once per build, before Step 3, and open a pitfalls file when a title in it matches the step. Read a patterns file only when the plan names a pattern.

| Area | Know-how | Pitfalls | Patterns |
|---|---|---|---|
| Sources (how rows get in, finding people) | [area-sources.md](./references/area-sources.md) | [pitfalls-sources.md](./references/pitfalls-sources.md) | [patterns-sources.md](./references/patterns-sources.md) |
| Enrichment | [area-enrichment.md](./references/area-enrichment.md) | [pitfalls-enrichment.md](./references/pitfalls-enrichment.md) | [patterns-enrichment.md](./references/patterns-enrichment.md) |
| Outreach | [area-outreach.md](./references/area-outreach.md) | [pitfalls-outreach.md](./references/pitfalls-outreach.md) | [patterns-outreach.md](./references/patterns-outreach.md) |
| CRM | [area-crm.md](./references/area-crm.md) | [pitfalls-crm.md](./references/pitfalls-crm.md) | [patterns-crm.md](./references/patterns-crm.md) |
| AI research | [area-ai-research.md](./references/area-ai-research.md) | [pitfalls-ai-research.md](./references/pitfalls-ai-research.md) | [patterns-ai-research.md](./references/patterns-ai-research.md) |
| Tables | [area-tables.md](./references/area-tables.md) | [pitfalls-tables.md](./references/pitfalls-tables.md) | [patterns-tables.md](./references/patterns-tables.md) |

When presenting row data back to the user in this plugin, redact PII (first initial + domain for emails, mask phone numbers, truncate names).

## Input

<build_plan>$ARGUMENTS</build_plan>

If the plan above is empty, check the conversation for a recent `/baseloop-gtm:baseloop-gtm-plan` output. If none found, ask: "What workflow do you want to build? Run `/baseloop-gtm:baseloop-gtm-plan` first to design the architecture, or describe what you want."

## Phase 0: Load Applicable Learnings

If `docs/solutions/` exists in the current working directory, read [solutions-schema.md](./references/solutions-schema.md) ("Loading learnings") and follow its row for the build. Otherwise skip silently.

If the user explicitly asks to remember, save, or document a workflow learning, follow "Capturing a learning" in the same file.

## Pre-flight Check

Before building, verify:

1. **Transport**: Read [transport.md](./references/transport.md), unless read in this session. If CLI or MCP was already used successfully earlier in this workflow, continue using that transport. Otherwise select whichever transport is available and healthy before calling Baseloop tools.
2. **Connected platforms**: Call `get_connected_platforms` to verify needed integrations are connected.
   A missing connection blocks only an action whose `list_actions` `connectionMode` is `required`; `optional` runs on Baseloop credits without one.
3. **Runtime action metadata**: Read [platform-discovery.md](./references/platform-discovery.md), unless read in this session, then call `list_actions` and inspect `provider`, `creationMethod`, `connectionMode`, `connectionStatus`, `creditCostHint`, `isBeta`, `deprecationNotice`, and `hasDetailedGuide` for the actions in the plan.
4. **Existing tables**: Call `list_tables` to check if any tables from the plan already exist. If so, recommend reusing them and ask before creating new ones: a table that already ran holds paid results.
5. **Workspace**: Identify the target workspace. If none exists, create one with `create_workspace`, only after the confirmation below.

Before the first mutation, state the authenticated user/org when available, the selected workspace name and ID (a new one: its name, and that it will be created), and the first planned mutation. Require confirmation if the workspace was inferred, still has to be created, or more than one plausible target exists. Before the first change, collect every item the plan lists under "I need from you" that the first table needs (a link, a file, a list name): ask in the same message as the confirmation.

## Build Protocol

For each table in the plan, follow this sequence.

Do not configure actions from plugin examples alone: follow "Build Rule" in `platform-discovery.md`. Avoid disconnected, legacy, or deprecated actions unless the user explicitly accepts the setup or migration tradeoff. Prefer stable actions and use `creditCostHint` as context for the cost/value tradeoff, not as the deciding factor.

Preserve the plan's value tier. If the plan includes Core, Recommended, and High confidence options, build the selected tier; when no tier is selected, build **Recommended**. Avoid substituting a lower-cost action, removing a fallback, skipping QA, or collapsing enrichment steps when that would materially reduce coverage, confidence, CRM integrity, deduplication, contact quality, deliverability, or downstream conversion. If a lower-cost implementation is possible but weaker, call out the quality tradeoff before changing the plan.

### Step 1: Create the table

Before creating the first table, read "A table's source is fixed at creation" in `area-sources.md`. For a source table, also "Source imports: size the import's own config first" in `scaling-ladder.md`.

- **Source tables:** `create_table` with `sourceField` configuration (action type + actionKey + input). Always include an `emoji` (emoji-mart shortcode, e.g. `":rocket:"`). Then, before anything else, switch the source column's auto-run off ("Running a source" in `area-sources.md`).
- **Send to Table destinations:** `create_table` with NO fields and an `emoji`. Send to Table auto-creates them. Pre-creating fields here causes duplicate/mismatched fields.
- **Other tables:** `create_table` with a name, workspace, and `emoji`.

### Step 2: Trigger source import (if source table)

Follow "Running a source" in `area-sources.md`.
A source import is the 1 `run_field` call with no `runAction`.

### Step 3: Add all fields (configuration only: DO NOT RUN)

Before the first columns, read [rules-build.md](./references/rules-build.md) and "Run conditions", "Template resolution" and "What starts on its own" in `area-tables.md`. Read [rules-delivery.md](./references/rules-delivery.md) before the Result and helper columns.

**Do NOT run any field until all pre-Rung-1 fields for this table are created.** By "Build one step, run it, look, then the next" in `rules-build.md`: columns whose inputs are known are created first; the 1-row run then goes column by column; a column that reads a result is created after that result was seen.

**Nested-data wiring is the exception: inline `{{field_name.path}}` references and extraction fields come AFTER observing action output at Rung 1**, then resume downstream configuration using the observed paths or the extracted fields. See [extraction-fields.md](./references/extraction-fields.md) for the full rule.

**Outreach columns are built, never run.** Read [outreach.md](./references/outreach.md) before creating one. A Send to sequence column (`linkedin_outreach`) is created with `autoRunEnabled: false` and configured, and its Preview (`preview_outreach_sequence`) is shown to the user: never run it at any rung, never switch on its auto-run, never give it a schedule. A person switches the sequence on and starts the column in the app. An add-to-campaign column for an outside tool is an external write: created with `autoRunEnabled: false`, left out of Rung 1 and Rung 2, and run only after the user approved real sample rows ([scaling-ladder.md](./references/scaling-ladder.md), "External writes wait for approval").

For each field:

1. **Read the action guide**: `get_action_schema` for the `aiDescription`. Pass the current `tableId` (and `viewId` when working in a specific view) so Baseloop can return auto-mapped defaults for field selectors. Read the guide fully before configuring.
2. **Resolve field names**: `get_table_schema` for current field names (never guess).
3. **Resolve dynamic options**: `resolve_action_options` for HubSpot/Salesforce properties, campaign IDs, list IDs, Send to Table array paths, and any other dropdowns. Pass `tableId`/`viewId` when options depend on table fields.
4. **Create the field**: `create_field` with full configuration including `autoRunCondition` when the field supports it. For runnable action/AI fields, set `autoRunEnabled: false` for now and test with explicit runs first. Do not describe formulas or data-extraction fields as disabled by `autoRunEnabled`: they are not runnable through `run_field` and evaluate from referenced cell values instead.

For 3 or more fields, send them in one `create_fields` call (up to 50 specs, created in order, each validated alone) and retry only the specs that failed. For near-identical action fields, configure one, `clone_field` it, and `update_field` what differs on the copy.

For credit-consuming fields, keep the field when it supports the selected plan tier's expected outcome. Add the narrowest practical `autoRunCondition` so work runs on rows where the step can improve the result, but do not gate it so aggressively that it undermines the promised workflow quality.

For Send to Table fields, follow the 8 steps of "Send to Table" in `area-tables.md`.
Run the send on 1 row first. Before the full run, get the approval of step 7 for the dedupe (it names the table, the column and how many rows would go), then `set_auto_dedupe` on the entity key.

Report the full field chain to the user before proceeding to testing.

At Rung 1, run the chain on one row with sequential `run_field` calls (`runAction: "first_one"`) and inspect each field with `get_row_details` before the next; `run_fields` is for later runs. A CRM write or an add-to-campaign column is never part of that 1-row run ("External writes wait for approval").

### Step 4 & 5: Scaling Ladder

Run the chain through the **Scaling Ladder**: Rung 1 (`first_one`) → Rung 2 (`first_ten`) → Rung 3 (full scale, user approval required). Full procedure, verification checklist, and batch-processing pattern for >100-row tables in [scaling-ladder.md](./references/scaling-ladder.md).

If a field fails during Rung 1, follow [inline-diagnosis.md](./references/inline-diagnosis.md): up to 2 fix attempts, then escalate to `/baseloop-gtm:baseloop-gtm-diagnose`.

**Critical rules** (enforced in scaling-ladder.md):
- Every `run_field` must pass `runAction` explicitly.
- Never skip rungs.
- Never re-run upstream fields that already have correct data (AI fields are non-deterministic).
- After a config change on a field that already ran on a batch, re-run only the test row: `custom_range` with its row id and `skipCellsWithData: false` (`first_one` only when the test row is the first row). Re-run completed rows only when the user asks, after stating how many rows will be charged again.
- Rung 3 requires explicit user approval with cost estimate, asked with the fixed 4-part message in scaling-ladder.md ("Rung 3", step 4).

## Progress Tracking

After each step, provide a brief status: what was just built and verified, what comes next, any issues and how they were resolved.

## Completion

When the full workflow is built and verified:

Before finishing, build what the plan promised; never leave it as a handoff note:
- **A ranked list:** `set_view_sorting` on the view the user will open.
- **A recurring refresh:** when the plan promised one, build the schedule by "Schedules" in `area-tables.md`: state the rows and credits per fire and get approval first.

Read `rules-delivery.md` again, then report:

1. **Summarize the architecture**: list all tables and their field chains.
2. **Show verification results**: sample output from each step.
3. **Note the cost and outcome**: approximate credits used in testing, projected cost per row at scale, and the quality, coverage, or confidence gained by the higher-confidence steps that ran.
4. **Name what was not built:** every plan item not built, one per line, with the reason.
5. **Handoff options:**
   - **Scale up (Rung 3):** run on full dataset: state row count and estimated credit cost in the fixed 4-part approval message (scaling-ladder.md, "Rung 3", step 4), wait for user approval.
   - **Diagnose:** if any fields still have issues, run `/baseloop-gtm:baseloop-gtm-diagnose`.
   - **Schedule:** when the plan promised none, offer a recurring import or a scheduled action field. On a yes, build it as above.
   - **Freshness view:** for each scheduled or webhook source, suggest a view sorted on `Created At` descending, so a source that stops shows.
   - **Adjust:** modify the plan and rebuild specific steps.

## Files

All in `references/`.

| File | Read when |
|---|---|
| `transport.md`, `platform-discovery.md` | pre-flight |
| [pitfalls.md](./references/pitfalls.md) (index), [pitfalls-rules.md](./references/pitfalls-rules.md) | the index before Step 3; `pitfalls-rules.md` when a title in it matches the step |
| [workflow-patterns.md](./references/workflow-patterns.md) (index), [patterns-qualification.md](./references/patterns-qualification.md), [patterns-inbound.md](./references/patterns-inbound.md), [patterns-more.md](./references/patterns-more.md) | when the plan names a pattern |
| `rules-build.md` | before Step 3 |
| `rules-delivery.md` | Step 3 and Completion |
| `scaling-ladder.md` | before the first run |
| `extraction-fields.md` | Step 3, nested data |
| `outreach.md` | Step 3, outreach columns |
| [messages.md](./references/messages.md) | before writing or changing sequence or email texts |
| [cost-estimation.md](./references/cost-estimation.md) | before the full-run approval message |
| `inline-diagnosis.md`, [error-patterns.md](./references/error-patterns.md) | a field fails at Rung 1; of `error-patterns.md` the matching section |
| `solutions-schema.md` | Phase 0 |

Read [cost-reporting.md](./references/cost-reporting.md) when deciding whether to show an estimate or ask for approval of the cost. It supplies this plugin's reporting policy alongside the shared estimation method.
