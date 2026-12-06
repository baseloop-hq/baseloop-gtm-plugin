---
name: baseloop-gtm-plan
description: "\"Plan a Baseloop workflow that\", \"how would I build\", or a goal the campaign, list, signup and scoring skills do not cover alone: ABM, signals, a whole market, research or classify each row, CRM enrichment, cleanup, audit or sync. Designs tables, steps and cost. Creates nothing."
argument-hint: "[workflow goal, e.g. 'Import HubSpot companies, qualify B2B, find founders, sync contacts back']"
---

# Design a GTM Workflow

<!-- INTERACTION-METHOD-START -->

Questions to the user follow the Interaction Method at the top of the `baseloop-gtm` start skill. In short: ask through the blocking question tool (`AskUserQuestion` in Claude Code; load its schema with `ToolSearch` first when it is not loaded), every question that can be answered now in 1 call, 4 at most, the recommended option first. Never skip a question in silence. A question about a recommendation is not a no: answer it, recommend it once more, and change the plan only on a clear no.

<!-- INTERACTION-METHOD-END -->

First, load the `baseloop-gtm` start skill (in Claude Code: the Skill tool) unless it is loaded in this session. Do not go on without it: it holds what Baseloop is, the transport choice, the cheapest-first order, the cost rule and the rules that apply to every build.

A goal with a standard recipe needs that recipe and `rules-plan.md`. A goal with none also needs the know-how file of each step you cannot plan without. Files named here are in `references/`; the table at the end says when.

When presenting row data back to the user in this plugin, redact PII (first initial + domain for emails, mask phone numbers, truncate names).

## What this skill never does

**Do NOT create any tables or fields.** This skill is plan-only.

Never show a plan before the user has answered the open questions of Phase 2. A plan shown without questions decides for the user. The 2 exceptions are in `question-round.md`, Q10.

Never load another skill to plan, except the start skill and a use-case skill as Phase 2 says.

Never show a plan without its cost in credits, read from the product. Never plan a CRM write without a lookup before the create and sample rows the user approves before the first write.

## Goal

<workflow_goal>$ARGUMENTS</workflow_goal>

If the goal above is empty, ask: "What workflow do you want to build? Describe the data flow you want to achieve."

Do not proceed until you have a clear goal.

## Phase 0: Load Applicable Learnings

If `docs/solutions/` exists in the working directory, read `solutions-schema.md` ("Loading learnings") and follow its row for the plan. Otherwise skip silently.

## Phase 1: Survey the Environment

Read `question-round.md` and `rules-plan.md` before the first question of any kind, the organization question included.

**Say one line first.** Before the first read or tool call, tell the user in one line what you understood and what you check now ("Plan for a LinkedIn campaign to heads of sales at Belgian SaaS companies. I check your workspace, your connections and the prices first."). The survey takes a while; the user must not look at a silent screen.

Before designing anything, read [transport.md](./references/transport.md) and [platform-discovery.md](./references/platform-discovery.md), unless read in this session. If CLI or MCP was already used successfully earlier in this workflow, continue using that transport. Otherwise select whichever transport is available and healthy, then gather context by calling these Baseloop tools through that transport:

1. **`list_tables`**: See what tables already exist. The user may have existing data to build on.
2. **`get_connected_platforms`**: See which integrations are connected (HubSpot, Salesforce, Slack, LinkedIn, etc.).
3. **`list_actions`**: Load the current backend action list and inspect `provider`, `creationMethod`, `connectionMode`, `connectionStatus`, `creditCostHint`, `isBeta`, `deprecationNotice`, and `hasDetailedGuide` (a compact list leaves `isBeta` and `deprecationNotice` to `get_action_schema`: see "When the `list_actions` Catalog Is Large" in `platform-discovery.md`).

If relevant tables already exist, also call `get_table_schema` on each to understand current fields, data types, and what's already been built.

**Reuse before new.** Before designing, sort what the workspace already holds for this goal, most reuse first, and show the user the best option before any new design. Reuse is a proposal, not a decision: never plan to change, re-run or remove an existing column without the user's yes, because a column that already ran holds paid results.

If the user mentions specific actions or integrations, call `get_action_schema` to read the live schema and `aiDescription` for those actions now: you'll need this context for the design. Use `resolve_action_options` for any dropdowns or dynamic fields that affect the plan, and use `get_table_schema` before naming field references.

## Phase 2: Design the Architecture

**Start from the recipe.** For the 4 standard use cases the recipe lives in the use-case skill: `baseloop-gtm-outbound-outreach`, `baseloop-gtm-person-and-company-enrichment`, `baseloop-gtm-inbound-enrichment` and `baseloop-gtm-score-and-route`. When the goal is 1 of the 4, load its skill if it is not loaded and follow its SKILL.md: the core first, then, after the answers, the files it names for this request. Then carry on with this skill's phases, using the core for the questions and those files for the depths, the tables and the gates. Run Phase 1 first if the survey has not run yet.

**When to read `use-cases.md`.** Only when the goal fits none of the 4, fits more than 1, or the user states a goal with no named job ("more meetings", "what can you set up?"): then offer the jobs it lists for that goal, as its section "A goal with no named job" says, and go on with the one the user picks.

**For every plan,** carry every specific the build needs into the full plan: tables, columns, action keys, gates, dedupe keys and run order. A title a recipe cites from the build rules, the delivery rules or a know-how file is for the build; the plan opens that 1 block only when it cannot write the step without it.

**A goal with no standard recipe.** After the survey and before any question, also read `rules-build.md`, `rules-delivery.md`, `plan-design.md` and the know-how file of each step you cannot plan without. Where `use-cases.md` names a recipe or a chain of a use-case skill for a part of the goal, load that skill and follow its SKILL.md: the core first, then the file of that recipe or chain.

**Ask the questions before you show a plan.** Once the survey is done, ask what is still open in 1 round with the blocking question tool (the Interaction Method above), by `question-round.md`. Ask each topic as the core writes it. There is no second round: every topic below the cut ships as its default. Show the short plan only after the user has answered.

**After the answers,** read the files the use-case skill names, then this skill's own.

**A plan that contacts people.** Read `outreach.md`. A plan with an add to a LinkedIn sequence or a sequencer campaign, recipe or not, also reads the block "Do-not-contact, and the gates in front of every add" in `area-outreach.md` (the outreach know-how). LinkedIn goes through a LinkedIn sequence in Baseloop (a Send to sequence column, `linkedin_outreach`) unless the user says they run LinkedIn in another tool and want to keep it. Email goes through the connected email sequencer. The plan says that the agent builds and configures, and that a person starts every send.

## Phase 3: Present the Plan

Work out the full plan first: every section of `plan-full-format.md`, because the build works from it. Read `cost-estimation.md` before the cost line. Then show the user the short plan. Show the full plan only when the user asks for it ("details", "show me everything", or a question about one part, which gets that part).

**Where the plan goes.** Show the plan in the conversation itself. Put it on a page, in a file or in a document only when the user asks for that.

**In whose words.** Write the plan for the person who will use the workflow. Name each step by what it does, in the words Baseloop shows on screen: the action's `displayName` from `get_action_schema` ("Waterfall email enrichment"), or a plain description ("import the companies from the Sales Navigator search", "find the heads of sales at each company", "look the company up in HubSpot"). Action keys, tool names and parameter names (`li_import_sales_nav_companies`, `custom_ai_agent`, `autoRunCondition`) stay out of the plan the user reads, unless the user asks for the technical version. Nothing is lost: the build reads the action keys again from `list_actions` before it creates anything.

### The short plan (what the user reads first)

People do not read a long plan. Keep it short and plain. The length follows the request: there is no fixed word count. Always these parts, in this order:

1. **One line:** what gets built and for whom, and that nothing is built yet.
2. **The steps:** 5 at most, numbered, one short line each, in the order the data moves. One step per thing the user would recognise (import, check, find people, enrich, write to the CRM, sequence), not one per column.
3. **Cost:** one line with the credits estimated and their share of the credits available, from the cost rule.
4. **"I need from you":** only what blocks the build, 3 items at most. Leave it out when nothing blocks.
5. **One closing line:** say "build" to start, or "details" for the full plan.

Rules for the short plan:

- A step that sends, writes outside Baseloop or contacts a person says so in its own line, with who starts it ("You switch it on. I never send.").
- A default you chose that changes the result or the cost (how many rows, how many people per company, which channel) sits in its step as a number, not in a list of its own.
- A recipe gives a plan line for every answer and every default. The short plan carries a line only when the user chose it in the round, when it changes the cost, or when it could make the user say no. Every other default's line belongs to the full plan. A line this rule keeps is never cut to reach a word count. A recipe's plan line may be shortened to its first sentence, and a step, the cost and "I need from you" are never cut.
- A default that rule keeps, when it fits no step, gets one line under the cost, in the user's words: what happens for them, then how to change it. Never write it as a label or in build words ("Default I chose", "paid steps", "gates on", "run condition"). A list that is run once has no end date: do not invent one. An end date belongs only to a workflow that keeps taking in new rows by itself, and there the line says when new people stop entering ("No new people enter the campaign after {date}. Tell me if you want another date.").
- The testing ladder, risks, offers for later, the diagram and the field chains are details, not short-plan material. One exception: something that could make the user say no (a required connection is missing, a part of the ask cannot be delivered) gets one line under the steps.
- No headers, no tables, no label in bold on every line.

Example:

```
Plan: find heads of sales at Belgian SaaS companies and line them up for a LinkedIn sequence. Nothing is built yet.

1. 136 software companies in Belgium match. I import all 136, the first 25 as a test.
2. Skip your customers and open deals. HubSpot is only read.
3. Check each company is really SaaS.
4. Find up to 2 heads of sales per company.
5. Put them in a LinkedIn sequence. You switch it on. I never send.

A few of the 136: Example North, Example Harbor, Example Ridge.

Cost: about 850 credits, under 2% of your 50,000.

I need from you:
1. 1 LinkedIn account switched on under Outreach > Senders.

Say "build", or "details" for the full plan.
```

### The full plan (the details, and what the build works from)

Use this format when the user asks for details and when the plan is handed to the build.

It is in `plan-full-format.md`: read it before writing any plan.

## Phase 4: Confirm and Handoff

The short plan's closing line is the question: "build" to start, "details" for the full plan, or what to adjust. Do not add a second question after it.

- **Build:** hand the full plan, not the short one, to `/baseloop-gtm:baseloop-gtm-build` as its argument, so the build has every table, column, condition, the cost estimate, the testing strategy and the run intent. The build creates tables and fields one at a time and verifies each step before proceeding.
- **Details:** show the full plan in the format above, then ask the same closing question.
- **Adjust:** change the plan and show the short plan again.

## Files

| File | Read when |
|---|---|
| `transport.md`, `platform-discovery.md` | Phase 1, unless read in this session |
| [question-round.md](./references/question-round.md), [the plan rules](./references/rules-plan.md) | before the first question of any kind, the organization question included |
| [outreach.md](./references/outreach.md) | after the answers, when the plan contacts people |
| [plan-full-format.md](./references/plan-full-format.md) | before any plan is written, and again for "details" and the handover |
| [cost-estimation.md](./references/cost-estimation.md) | before the cost line |
| [solutions-schema.md](./references/solutions-schema.md) | when `docs/solutions/` exists |
| [use-cases.md](./references/use-cases.md) | the goal fits none of the 4 or several, names no job, or the user asks what Baseloop can do |
| [patterns-outreach.md](./references/patterns-outreach.md) | a plan with reply processing |
| [plan-design.md](./references/plan-design.md) | no standard recipe: after the survey, before any question |
| [the build rules](./references/rules-build.md), [the delivery rules](./references/rules-delivery.md), [the sources know-how](./references/area-sources.md), [the enrichment know-how](./references/area-enrichment.md), [the outreach know-how](./references/area-outreach.md), [the CRM know-how](./references/area-crm.md), [the AI research know-how](./references/area-ai-research.md), [the tables know-how](./references/area-tables.md) | no standard recipe: after the survey, before any question, both rules files and the know-how file of each step you cannot plan without. A standard recipe: 1 cited block. The outreach know-how: also every plan with an add (Phase 2) |
| Patterns files: [index](./references/workflow-patterns.md), [sources](./references/patterns-sources.md), [enrichment](./references/patterns-enrichment.md), [CRM](./references/patterns-crm.md), [AI research](./references/patterns-ai-research.md), [tables](./references/patterns-tables.md), [qualification](./references/patterns-qualification.md), [inbound](./references/patterns-inbound.md), [more](./references/patterns-more.md) | when `use-cases.md` or `plan-design.md` names it |

Read [cost-reporting.md](./references/cost-reporting.md) when deciding whether to show an estimate or ask for approval of the cost. It supplies this plugin's reporting policy alongside the shared estimation method.
