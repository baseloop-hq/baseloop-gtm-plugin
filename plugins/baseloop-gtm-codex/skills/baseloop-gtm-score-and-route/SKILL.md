---
name: baseloop-gtm-score-and-route
description: "\"Score my leads\", \"tier these accounts\", \"route existing leads to the right rep\", \"who should own these leads\". Scores existing leads or accounts in a Baseloop table or the CRM against the ICP with points and a reason, tiers them and sends each to the right owner."
argument-hint: "[what to score and where it goes, e.g. 'score my leads against our ICP and send them to the right rep']"
---

# Score and route

<!-- INTERACTION-METHOD-START -->

Questions to the user follow the Interaction Method at the top of the `baseloop-gtm` start skill. In short: ask through the blocking question tool (`AskUserQuestion` in Claude Code; load its schema with `ToolSearch` first when it is not loaded), every question that can be answered now in 1 call, 4 at most, the recommended option first. Never skip a question in silence. A question about a recommendation is not a no: answer it, recommend it once more, and change the plan only on a clear no.

<!-- INTERACTION-METHOD-END -->

First, load the `baseloop-gtm` start skill (in Claude Code: the Skill tool) unless it is loaded in this session. Do not go on without it: it holds what Baseloop is, the transport choice, the cheapest-first order, the cost rule and the rules that apply to every build.

This is the standard skill for the Score and route use case. Leads or accounts that already exist, scored against the ICP with points a person can read and a reason on every row, put in a tier that decides something, and routed once to the right owner.

## What it never does

- Return a score nobody can explain: no single AI number
- Score a lead low because its data is missing: it is marked Not enough data
- Take a lead away from the rep who already works it
- Write an owner to a live CRM before the user approved sample rows

## What it needs from the user

- What makes a lead a good one, and what rules one out
- Who gets which lead: the account's owner, a territory, reps in turn, or one default
- Where a routed lead lands: the CRM, Slack, a view, or a sequence
- How many tiers, and what happens to each (the default: 3 tiers)
- Whether it runs again (the default: once, always said in the plan)
- Optional: a list of companies to leave out

The first is asked in plain chat, before the others, and only the part the request left open. Then 3 choices at most are asked, in this order. The rest ships as a default the plan names. Never asked, always said in the plan: leads with an owner, customers and open deals stay with their owner.

## What it reads

- The rows and the facts each criterion needs
- The connected CRM: owners, customers, open deals
- The blocklist table

## What it writes

- A column per criterion, the points, the score, the reason and the tier
- A small routing table the user can edit
- Only where the user agrees to fill gaps: the missing facts a criterion reads, from a paid enrichment or one research call
- Only where the user asked for the CRM or chose it, and on approval of real sample rows: the score, the tier and the reason in the CRM, the owner where the record has none, and a task on the owner
- A Slack alert to the owner, only when asked for or chosen
- On request: a Send to sequence column, created and configured, or the add to the team's email campaign. A person switches the LinkedIn sequence on and starts the column

Nothing is written to a CRM and nobody is contacted before the user has approved real sample rows.

## What the result looks like

The rows below are invented, to show the shape of the result. They are not search results.

| Lead | Size | Uses our CRM | Has a sales team | Score | Tier | Reason | Owner |
|---|---|---|---|---|---|---|---|
| Example Lead A | Fits, 30 points | Yes, 40 points | Yes, 30 points | 100 | 1 | All 3 criteria met | Example Rep 1 |
| Example Lead B | Fits, 30 points | Unknown | No | 30 | 3 | Only size fits | Left alone |
| Example Lead C | Unknown | Unknown | Unknown | none | none | Not enough data | None |

## How to run it

Before taking the request, read [use-case-score-and-route-questions.md](./references/use-case-score-and-route-questions.md) for this plugin's question topics and plan lines. Those interaction instructions stay here; the core supplies workflow knowledge.

1. Read the core, [use-case-score-and-route.md](./references/use-case-score-and-route.md), before you plan or build. It holds the topics, the 3 recipes, the depths, the tables and the gates of this use case, and where this use case stops.
2. Load the `baseloop-gtm-plan` skill now, unless it is loaded: never show a plan without it, because it reads each step's guide and cost from the product. Follow its phases. That skill holds the method: survey the workspace, ask the questions, show the short plan, hand over to the build. The topics come from the core. The core holds the 3 recipes too: no other file of this skill is read after the answers.
3. Present the plan and wait for the user.
4. Build it with the `baseloop-gtm-build` skill: 1 row, 10 rows, and the full run only on approval.

| File | Read when |
|---|---|
| [use-case-score-and-route.md](./references/use-case-score-and-route.md) | first, always: the core and its 3 recipes in 1 file |
