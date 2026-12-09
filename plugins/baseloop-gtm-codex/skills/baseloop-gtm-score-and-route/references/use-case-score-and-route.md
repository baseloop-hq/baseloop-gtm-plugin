<!-- SYNC SOURCE: docs/reference-sources/use-case-score-and-route.md. Run `bun run references:sync` to refresh. Do not edit directly. -->

# Score and route

This is the core of the Score and route use case, with its 3 recipes in the same file. Use it when the leads or the accounts already exist (a table, a CRM view, or arrivals another recipe identified) and the team wants each one scored against its ICP and sent to the right rep, owner or sequence. The shared rules are not repeated here: the plan rules apply to taking the request, and the build rules, the CRM know-how and the delivery rules apply to the build. What follows is what changes when the output is a decision about who works which lead.

## Contents

- Which recipe
- 1. The job
- 2. Where Score and route stops
- 3. Taking the request: the plain question before the round, the topic table, "I need from you"
- 4. What changes for Score and route
- 5. The order of steps, and the delivery
- 6. The three recipes: "a list in a table" with depths 1 to 4, "CRM records", "on arrival", offers on connected tools
- 7. Offering the next depth

## Which recipe

Pick the recipe whose "When to use" line fits what the request starts from. A recipe names the blocks it continues in. A recipe that is not in this table and starts with the same 4 lines is used the same way: the topics, the blocks and the gates of this file apply to it.

| Recipe | When to use |
|---|---|
| "a list in a table" | the leads or the accounts are already in a Baseloop table |
| "CRM records" | the rows come from the CRM and the score is written back to it |
| "on arrival" | new rows keep coming |

The 3 recipes are in "6. The three recipes", each under its 4 lines. The blocks of this file are the 4 depths under "a list in a table". When the source is still open at plan time, plan from those depths, which the 3 recipes share; the plan rules say which object "leads" means.

## 1. The job

Somebody has more leads than the team can work and wants to know which ones are worth it, why, and whose they are. Typical requests: "score my leads against our ICP", "tier these accounts", "route new leads to the right rep", "send the best ones to the AEs and the rest to nurture", "who should own this?".

What they want back, in this order: a score a person can read and check, with the reason on the row; a tier that decides something; the right owner; the lead where that owner works, with a task or an alert. What kills it: a number nobody can explain, a tier that gates nothing, a top tier holding most of the list, a lead scored low because its data was missing, an owner overwritten on a customer, a re-run that reassigns leads a rep already works, a lead routed to someone who left the team.

## 2. Where Score and route stops

- **Person and company enrichment** (person and company enrichment workflow) completes the record. A score needs facts: when the rows lack the facts the criteria read, its chains run first, on the missing facts only.
- **Inbound enrichment** (inbound enrichment workflow) identifies a lead on arrival and carries its own fit word and owner rule. Use Score and route when the scoring and the routing are the request, or when they outgrow one fit word and one owner formula.
- **TAM sourcing** (the whole market) builds the market and tiers it once. Score and route scores what already exists, as often as the facts change.
- **Outbound** (outbound workflow) takes the leads Score and route routed into a sequence. Depth 4 here hands them over and adds no outreach logic of its own.

## 3. Taking the request

Use the confirmed source, targeting, outputs, exclusions and destination. Read actual rows and connected platforms before choosing the chain. The host controls how missing requirements are gathered, how the plan is presented and how sample approval is obtained.

## 4. What changes for Score and route

**A score is points a person can read.** Each criterion is its own column holding a fact or a word. A formula turns each into points with the weights the user agreed, a second formula adds them, and a third writes the reason in plain words ("Size fits, uses the CRM we integrate with, no sales team found"). The user can change a weight and see every row move. A single AI call that returns a number is not a score: the number is the model's own, the threshold lives in a prompt, and nobody can say why a lead got 62.

**AI judges words, formulas do the arithmetic.** Where a criterion needs judgment ("sells to enterprises", "has an outbound team"), a `custom_ai_agent` column with web search off reads the facts already on the row and returns one word from a closed list plus one sentence of reason, never a number. Facts that are missing are gathered first in their own column (the build rules, "Gathering and judging are two steps"), gated on the row being worth the call.

**Missing data is its own answer.** A lead with no size on record is not a small company. Each criterion returns Unknown when its fact is empty, Unknown scores nothing, and a row with too many Unknowns gets the word Not enough data instead of a low score. Otherwise the worst-enriched leads fill the bottom tier and nobody looks at them again.

**A disqualifier beats any number of points.** Competitor, existing customer, a country the team does not sell in, a blocklisted account: each is a gate in front of the score, with its own Result word. Name the rule that always wins, or a lead with every point and one disqualifier is routed to an AE.

**A tier is a band from the score, computed by formula, and it gates something.** The route, the alert and the sequence each read the tier. Read the distribution on the approved sample and again on the full run: a top tier holding most of the list is a label, not a decision, and the thresholds move before anything is routed.

**Routing is a table, not a prompt.** One routing table holds the rule as rows: the territory, segment or tier on one side, the owner on the other. The lead's row reads it with `lookup_single_record`. Owner ids come from the CRM (`resolve_action_options` on the owner property), never typed from memory and never a hardcoded id in a formula. Changing who covers a territory is then an edit to one row, by the user.

**Taking turns is a formula on something stable.** Where leads go to reps in turn, a formula on a stable identifier on the row (a row number, the last digits of the record id) picks the turn, and the routing table maps the turn to a rep. Never a model call, and never a counter that restarts when the table is re-run.

**The account's owner wins.** A lead at an account that is a customer, has an open deal or already has an owner goes to that owner, whatever the rule says. Read the account's state with the CRM lookup before the routing rule runs.

**A lead is routed once.** The score may change every time a fact changes. The owner may not: a routed lead carries a Routed word and its date, and the routing step is gated on that word being empty, so a re-run or a re-score never takes a lead away from the rep working it. So the score and the owner are 2 writes: the score, tier and reason go to the CRM for every scored record and again when they change, and only the owner write and its task are gated on Routed. Re-routing is a request the user makes for a named slice.

**Setting the owner overwrites a routing-critical property.** The plan names it in its Run Intent, and the build shows real sample rows with the proposed owner next to the current one and waits for the user's approval before the full write (the CRM know-how, "The sample before a CRM write is a data review, not a smoke test").

## 5. The order of steps, and the delivery

The rows are there. Free first: the disqualifier gates, the account's state from the CRM, the facts each criterion reads and the count of rows that lack them. Then the gaps, only where a criterion needs them and only on rows that passed the gates: the enrichment chain for a missing fact, one research call for what no enrichment holds. Then the judgment columns, each on facts that came back. Then the points, the total, the reason and the tier, all formulas. Then the route: the account's owner where there is one, else the routing table. Then the write, where the Destination answer names the CRM, after the sample review: the score, the tier and the reason as properties, the owner, a task. Then the Slack message, where it names Slack. Then the handover to outreach, only when asked. Result last: Routed, Kept with owner, Disqualified with its word, Not enough data, Below the line, Pending.

**Delivery** is the lead where its owner works: in the CRM with the owner set, the score, the tier and the reason as properties and a task that names the reason; or a Slack message to the owner; or a view per rep where no CRM is connected or the user did not ask for the CRM. For outreach it is the person in a LinkedIn sequence in Baseloop, or in a campaign in the email sequencer, with the gates depth 4 names on every add, do-not-contact among them. The reason travels with the lead, because a tier with no reason is what makes a rep ignore the routing.

## 6. The three recipes

Depth 1 is the base. Each next depth adds on the one before, offered in this order and planned on yes: the score, the tier and the route, the write and the alert, the handover to outreach.

**Table count.** Two: the table the leads are in, and one small routing table. A criteria table (one row per criterion with its weight) is the third where the user wants to change weights without touching formulas.

Cost below is shape only: read each figure from `creditCost` in `get_action_schema` at plan time, with the planned configuration in `input`. No price is written in this file.

### Score a list that is already in a table

Recipe: a list in a table
Use case: Score and route
When to use: the leads or the accounts are already in a Baseloop table
Continues in: depths 1 to 4, below

**Depth 1, the score.**

| Field | Action | Gate | Cost | Purpose |
|---|---|---|---|---|
| Disqualified | formulas on the row's own values, plus `lookup_single_record` on the blocklist table | | free | one word per disqualifier; any word stops every paid step and the route |
| Account state | the CRM lookup on the account (`hubspot_lookup_object`, or the lookup the connected CRM has): owner, lifecycle, open deals | a CRM is connected | free | a customer or an open deal is Kept with owner and never scored for routing |
| Record owner | the lead's own record in the CRM: the owner property that came with the import, else a CRM lookup on the lead's record id or email (`hubspot_lookup_object`, or the lookup the connected CRM has) | a CRM is connected | free | the lead's own current owner, which is not the account's: a contact can have an owner at an account with none, and the reverse |
| Facts present | formula per criterion | | free | Known or Unknown for each fact the criteria read; the count of Unknowns |
| Missing facts | `waterfall_company_enrichment` (Find company profile) or `waterfall_contact_enrichment` (Find person profile) for a fact a profile holds, else one `parallel_research` call with typed outputs | not Disqualified AND the fact is Unknown AND the user agreed to fill gaps | a profile paid per find, the research paid per row, free on the org's own key | only the facts a criterion reads, never a general enrichment |
| Judgment criteria | `custom_ai_agent`, web search off, one column per criterion or one call with one output per criterion | not Disqualified AND the facts it reads are Known | paid per row, free on the org's own model key | one word from a closed list and one sentence of reason per criterion; never a number |
| Points | formula per criterion | | free | the agreed weight where the criterion is met, nothing where it is Unknown |
| Score | formula | | free | the sum; empty when too many criteria are Unknown |
| Reason | formula | | free | the criteria met and missed, in plain words, for the rep |
| Result | formula | | free | Scored, Disqualified with its word, Not enough data, Kept with owner, Pending |

**Depth 2, the tier and the route.**

| Field | Action | Gate | Cost | Purpose |
|---|---|---|---|---|
| Tier | formula on the score against the agreed thresholds | Score not empty | free | the band; the thresholds are read back to the user after the approved sample |
| Routing key | formula: the territory, segment or turn the rule uses | Tier in scope | free | the value the routing table is read with; for turns, a formula on a stable identifier |
| Owner from the rule | `lookup_single_record` into the routing table on the key | Routing key not empty | free | the owner's id and name; a key that maps to nothing writes No owner, never an empty that skips in silence |
| Owner | formula | | free | the lead's own owner where Record owner has one, else the account's owner where Account state has one, else the owner from the rule. A lead that has an owner shows that owner here, so it stays in that rep's view |
| Result | formula | | free | adds To route, No owner, Below the line |

**Depth 3, the write and the alert.**

| Field | Action | Gate | Cost | Purpose |
|---|---|---|---|---|
| Routed already | formula on the row's Routed word, or on Record owner (depth 1) | | free | a lead with an owner of its own or a Routed word is never routed again. The account's owner (Account state) decides who gets a lead, never whether it was routed |
| Score write | the CRM update (`hubspot_update_object` by record id, `ignoreBlanks` on): score, tier, reason, never the owner | Score not empty, after the sample review | free | every scored record, with or without an owner and routed before or not, so a record that keeps its owner still gets its score and a re-score reaches the CRM |
| Owner write | a second CRM update by record id, `ignoreBlanks` on: the owner only | To route AND not Routed already, after the sample review | free | owner ids from the CRM's own list; the owner is written only where the record has none |
| Task | `hubspot_create_engagement`, a task on the owner with the reason in the body | the Owner write succeeded AND no task for this routing yet | free | one task per routing, keyed so a re-run creates no second one |
| Alert | `slack_send_message_to_channel` to the owner, only when the Destination answer names Slack | a helper saying the task was created this cycle; with no Owner write, To route AND not Routed already | free | after the record where there is one; alone when the user asked for Slack only |
| Routed | formula or a written date | | free | the word and the date that stop a second routing |
| Result | formula | | free | adds Routed, Kept with owner |

With no CRM connected, or when the user did not ask for the CRM, the Score write, the Owner write and the Task are not built: depth 3 is a view per rep filtered on the Owner column, and the Routed word lives on the row.

**Depth 4, hand the routed leads to outreach.** Only on request. On LinkedIn: a Send to sequence column (`linkedin_outreach`) gated on Routed and the tier, created and configured by the agent and switched on by a person. A column feeds exactly one sequence, so a sequence per tier or per owner is one column per sequence, each gated on its own tier or owner (the channel rule). On email: the connected sequencer's add-to-campaign action with a per-row campaign. The gates on an add: a LinkedIn add needs the profile URL and the name parts, never an email; an email add is gated on a verified merged email and on the row not being empty, because some tools accept an empty lead, and their duplicate checks stay strict: Allow Duplicate Leads Across Campaigns off on lemlist and Smartlead, Skip if in Any Campaign on for Instantly. Every add also follows "Do-not-contact, and the gates in front of every add" in the outreach know-how, which the plan skill reads for every plan that contacts people.

### Score CRM records and write the score back

Recipe: CRM records
Use case: Score and route
When to use: the rows come from the CRM and the score is written back to it
Continues in: the depths of "a list in a table", from depth 1

The rows come from the CRM: a list or criteria import (`hubspot_contacts_criteria_import`, `hubspot_companies_criteria_import`, or the import the connected CRM has) with a record limit for the first run. Then the recipe "a list in a table" from depth 1, with two differences. The facts are read from the CRM's own properties first, by content, and a property that holds a placeholder counts as Unknown. And the write goes back by the record id that came with the import, into properties the user named: confirm each property and its allowed values with `resolve_action_options` before the plan when the request names them, else when the user gives them ("I need from you") and before the write is built, because a fixed-option property refuses a value that is not on its list.

### Score and route on arrival

Recipe: on arrival
Use case: Score and route
When to use: new rows keep coming
Continues in: the depths of "a list in a table", run on each new row

New rows keep coming: an import on a schedule, a webhook source, or rows another table sends in. Then the recipe "a list in a table" with `autoRunOnNewRow` on, so each arriving row runs the chain, and with the routing gated on Routed already so the schedule never reassigns. When the arrivals are raw signups that still need identifying, Inbound enrichment (inbound enrichment workflow) runs first and Score and route starts from its enriched row. A score that must follow changing facts recomputes by itself, because it is formulas; the columns that fetch those facts are the ones that take a schedule.

### Offers on connected tools

| Offer | What it needs |
|---|---|
| Change a weight or a threshold without touching a formula | a criteria table the points formulas read with `lookup_single_record` |
| A weekly list of leads whose tier went up | a previous-tier column written by the cycle, and a view on the difference |
| Re-route one territory after a rep leaves | the user edits the routing table row, then asks for a re-route of that slice by name |
| A LinkedIn sequence per tier | one sequence per tier in Baseloop and one Send to sequence column per sequence, each with the tier in its run condition |
| Check the score against what actually closed | closed-won and closed-lost records scored with the same columns, and the win rate read per tier |

## 7. Offering the next depth

End the plan, and the build report once a depth is verified, with one line naming at most three next depths, deepest first, in this use case's order: the score, the tier and the route, the write and the alert, the handover to outreach. Name the table, the leads and the work in full, so the line reads as a new request.

After depth 1, the three are, deepest first, the write and the alert from depth 3, then the tier and the route from depth 2, then filling the facts the score could not read. After depth 3, they are the handover to outreach, then the check of the score against what closed, then the run on arrival. Offer, never assume, and never plan the next depth because it seemed obvious.
