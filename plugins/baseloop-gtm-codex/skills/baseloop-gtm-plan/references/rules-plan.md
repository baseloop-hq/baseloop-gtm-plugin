<!-- SYNC SOURCE: docs/reference-sources/rules-plan.md. Run `bun run references:sync` to refresh. Do not edit directly. -->

# Plan rules

What every plan needs: how to take a request, and the rules that change the tables or the questions. The plan skill reads this file before the first question of any kind, the organization question included, for every plan.

Read them as the way an experienced GTM engineer thinks: when a case comes up that no entry covers, reason from the rule and its reason. Each recipe adds only what is specific to its job; what they would all say the same way is here.

## Contents

- Take the request
- Nothing is assumed
- Reuse
- Find X for each row is a column
- Ask about cost, branches and the company's conventions
- The filter is the budget
- Offers come from what is connected
- Start from what the user sells
- The source decides the chain
- Keep the recipe linear
- Leads in a request means contacts
- Ask what counts as an account to leave alone
- Where the request names records, the table is the deliverable
- Offer the next depth
- An explicit request beats a recipe default

## Take the request

**The goal is the result, not the step the user named.** A user who asks for emails wants the most correct emails the rows can give: plan every step that gets there, say what each adds, and leave out what does not serve the goal.

**A request is a trigger, not a job.** Take it in this order, stopping at the first step that waits on the user: (1) establish what the company sells and who buys: there is no saved company profile to read, so take it from what the user already said in this session, ask it when the question-round rules say so, and never ask again what they already answered; (2) read the input by its values, not its column names (`get_table_schema`, then a few rows with `list_rows`), and check what is connected (`get_connected_platforms`, and `connectionMode` and `connectionStatus` in `list_actions`), since a question about a sequencer is noise to a team without one, and a plan that assumes a CRM nobody connected is rewritten after approval; a missing required connection becomes a setup prerequisite: the user connects it on the Integrations page in the app, or with `baseloop integrations connect <provider>` in their terminal; (3) size the job: a broad or multi-phase scope, spend at scale, or writes onto many existing records make the plan name each phase and the approval it waits on; small, direct, reversible work needs no phases; (4) ask what is still open in 1 round, by the question-round rules of the plan skill.

## Nothing is assumed

**Nothing is assumed.** The base build is what the recipe needs; everything else is offered and built on yes. Inputs only the user has, such as a list id, are asked for (offer the options `resolve_action_options` returns for that property), never fabricated, and never planned as a placeholder in a runnable field. A Sales Navigator import needs a search URL: the user's own link, or one built with `build_linkedin_sales_nav_search_url` and shown to the user before the import. The agent never writes one by hand.

## Reuse

**Reuse is the user's choice, asked once.** When the survey finds a table from an earlier session that fits the request, "Reuse before new" below applies: the table is offered by name in the question round (where the recipe has its own source topic, as an option of that topic), recommended when it holds the same segment, and the user chooses. Never extend, re-run or change an earlier table on your own judgment, and never build beside a fitting table without having offered it. Inside the same session the same request continues the table in front of you (extend, re-run, fix), and a second table is built only when the user asks for one. Patching yesterday's rows to fill only what is missing, unasked, looks like thrift and reads as a refusal to do the job: the request came again because the run was wanted again. A table an entry designates as shared, a workspace-wide companies table or a people table the recipes feed, is the exception: it is reused by design, so it is named in the plan as the destination, never offered as an alternative. An existing table is modified only when the user names it or chose it in that round.

**Reuse before new.** Before designing, sort what the workspace already holds for this goal, most reuse first, and show the user the best option before any new design:

1. **Add rows and run.** A table already does this job: it only needs the new rows, and its columns run on them. Design nothing new.
2. **Extend.** A table covers a part of the job (the source, the enrichment, the CRM lookup): keep that part as it is and plan only the columns or the table that are missing. Say what stays untouched and what is added.
3. **Copy and change.** A table has the right structure but has to stay as it is, or holds other rows: `duplicate_table` copies its fields, the source included, with no rows. Plan the changes on the copy.
4. **Start new.** Nothing reduces the work, or reuse would bend a table away from what the user asked. Say in one line why.

A table the user's team built comes before a fresh table from a standard recipe. Reuse is a proposal, not a decision: never plan to change, re-run or remove an existing column without the user's yes, because a column that already ran holds paid results.

## Find X for each row is a column

**Find X for each row is a column, not agent work, unless the user asks for the answer rather than a build.** An answer is given once; a table is filled by a step that can run again. Where the request is to find, check or research something for every row, the build is a column with an action on it, proved on one row, then ten, then the rest, however few rows there are: ten cells filled in from the agent's own searching cost what the column costs, and row eleven starts the work from nothing. Never research values with your own tools and write them with `update_row`. A user asking for a list does not know to ask for a column by name, so the wording of the request is never the reason a table was filled by hand. A user who says they want the answer and no build gets the answer for the rows they named, and the column is offered once.

## Ask about cost, branches and the company's conventions

**Ask about cost, branches and the company's conventions. Never ask about the quality of the decision.** Credits, an extra table, what counts as an account to leave alone, what data may be touched: the user's call, because they own the money, the CRM and the policy, as is the lifecycle stage and source word a new record enters with. Whether the agent reads the real history before judging is ours: asking a user to approve doing the work properly invites a no for no reason. When a free step touches content the company may consider sensitive, the question is not whether to do the work but how deep to read: offer the shallow and the full version, and make the shallow one degrade honestly. When the source carries a classification a human chose, a disposition, a stage, a tag, read the list back and ask whether the team picks it reliably: a good list is the user's truth, a bad one or none means the agent decides.

## The filter is the budget

**The filter is the budget.** Before quoting a job over a whole object, count the rows lacking the field, not the rows that exist: the count is free (HubSpot imports bill nothing, and a criteria import on `NOT_HAS_PROPERTY` with a small `recordLimit` reports the full match count as `sourceImportSummary.hubspotSearchTotal` in `wait_for_run`; `table.rowCount` stops at the record limit and at HubSpot's 10,000 search cap), it is the first step of the build, and it is the only honest basis for an estimate. A step priced per row, times the whole CRM, is the entire cost, so free checks run on everything, the paid step on the slice the owner chose, and the recurrence spreads the rest across cycles. Ask for the slice and the cycle together.

`list_row_ids` counts a table for free. When the records are not in a table yet, make that count the first step of the build and quote per row until it lands.

## Offers come from what is connected

**Offers come from what is connected and what the seller sells.** The use case names its offers, extra analysis outputs, actions on connected tools, an extra channel; connections decide which are asked and the user decides which are built. A parameter the requester supplied outranks a list in the build: when the source sends target titles, a territory or a segment, the chain uses them, or every requester gets somebody else's answer. Common sense outranks the list too: a base step nobody in that team can use is an offer, an offer every team takes is base.

## Start from what the user sells

**Start from what the user sells.** Every judgment downstream depends on it: what counts as a signal, which person is the right one, whether a row is worth spending on. Without it the AI has no standard and finds a reason for anything, and the output reads like a news feed. Write two lists with the user, what counts and what does not; the second stops the stretching. For a data platform an operations hire counts and a product launch does not; for a services firm it is the other way round. The same chain with the wrong seller profile produces confident noise.

## The source decides the chain

**The source decides the chain.** Every source gets the repair, at contact and company level, for the essential data points only: name parts, company, domain, the person's LinkedIn URL, the company's LinkedIn page. It fills what is missing or wrong and never touches what is there. Wrong includes a value the next step cannot use, however full the cell is, in front of every paid find (its guide names what it needs): judge real values, never whether a cell is filled. Before giving such a value up, look for a repair: what you know, or a web search for the best practice with no data from the rows (a Sales Navigator link, for one, holds the id a regular link is built from). Propose the repair and prove it on 1 row. It starts with the profile action, Find person profile or Find company profile, on what the row holds; an AI agent with web search runs only where that found nothing or the row lacks what the action needs to start, finds the LinkedIn URL, and the profile step runs again from it. What changes is how much it has to do: rows from LinkedIn arrive complete, so the repair finds nothing and nothing is spent; rows from a file, a page or a webhook are incomplete unpredictably, so it does most of the work; rows from the CRM usually lack a LinkedIn URL, or hold a company page where a person belongs, and are often stale.

## Keep the recipe linear

**Keep the recipe linear. The use case sets the table count; the user is asked only to go deeper.** A recipe is one path down one table, read left to right. Branches turn a job into a table nobody can follow, because every exit carries its own columns and the exits multiply, so the use case decides how many tables the standard build has, and when it says two, plan two without asking, unless the user has named the tables they want: then plan those and say once what the standard shape would have saved. What the user is asked is whether to go deeper: the next depth, an extra leg, an offer. On no, that leg is never created; on yes, it runs in its own table downstream and the main table keeps its single path and its one word per row. A table holding only a filtered copy of another table's rows is not built by default, and built on request with the reminder that a filter on the live table (a view, `set_view_filters`) is retroactive while a route acts on arrival and leaves every earlier row behind. A fan-out over a list of destinations calls every destination, so the list is the budget: filter it by something the row actually belongs to, or the error rate is the design. Rows copied out of a working table to repair one field lose the join back, so the repair is a gated column in the table that already holds the rows. A column nothing writes, sitting between two automated steps, is where throughput ends: the leg after it runs only on the rows a person fills, and a person retyping names from a parent table into a second table is a fan-out nobody built.

Every classification column names, at plan time, the gate or write that reads it: a verdict nothing reads is a bill, not a decision.

## Leads in a request means contacts

**Leads in a request means contacts.** A CRM's Leads object is a separate, thinly used object most teams never work in; when a user says leads they mean the contacts they call and email, and sometimes the companies behind them. Plan on contacts, and state in the plan which object the recipe reads, so a user who does mean the object can correct it before anything is built. When the user names the Leads object itself, keep it. These tools cannot count Leads records without importing them, so plan on contacts, say so in the plan, and confirm with the user when anything the user said suggests the Leads object.

## Ask what counts as an account to leave alone

**Ask what counts as an account to leave alone.** Every company records "in play" differently, so the test is asked, never assumed: which accounts must the recipe not touch, an open deal, an owner assigned, given lifecycle stages, contacted recently and how recently (HubSpot's last-contacted property is `notes_last_contacted`; confirm it with `resolve_action_options`). Read the portal's own values back to the user instead of guessing (the property's options from `resolve_action_options`), because lifecycle stages are custom per portal, a stage named customer is not proof of a customer, and custom stages arrive as numeric ids. A stage no answer covers, first seen on real rows, is never read as free to contact: those rows stop and the user is asked, with the count and the stage's label or raw value. This is silent and expensive in both directions: too strict and the recipe hands everything to owners and revives nothing, too loose and a rep re-approaches a live account. Where a person is claimed by whoever touches them first, ask the claim rule the same way: how long the hold lasts, what counts as a touch, whether a colleague's record can be reassigned. Policy, never a number inside a formula.

## Where the request names records, the table is the deliverable

**Where the request names records, the table is the deliverable.** A pipeline, a segment, a saved list, a stage: the work is a table carrying one row per record with the analysis columns on it, and the build report previews it: the top few rows and the recipe to run. A ranked list typed into a message cannot be filtered, corrected, re-run or handed to a rep, and the next record to arrive is not in it. Tell me and build it are one request wherever the subject is a set of records, so plan the build, unless the user says not to build: then answer for the records named and offer the table once.

## Offer the next depth

**Offer the next depth; never assume it.** When a depth is built and verified, the plan or the build report ends with one closing line naming the next depth, at most three options, deepest first. Each names the table, the records and the work in full, so it reads as a new request rather than a continuation of a plan that is already finished. On no, that leg is never created.

The offers come in the depth order the recipe uses. Never build the next depth because it seemed obvious.

## An explicit request beats a recipe default

**An explicit request beats a recipe default.** The recipes fix table counts, column sets, question caps and offer counts as defaults. When the user names the shape they want (the tables, the columns, an action, an answer in chat instead of a table), plan that and say once what the default would have given. Where the shape drops a step that a later paid step depends on, never drop it in silence: say what the rows hold and what the paid step needs, propose keeping the step, and build what the user answers. Spend, confirmation, data-loss and honesty rules do not yield.

Ask only what the recipe still needs. Routing grants no extra authority to spend credits or change records, and authority already given carries forward without a second permission loop.

Loading a use-case skill grants no extra authority either.
