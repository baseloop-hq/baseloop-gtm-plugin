<!-- SYNC SOURCE: docs/reference-sources/use-case-outbound.md. Run `bun run references:sync` to refresh. Do not edit directly. -->

# Outbound outreach

This is the core of the Outbound use case: every Outbound request reads it first, before the plan skill's phases.

Use Outbound when the team decides who to engage and goes first: a campaign to a slice of the market, cold, or to people who did something, warm. Baseloop builds the list, the context and the message variables, logs to the CRM when chosen, and runs the LinkedIn leg itself, once a person has switched it on. Email goes to the team's connected email sequencer and calls to the dialler; those tools send. `outreach.md`, which the plan skill and the build skill hold, holds the channel rule. The shared rules are not repeated here: the plan rules (taking the request) apply to the plan; the build rules (building), the CRM know-how and the delivery rules (working a CRM, delivering) apply to the build.

## Contents

- Which files this request needs
- 1. The job
- 2. Where Outbound stops
- 3. Taking the request
- 4. What changes for Outbound: the key, the repeat, the silent bin
- 5. The order of steps, and the delivery
- 6. The tables: how many, and their cost
- 7. Offering the next depth

## Which files this request needs

After the answers, a request needs 1 recipe at most, and the blocks its answers name.

Pick the recipe whose "When to use" line fits what the request starts from. A recipe names the blocks it continues in. A recipe that is not in this table and starts with the same 4 lines is used the same way: the topics, the blocks and the gates of this file apply to it.

| Recipe | When to use |
|---|---|
| `outbound-recipe-from-description.md` | the people are described ("CROs at Series B SaaS in DACH") and no list exists |
| `outbound-recipe-from-signal.md` | the people did something (a post, an event, a signal): they engaged with a post, an ad or a page, or they hired, raised or opened an office |
| `outbound-recipe-from-people.md` | the user has a list of people, and the accounts do not exist. It comes with `chain-people.md` |
| none: a company list | the accounts arrive as a CRM list, a file or a table already in Baseloop. It starts in the block "the list" |

| Block | Planned when |
|---|---|
| `outbound-block-list.md` | every plan: the accounts and the people |
| `outbound-block-crm-log.md` | the user chose to log in the CRM (the CRM log topic) |
| `outbound-block-sequence.md` | the channel includes LinkedIn or email |
| `outbound-block-personal-lines.md` | the user chose 1 personal line per person (the Messages topic) |
| `outbound-block-mobile.md` | the channel includes phone |
| `outbound-block-offers.md` | the user asks for 1 of its offers (a stop on reply, the reply logged, routing by mailbox provider, approval of warm rows, a re-tier on a signal, a coverage count, a memory of everyone worked, the gap list from LinkedIn, email only after an accept, a tool with no native action), or a block was built and the next offers are named |

The block `outbound-block-list.md` is the base. A block builds on the blocks planned before it: The confirmed channel decides which. Every other block is offered in the order "Offering the next depth" lists, before the paid gathering runs, and planned on yes.

## 1. The job

Outbound starts with the team, not the lead. Somebody decides who to talk to this quarter and why, and wants the people in a sequence by Monday, reachable on LinkedIn or with an email that works, and a line that shows we looked. Cold means the list came from a description, a company list or a list of people. Warm means it came from a signal: they engaged with a post, an ad or a page, or they hired, raised or opened an office. The chain after the entry is the same.

What they want back: people in the campaign with a valid email, the account tiered so the best ones go first, a personal line per person when the Messages topic allows one, the enrolment on record, and a stop the moment someone replies or converts. What kills it: a person enrolled twice, a do-not-contact address in the campaign, a first line that quotes their own comment back at them, an email column holding a provider's error sentence, a feed that keeps enrolling after its end date, a reply nobody logged.

The user's own word for the job does not pick the use case. A workspace named Outbound that fills 5 roles per account is ABM by shape.

## 2. Where Outbound stops

- **TAM sourcing** (every company in the market, into the CRM) builds the whole market once and tiers it; Outbound takes one slice for one campaign. A campaign whose market is not yet built builds only its own slice, in the recipe "from a description": the search, the qualification and the tier for that slice, and nothing about the rest of the market.
- **ABM** (several roles per account at a short list of named accounts) is few accounts and the whole committee. Outbound is many accounts and one or two personas.
- **Signals** (watching a source for who did something) finds who did something and hands them here.
- **Person and company enrichment** (person and company enrichment workflow) is one rep, now, from named people. Its chain for a list of people is in this skill as `chain-people.md`, for the recipe "from a list of people"; nothing else of that use case is opened from here.
- **Inbound enrichment** (inbound enrichment workflow) is the lead that chose us. Outbound chose the lead.
- **Replies and bounces** the sequencer posts back are read by a reply-processing table ("Pattern 11: Outreach Reply Processing Workflow", which the plan skill holds in `patterns-outreach.md`). This file plans the events table once and hands it there.

## 3. Taking the request

Use the confirmed source, targeting, outputs, exclusions and destination. Read actual rows and connected platforms before choosing the chain. The host controls how missing requirements are gathered, how the plan is presented and how sample approval is obtained.

Confirm the source, target roles and cap per company, exclusions, channel, campaign and any CRM writes. A list-only request adds no outreach. Phone adds `outbound-block-mobile.md`, not an email prerequisite. LinkedIn or email adds `outbound-block-sequence.md`; logging adds `outbound-block-crm-log.md`. Messages need the offer and intended reply; personalization is an explicit choice. A recurring feed needs an end condition. Keep CRM do-not-contact and unsubscribe gates regardless of other exclusions. With no CRM, use the workspace's own records for deduplication and delivery history.

## 4. What changes for Outbound

**One person, one campaign, one key, and the enrolment is a record.** The contact id plus the campaign id (without a CRM log, the profile URL plus campaign id, on the people table row) stops the second add, names the enrolment record, and is what the reply looks up. The record, one per person and campaign, associated to the contact and the company, holds the campaign name, the sequencer's lead id where the tool returns one, the status and the dates. The sequencer's own duplicate check is the second line, never the first: it is scoped to that tool's world, only lemlist, Smartlead and Instantly carry one (HeyReach and the other outside outreach actions have none), and some tools accept a lead with no email.

**Identity, not a refresh window, stops the repeat.** A feed with no key across weeks makes a company that engages again a new row, and a thirty-day test on a CRM date stops the spend, not the duplicate. The repeat that is allowed is a decision with a date: a memory table of everyone ever worked, keyed on the profile URL, stops the repeats in a new list before any spend, with a window after which a person may be approached again. That window is only as good as the date that feeds it, so the date is written by the step that did the work, never by a formula that recomputes. A people list is a snapshot: the row carries the date it was read, or a list of COOs from August reads as current in December.

**Every terminal step has a silent bin.** Count what its condition leaves behind on the day it is built and give that a word, or those rows end with no send, no error and no explanation.

## 5. The order of steps, and the delivery

The order is the order of the blocks and of each block's table ("the list", "CRM logging", "the sequence", "personal lines", "mobile numbers"), the request read as "The request is read once" says (the block "the list"). The snippets run only for people who passed the add and are written back into the add's custom fields. Result last, with Campaign ended for a feed and Add failed carrying the sequencer's reason.

**Delivery** is the person where the message goes out from: on LinkedIn, in the sequence in Baseloop with every variable its texts use filled; on email, in the campaign in the sequencer with a valid email, the CRM ids and the merge fields, for their persona, channel and mailbox provider. And, with a CRM log, the CRM: the contact with the association, the enrolment record with the campaign name, the lead id where the tool returns one, and the status. Two other handoffs, also only with a CRM log, take the same gates: a static list in the CRM (`addToList` with `listConfig.hubspotListId` on the HubSpot create or update), where the list id plays the part of the campaign id, and a task on the owner. A filtered view somebody exports is a real finish where the team loads the sequencer by hand: the view carries the filter and the Result word, because a view whose name says the rows were checked but filters nothing tells the reader a test was done that was not. A built add that never dispatched is not the block "the sequence": where the client pushes from the sequencer's own screen, the deliverable is the view and the plan says so.

## 6. The tables: how many, and their cost

**Table count.** Four at most: a request table where the campaign request arrives, an accounts table, a people table, and an events table for what the sequencer posts back. One people table for every seat, with dedupe (`set_auto_dedupe`, keep oldest) on the person's profile URL switched on after a one-row finder run creates the column and before the full run, and `autoRunOnNewRow` on so the rows the finder lands move down the chain. A table per persona (the finder takes 1 destination per field) works the same person twice; when the user names one anyway, plan it and say once what 1 people table with dedupe would have caught. A mirror of the CRM's own records does not count against the four. Nor do the small lookup tables the steps read (the campaign table that maps a name to an id, the blocklist table), the import tables when several sources feed 1 list (the block "the list", "Several sources only"), the not-accepted table of "LinkedIn first, then email" (the block "the sequence"), or the engagement table or other signal table the recipe "from a post or signal" reads.

Cost in the tables of every file of this skill is shape only: read each figure from `creditCost` in `get_action_schema` at plan time, with the planned configuration in `input`.

## 7. Offering the next depth

End the full plan, and the build report once a depth is verified, with one line naming at most three next depths, deepest first, in this use case's order: the list, log it in the CRM, hand it to the sequence, snippets from the data, the mobile and the call list. Name the table, the campaign, the people and the work in full, so the line reads as a new request. The short plan ends on the plan skill's closing line: the next-depth offer is not part of the short plan.

After the block "the list", the three are, deepest first, the sequence handoff from the block "the sequence", then the CRM log from the block "CRM logging", then the snippets only where a canonical email exists. After the block "the sequence", they are the reply reading the sequencer's events call for (Pattern 11, as in "Where Outbound stops"), then the snippets, then the call list. After a call list alone, they are the sequence handoff from the block "the sequence", then the CRM log.
