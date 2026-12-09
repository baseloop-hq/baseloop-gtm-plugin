---
name: baseloop-gtm-person-and-company-enrichment
description: "\"Complete this list\", \"enrich this CSV\", \"find emails for these people\", \"get mobile numbers\", \"enrich these companies\", \"find people at these companies\", \"work the CRM leads sales never touched\". Completes a list you have, in Baseloop: verified work email, mobile, company facts."
argument-hint: "[the list to complete, e.g. 'this CSV of 200 contacts', 'these 30 companies']"
---

# Person and company enrichment

<!-- INTERACTION-METHOD-START -->

Questions to the user follow the Interaction Method at the top of the `baseloop-gtm` start skill. In short: ask through the blocking question tool (`AskUserQuestion` in Claude Code; load its schema with `ToolSearch` first when it is not loaded), every question that can be answered now in 1 call, 4 at most, the recommended option first. Never skip a question in silence. A question about a recommendation is not a no: answer it, recommend it once more, and change the plan only on a clear no.

<!-- INTERACTION-METHOD-END -->

First, load the `baseloop-gtm` start skill (in Claude Code: the Skill tool) unless it is loaded in this session. Do not go on without it: it holds what Baseloop is, the transport choice, the cheapest-first order, the cost rule and the rules that apply to every build.

This is the standard skill for the Person and company enrichment use case. People or companies somebody already has in hand, completed so a rep can work them today: identity, employer, a verified work email, a mobile when asked, and the company's own record.

## What it never does

- Start a LinkedIn send. A person switches the sequence on and starts the column
- Find more people at a company unless the user asks for it
- Overwrite a value the user supplied
- Invent an email, or count a risky address as found
- Look up a mobile unless the user asked for one
- Write to a CRM unless the user asked for it

## What it needs from the user

- The list: a file, a table, a Sales Navigator search URL, a few names, or a slice of CRM contacts
- What the list is for: emailing needs a verified email, calling needs a mobile, a CRM import needs the record complete
- For people at a company list: the roles and how many per company. For CRM contacts: the cutoff, and which companies to leave alone. For people saved from the browser: the claim rule, and the companies nobody may contact
- What else would help (title, location, industry, size), and whether to qualify the list against the team's own criteria
- Where the result goes: the CRM, an outreach step, or a file
- How many to work on, and once or on a schedule. For CRM contacts: whether to first check who still works at the company
- What the company sells and who buys: not asked up front, only before a company research step is built

## What it reads

- The rows as they are, by their values, never by their headers
- The connected CRM: an email or a record it already holds. For CRM contacts also the account, its deals and owner, and the notes and emails on each contact themselves, not only their counts

## What it writes

- The tables: the people table and one companies table the workspace shares, or an accounts table with the people the find step adds. Each value with its source, and one Result word per row
- Dedupe on the companies table's domain: a second row for the same company is deleted, the oldest kept
- Only when the user asked for the CRM, and on approval of real sample rows, in the CRM: contacts and companies created or updated, a mobile, a changed title or profile URL. For CRM contacts a task on the owner and a note. For a browser save the owner, the tags and a note
- When the result goes to outreach: a Send to sequence column, created and configured, or the add to the team's email campaign

Nothing is written to a CRM and nobody is contacted before the user has approved real sample rows.

## What the result looks like

The rows below are invented, to show the shape of the result. They are not search results.

| Name | Company | Work email | Mobile | Result |
|---|---|---|---|---|
| Example Buyer A | Example North Software | buyer.a@north.example (already in the CRM) | Not asked for | Done |
| Example Buyer B | Example Harbor Software | Found, deliverable | Not asked for | Done |
| Example Buyer C | Example Ridge Software | Found, risky: kept apart | Not asked for | Risky email |

## How to run it

Before taking the request, read [use-case-prospecting-questions.md](./references/use-case-prospecting-questions.md) for this plugin's question topics and plan lines. Those interaction instructions stay here; the core supplies workflow knowledge.

1. Read the core, [use-case-prospecting.md](./references/use-case-prospecting.md), before you plan or build. It holds the topics, the gates, where this use case stops, and the table that says which chain and which recipe a request needs.
2. Load the `baseloop-gtm-plan` skill now, unless it is loaded: never show a plan without it, because it reads each step's guide and cost from the product. Follow its phases. That skill holds the method: survey the workspace, ask the questions, show the short plan, hand over to the build. The topics come from the core. After the answers, read the files the table below names for this request, and no other file of this skill.
3. Present the plan and wait for the user.
4. Build it with the `baseloop-gtm-build` skill: 1 row, 10 rows, and the full run only on approval.

| File | Read when |
|---|---|
| [use-case-prospecting.md](./references/use-case-prospecting.md) (the core) | first, always |
| [chain-people.md](./references/chain-people.md) (chain A) | after the answers: a list of people comes in. Also when people are asked for at a company list, and for CRM contacts: their email step, the mobile and the extra facts are chain A's |
| [prospecting-chain-companies.md](./references/prospecting-chain-companies.md) (chain B) | after the answers: a list of companies comes in |
| [prospecting-chain-crm.md](./references/prospecting-chain-crm.md) (chain C) | after the answers: the contacts come from the CRM |
| [prospecting-recipes.md](./references/prospecting-recipes.md) | after the answers: its contents list, then only the section of the 1 recipe that fits the request |
