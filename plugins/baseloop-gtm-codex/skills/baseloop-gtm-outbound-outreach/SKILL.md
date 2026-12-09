---
name: baseloop-gtm-outbound-outreach
description: "\"Find people to reach out to\", \"build me a lead list\", \"find CFOs and reach them on LinkedIn\", \"email this list\", \"plan a campaign\", \"people who liked our post\". Builds the list in Baseloop, finds contact data and sets up the LinkedIn sequence or the add to the team's email tool."
argument-hint: "[who to reach and how, e.g. 'CROs at Series B SaaS in DACH, on LinkedIn']"
---

# Outbound outreach

<!-- INTERACTION-METHOD-START -->

Questions to the user follow the Interaction Method at the top of the `baseloop-gtm` start skill. In short: ask through the blocking question tool (`AskUserQuestion` in Claude Code; load its schema with `ToolSearch` first when it is not loaded), every question that can be answered now in 1 call, 4 at most, the recommended option first. Never skip a question in silence. A question about a recommendation is not a no: answer it, recommend it once more, and change the plan only on a clear no.

<!-- INTERACTION-METHOD-END -->

First, load the `baseloop-gtm` start skill (in Claude Code: the Skill tool) unless it is loaded in this session. Do not go on without it: it holds what Baseloop is, the transport choice, the cheapest-first order, the cost rule and the rules that apply to every build.

Before surveying the workspace or drafting any plan, load the `baseloop-gtm-plan` skill unless it is already loaded. This also applies to plan-only requests and when the user cannot answer questions. Follow its phases; this skill supplies the outbound recipe.

This is the standard skill for the Outbound use case. One campaign's slice of accounts and the people to contact there, then reached, and logged in the CRM when the user chooses it. The user picks how to reach them: LinkedIn, email, a call list with mobile numbers, or no outreach, just the list. LinkedIn goes through a LinkedIn sequence in Baseloop, sent from the team's own connected accounts. Email goes through the team's connected email sequencer.

## What it never does

- Start a LinkedIn send. A person switches the sequence on and starts the column
- Add people to an email campaign before the user approved real sample rows. The team's sequencer sends once that campaign is live
- Send email or make calls from Baseloop, or put email texts into the sequencer's campaign
- Add a person on a do-not-contact list, the same person twice to one campaign, or a person already in a LinkedIn sequence
- Write a Sales Navigator search URL by hand: the link is the user's own, or built with the search builder tool and shown to the user before any import
- Run a whole source at once: the first run takes 25 of it, whatever the source, and the rest waits for the user's yes
- Plan with a CRM account the user did not name or choose when more than 1 is connected

## What it needs from the user

- Up to 4 choices, in the order of the core's topics, when the request leaves them open (usually: where the companies come from, how many people per company, who to leave out, and how to reach them: LinkedIn, email, phone or just the list). With more than 1 CRM account connected and none named, which CRM to check is asked first and takes 1 of the 4. When all 4 are open, how many people per company then ships as its default, 2 per company: how to reach them is always asked when the request names no channel
- What comes before the 4, in 1 plain message, never 2 stops in a row: the organization, which job, what they sell and who buys it (only when the request names nobody to reach), the exact name of a list or table that was not found
- What only the user can give, 3 items at most in the plan: the source link or file (none for a search this skill builds), a LinkedIn account switched on or the sequencer campaign (or the wish for a new one), their offer in 1 sentence (not when they already said what they sell), then a list to leave out when the user said they have one. The rest is asked when the step that needs it is built, and the plan says so in that step: the names of competitors, a guide link, the hours the team calls and the tool it calls from, their own texts or a real example email if they want a line written per person
- The rest ships as a default the plan names, unless it moved up into the 4: who to leave out (customers and open deals), whether the CRM gets a log (the default: it is only read), whether the people know the team already, and an end date only for a list that keeps filling by itself. Who writes the messages is never asked: the plan states it. LinkedIn is Baseloop's own sequence unless the team keeps LinkedIn in another tool. LinkedIn and email together means both for everyone, unless the user asks for email only after no accept, or 1 channel per person. The email campaign's name is asked in the 4 or under "I need from you"
- 2 questions wait until just before the messages are written: what counts as a good reply (asked with the 4 only when the request names the channel and it is among the first 4 open topics), and the same message for everyone or 1 personal line per person. Neither is guessed, the plan never promises a personal line, and neither is asked for a call list or a list alone

## What it reads

- The connected CRM: account state, owners and open deals, existing contacts at the account, do-not-contact words, enrolment records
- The events table: bounces and unsubscribes, per channel
- The LinkedIn accounts switched on for outreach and the sequences that exist
- Tables already in Baseloop

## What it writes

- Up to 4 working tables: accounts (with 1 source, the source sits on it), people, events, and a request table only with several sources or a request that arrives per account. Beside them, small lookup tables for the campaign ids and the blocklist
- Dedupe on the people table's profile URL: a second row for the same person is deleted, the oldest kept
- Only when the user chose a CRM log, and on approval of real sample rows, in the CRM: new contacts, persona and seniority on existing ones, a found mobile number when phone is planned, and an enrolment record per person and campaign with its status kept current (a static list and a dated note where the CRM has no custom objects)
- With a CRM log, a task on the owner when an add fails; without one, the people table holds the key and the status, and a failed add shows in a view there
- On LinkedIn: a LinkedIn sequence and its texts when none fits, and a Send to sequence column, created and configured
- On email: the add to the sequencer's campaign, with the CRM ids where they exist (else the row's own key) and the merge fields. The email texts are written in the conversation, for the user to paste into that campaign
- On phone: mobile numbers and a call list the team or its dialler works from

Nothing is written to a CRM and nobody is contacted before the user has approved real sample rows.

## What the result looks like

The rows below are invented, to show the shape of the result. They are not search results.

| Name | Title | Company | Channel | Result |
|---|---|---|---|---|
| Example Lead A | Head of Sales | Example North GmbH | LinkedIn | Listed |
| Example Lead B | VP Sales | Example Harbor AG | Email | Enrolled |
| Example Lead C | Head of Sales | Example Ridge SE | LinkedIn | Account in play |

On LinkedIn the Result stays Listed: once a person has started the column, the Send to sequence cell reads Added, and the sequence shows who was added and who failed. Account in play is a customer or an open deal: it goes to its owner, never into the campaign.

## How to run it

Before taking the request, read [use-case-outbound-questions.md](./references/use-case-outbound-questions.md) for this plugin's question topics and plan lines. Those interaction instructions stay here; the core supplies workflow knowledge.

1. Read the core, [use-case-outbound.md](./references/use-case-outbound.md), before you plan or build. It holds the job, where Outbound stops, the topics to ask, the rules every campaign keeps and which files a request needs.
2. Follow the already-loaded plan skill. The topics come from the core. After the answers, read the files the table below names for this request, and no other file of this skill.
3. Present the plan and wait for the user.
4. Build it with the `baseloop-gtm-build` skill: 1 row, 10 rows, and the full run only on approval.

The files name each other in plain words. This table says which file each name is, and when it is read:

| File | Read when |
|---|---|
| [The core](./references/use-case-outbound.md) | first, always, before the plan skill's phases |
| [The recipe "from a description"](./references/outbound-recipe-from-description.md) | after the answers: the people are described and no list exists |
| [The recipe "from a post or signal"](./references/outbound-recipe-from-signal.md) | after the answers: the people did something (a post, an event, a signal) |
| [The recipe "from a list of people"](./references/outbound-recipe-from-people.md) | after the answers: the user has a list of people |
| [chain-people.md](./references/chain-people.md) | with the recipe "from a list of people" |
| [The block "the list"](./references/outbound-block-list.md) | after the answers, for every plan: the accounts and the people. A company list starts here with no recipe file |
| [The block "CRM logging"](./references/outbound-block-crm-log.md) | the user chose to log in the CRM |
| [The block "the sequence"](./references/outbound-block-sequence.md) | the channel includes LinkedIn or email |
| [The block "personal lines"](./references/outbound-block-personal-lines.md) | the user chose 1 personal line per person |
| [The block "mobile numbers"](./references/outbound-block-mobile.md) | the channel includes phone |
| [The block "offers"](./references/outbound-block-offers.md) | the user asks for 1 of its offers, or a block was built and the next offers are named |
| [messages.md](./references/messages.md) | drafting or reviewing the texts of a sequence or an email, not before |
