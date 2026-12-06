---
name: baseloop-gtm-inbound-enrichment
description: "\"Signups come in with just an email\", \"enrich new signups\", \"new leads sit with no owner\", \"filter students out of demo requests\", \"which signups are worth a call\". Identifies each arriving lead in Baseloop from its email, enriches it, judges fit with a reason and sets an owner."
argument-hint: "[where leads arrive, e.g. 'signups from our form', 'new HubSpot contacts']"
---

# Inbound enrichment

<!-- INTERACTION-METHOD-START -->

Questions to the user follow the Interaction Method at the top of the `baseloop-gtm` start skill. In short: ask through the blocking question tool (`AskUserQuestion` in Claude Code; load its schema with `ToolSearch` first when it is not loaded), every question that can be answered now in 1 call, 4 at most, the recommended option first. Never skip a question in silence. A question about a recommendation is not a no: answer it, recommend it once more, and change the plan only on a clear no.

<!-- INTERACTION-METHOD-END -->

First, load the `baseloop-gtm` start skill (in Claude Code: the Skill tool) unless it is loaded in this session. Do not go on without it: it holds what Baseloop is, the transport choice, the cheapest-first order, the cost rule and the rules that apply to every build.

This is the standard skill for the Inbound enrichment use case. A lead that arrived on its own, from a form, a product signup, a demo request or a referral: identified from what arrived, often only an email, enriched, qualified with a reason, and written to the CRM with an owner, who is told by a task or a Slack message.

## What it never does

- Enrich a personal mailbox at full price: it stops at the first free gate unless the user says otherwise
- Judge a lead with no facts: the judge runs only once a fact came back, and says Unclear rather than guess
- Set an owner on a live CRM before the user approved sample rows
- Put a personal address in the CRM's primary email

## What it needs from the user

- Up to 4 choices in 1 round, in the order of the core's topics, when the request leaves them open: how far to take each lead (enrich only, qualify, route to an owner, mobile numbers); who gets the lead, only when leads are routed; what happens to a personal email address; how often to look for new leads, only for a CRM import that can run hourly; where the owner hears about a lead, only when routed and Slack is connected; whether to find the buyer at the company, only when leads are qualified
- Before the round, in 1 plain message, only what is still open: what a good lead is and what rules one out (only when leads are qualified), where leads arrive, whether they already land in the CRM, and 1 real example of what arrives. Where leads arrive is never asked in the round
- What only the user can give, in the plan: the CRM list that holds the new leads, the name of the person who gets new leads and, as an offer, a list of companies to leave alone. The 2 lists (a good lead, not a good lead) stand in the plan, and "build" confirms them
- Never asked: customers and open deals are always left alone. The rest ships as a default the plan names

## What it reads

- One real arriving record per source
- The connected CRM: the record, the account's owner, open deals and lifecycle, and the notes and tasks already on the contact, so nothing is logged twice
- The blocklist table the team fills
- It sends the email to the lookup that identifies the person (Find person profile), and to the team's keyless email checker where one exists

## What it writes

- 3 tables: intake, accounts and contacts. Also a committee table when the user asks for the buyer, a crosswalk table for partner referrals, and an output table when the destination is not a CRM
- Dedupe on the accounts table's domain: later rows for the same company are deleted, the first is kept
- A fit word (ICP, Not ICP, Unclear) with its reason on every judged row
- On approval of real sample rows, in the CRM: the company created or updated, the contact written with the fit and the reason and added to the team's static list, the owner set, a note for an ICP lead, and a task on the owner unless the user asked for or chose a Slack message alone. Setting the owner can replace one already on the record: the plan says so
- An alert to the owner in Slack, only when asked for or chosen: a message to a colleague, not outreach
- Where the destination is not a CRM: one HTTP post per row

Nothing is written to a CRM and nobody is contacted before the user has approved real sample rows.

## What the result looks like

The rows below are invented, to show the shape of the result. They are not search results.

| Email | Person | Company | Result | Reason | Task for |
|---|---|---|---|---|---|
| a@north.example | Example Signup A, Head of Ops | Example North Software, 120 people | Routed | ICP: size and role fit | Example Rep 1 |
| b@freemail.example | Unknown | Unknown | Personal email | Stopped at the first free gate | None |
| c@harbor.example | Example Signup C, Student | Example Harbor University | Not ICP | Students are on the not-a-fit list | None |

## How to run it

Before taking the request, read [use-case-inbound-enrichment-questions.md](./references/use-case-inbound-enrichment-questions.md) for this plugin's question topics and plan lines. Those interaction instructions stay here; the core supplies workflow knowledge.

1. Read the core, [use-case-inbound-enrichment.md](./references/use-case-inbound-enrichment.md), before you plan or build. It holds the topics, the recipes, the depths, the tables and the gates of this use case, and where this use case stops. A pointer that only tells this use case apart from a neighbouring one is not a reason to open that skill.
2. Load the `baseloop-gtm-plan` skill now, unless it is loaded: never show a plan without it, because it reads each step's guide and cost from the product. Follow its phases with the core. That skill holds the method: survey the workspace, ask the questions, show the short plan, hand over to the build. The topics come from the core. After the answers, read the files the table below names.
3. Present the plan and wait for the user.
4. Build it with the `baseloop-gtm-build` skill: 1 row, 10 rows, and the full run only on approval.

| File | What it holds | Read when |
|---|---|---|
| [use-case-inbound-enrichment.md](./references/use-case-inbound-enrichment.md) | The core, the 3 recipes and the depths, in 1 file | First, always |
| [chain-people.md](./references/chain-people.md) | The steps that complete a person from a list of people | Only when the committee depth (depth 5) is planned |
