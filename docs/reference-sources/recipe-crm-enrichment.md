# CRM enrichment

Read `rules-build.md`, `area-crm.md` and `rules-delivery.md` when building these workflows. Use live action schemas for inputs, access and billing; the host owns questions, approvals and sample sizes.

## Contents

- 1. The job
- 2. Where CRM enrichment stops
- 3. Taking the request
- 4. What changes for CRM enrichment
- 5. The sequence, and the delivery
- 6. The five recipes
- 7. Offering the next depth

## 1. The job

An ops person looks at their CRM and sees holes. Half the companies have no industry or employee count. Contacts carry a name and an email and nothing else. Nobody can build a segment, route a lead or report on a market, because the fields the reports read are empty on most rows.

The job is filling empty fields on records the team already owns, on every record, again next month. Three things separate it from its neighbours, and each one changes the build. It fills what is empty: a filled field that is wrong is the other job. It runs on the whole CRM, so the first question is never how many records there are but how many lack the field, and that count is free to read. It recurs, so every step has to be safe to run again: recurrence lives in native schedules, the import's for records it has not seen and the action column's own for the refresh over existing ones, never in an outside scheduler, and every gate reads the CRM's current value rather than the copy the last import made, because that copy ages between runs.

How users say it: "half our companies have no industry or size", "our contacts have no LinkedIn URL", "we bought a list two years ago and it is mush", "can you keep it filled without me running it every month". What they want back is a number per field: industry filled on most of the companies, of which so many were empty this morning, and the promise that the run left everything a person typed alone. What kills it: an AI sentence written over a human's description, a second note on a record every time the job runs, a bill for the whole CRM when only a fifth of it lacked the field.

What is never promised: a field no provider holds. Coverage depends on the providers connected, so the word is verified, never guaranteed. Baseloop fills the record; the CRM stays the working system, and nothing is sent, called or booked from here.

## 2. Where CRM enrichment stops

- **CRM cleanup** checks filled fields for being wrong, stale or duplicated. A contact who has left the company is a finding for cleanup, not a fill for this file: the position check here flags and stops, and the leaver leg runs in cleanup's own table.
- **Prospecting** runs the same chain on one rep's list, once. Chain A completes a person and chain C refreshes a CRM contact; both are written in `use-case-prospecting.md` and cited here, never rewritten. When a recipe below cites a chain, read that file as the fifth read of the turn: `use-case-prospecting.md`. What this file adds is the schedule, the whole-object filter, the write only where the CRM's own value is empty, and the ops view.
- **TAM sourcing** decides which companies belong in the CRM at all. This file fills the ones already there.
- **Account research** answers a custom question about one company or person, on request. The same research run monthly over the whole CRM lives here, because the category is who asks and how often.
- **Signals** owns the record that arrives one at a time because something happened: an outside tool posting a company to a webhook is a trigger, not a schedule, and a re-check is not a fill.

## 3. Taking the request

The shared rules set the order: confirmed company context, input and connections. What CRM enrichment adds at each step:

1. **Read the fill rate before asking anything.** Which fields are empty and on how many rows is the request restated in numbers, it is free, and it is the only honest basis for an estimate. Count with `crm_search_records` on a `not_has_property` filter and `limit: 1`, reading `total`, one probe per field. A job quoted on the row count instead pays on the records that already had the answer.
2. **Check what is connected** with `get_connected_platforms`: the CRM, and every provider key. Own keys decide the bill more than anything else: the email and phone waterfalls, deep research and the AI agent all run free on a connected key, so the design moves the spend to where the key does not reach. A waterfall runs the key first and Baseloop credits after, so credits pay only for the rows the key missed.
3. **Read the portal's own property list back** with `crm_get_properties` before naming what the build may write: which properties are fixed-option lists, which carry a human's text, whether two LinkedIn fields exist.

Use confirmed answers first. These topics identify missing requirements; the host decides the question format and approval flow. Do not silently default a material unresolved requirement.

| Rank | Question | What it decides | Default when it ships unasked |
|---|---|---|---|
| 1 | Which object, and which slice? | The whole object, a CRM list or view, or a criteria filter. A list is the customer's own definition of "these need fixing" and it comes with the native schedule attached, which is why it is its own recipe | The whole object, on the fields the count found empty |
| 2 | Which properties may Baseloop write, and which belong to a person? | Named property by property from the portal's list. Description, website and industry are where builds go wrong: two captured builds replaced the description on thousands of live company records with an AI overview. Researched values go to custom properties created for the purpose | Firmographic properties only; description, website and name never; researched facts to new custom properties |
| 3 | How often, and what happens to a filled field? | The schedule on the import, and whether a filled field is never touched or refreshed after an agreed number of months. Both are policy, and the answer sets the gate on every paid step, not only the write | Monthly, never touch a filled field |
| 4 | What else would help? | The extra facts, offered once before the AI call is built, because outputs added afterwards mean a second run and double the spend over the whole CRM | The fields the count found empty and nothing else |
| 5 | Where does a found work email go? | The primary email is a human's value and the CRM's unique key, so a found address goes to the additional-emails property unless the owner says otherwise | The additional-emails property |
| 6 | Are contacts who have left in scope? | The handover to CRM cleanup 2.1: here a leaver is a word on the row and nothing more | Flag and stop |

What is never asked: what counts as filled. A phone column holding a switchboard number, an email column holding a LinkedIn URL, a LinkedIn field holding a company page: every field is read by content and the row says so.

**Is there a CRM at all?** An agency can hold tens of thousands of people across dozens of tables with no system of record anywhere: every list is a campaign artefact and the same company is enriched again in five workspaces with no key between them. Two things change when the answer is no. The "check the CRM twice" step reads the workspace's own people or companies table instead, which then has to be a real entity table with a dedupe key rather than a copy of a campaign. And the count this file is quoted from cannot be taken, because there is no denominator. Say it plainly: the first piece of work is building the thing the enrichment recurs over.

## 4. What changes for CRM enrichment

**Count before you spend, and the count is a column.** One formula per field saying Missing, Has a value or Not a value. Those formulas are the gate on every paid step and the numerator of the coverage report, so they are built first and they are free. A whole-CRM job with no gap columns pays for every row twice: once to find what it already had, once to write it back.

**The empty test reads the CRM, not the import's copy.** On a schedule the import's copy is up to one interval old, and a rep may have typed the value in yesterday. The best captured build looks the contact up live and gates the entire phone waterfall on the live mobile property being empty; the worst gated one of its seven writes and none of its enrichment tracks.

**A gate reads a helper column, never an action's state.** A run condition is answered once, at dispatch, so a gate on "the previous action found something" leaves a repaired row skipped forever while the row reads finished. One captured build had over a thousand qualified people, a few hundred that ever ran the next lookup and a few dozen that reached the destination; another left four steps permanently skipped on a row whose domain was one bad character.

**One classifier, one home.** A CRM property has one definition. The step that fills it is built once and every recipe reads it; the same LinkedIn URL finder existing in four workbooks on three models with different guards is how a property ends up holding two meanings.

**Never write over a human, and never over yourself.** Custom properties for anything researched. Ignore blanks on every update, so an empty result cannot erase. And a write is sent only where the gap column said Missing, so a run over a live CRM touches the records that need it and nothing else.

**A freshness stamp comes from the step that did the work.** A formula computing the current date re-stamps on every recalculation, so the CRM's "enriched on" field records the last recalculation instead of the last enrichment. Three captured workbooks carry that defect on the field an ops person uses to decide what to re-run.

**The cheap check makes the paid step unnecessary.** The paid website finder ran on a few hundred rows out of nearly ten thousand in two captured builds, because a free formula answered for the rest. At CRM scale that ratio is the budget.

**Gather once, judge many times.** One research call with every data point on it, then cheap calls with web search off that read those columns and return the labels. A new label then costs one cheap pass over the CRM, not a new crawl of every website.

**An estimate is a band and a number.** Where a step estimates rather than reads, the sales team size for instance, it is delivered as a band next to the figure: the band survives being wrong by a few units, and the band is what a segment filters on.

**The deliverable is coverage, not the row.** An ops person will not read forty thousand rows. The build ends in a view per field and a count: filled before, filled now, still empty, failed. One status-filtered read per step produces it, and no captured build reported it.

## 5. The sequence, and the delivery

The import runs on its own schedule, one table per CRM object, with the filter the request set and every field the recipe may fill, so the gap test reads the CRM's own value. Then the gap columns, one per field, read by content. Then, where the write lands on records that may have changed since the import, a live read of the record, because that is what the paid steps are gated on. Then the cheapest step that fills several gaps at once: one AI call with web search for a contact, one company enrichment for a company, gated on at least one gap existing. Then identity: the name that came back against the name the CRM holds, and a mismatch is a word on the row before anything else is paid for. Then the targeted enrichment for what the cheap step could not finish. Merge, one column per field, the CRM's own value always first. Then the expensive lookups, gated on the gap and on everything they need. Then the extra facts, one call with every point on it, then the judgments reading those columns. Then the write, then Result, then the coverage view.

**Delivery** is back into the same CRM by record id, ignore blanks on, one update per object per run rather than one per track: a captured build wrote to the CRM six times per company, once per enrichment track, and its twin did the same work in one consolidated write.

Fixed-option properties are mapped or left out. HubSpot's industry is an enum and rejects free text; its HQ country property wants full country names, so an ISO code fails the write. Employee range is the hardest of the three, because the provider's bands and the portal's bands do not share boundaries, so the map is written boundary by boundary and a value that straddles two bands is not sent. A value bent to fit the destination's type is a defect: one build prefixed a number with a space so it would enter a text property, and every later read of that property is a string comparison nobody expects. The mapping lives in one formula, read from the destination.

An email another record already holds makes HubSpot refuse the whole update and lose every other property in that write, so a found work email goes to the additional-emails property, or it is its own write, or the fallback is built: attempt the full write, and on an error retry the same payload without the email. A note on the record is an offer, and only with a key that stops a second one: one captured build wrote nine thousand notes with no such key. An export is offered from the app for the person who wants to check before the first real run.

## 6. The five recipes

Depth 1 is the base. Each next depth adds on the one before, offered in this order and built on yes: fill what is empty, write it back, refresh on a schedule, the expensive lookups, the extra facts. A chat started from a page recipe has already answered the object and the depth.

**Table count.** One table per CRM object. 1.1 and 1.3 are a companies table; 1.2, 1.4 and 1.5 are a contacts table. A contacts table updates companies and never creates them. A contact who has left is flagged and stops.

Cost below is shape only. Read the figure from `creditCost` on `get_action_schema` at build time (a saved field: `get_table_schema` with `fieldId`); `cost-estimation.md` says what each action bills, never how much.

### 1.1 Enrich all companies

Every step of depths 1, 2 and 5 runs in shipped builds; what none of them carried together is the schedule over the whole object and the write-only-where-empty gate, so the whole-CRM entry point is assembled from proven parts. Taking the request adds: whether the portal's industry is a fixed list, and whether description and website may be touched, named explicitly.

**Depth 1, fill what is empty.**

| Field | Action | Gate | Cost | Purpose |
|---|---|---|---|---|
| The CRM import | `hubspot_companies_criteria_import` or `hubspot_companies_list_import`, or the Salesforce, Dynamics 365, Pipedrive or Attio equivalent | | free | record id, name, domain, company page URL, and every field the recipe may fill, so the gap test reads the CRM's own value. Criteria imports are capped by the CRM's search, so a broad filter takes a record limit or it fails rather than importing a partial set |
| Gap per field | one formula per field | | free | Missing, Has a value, Not a value. A company page in the domain column and a placeholder name both read as Not a value. Every paid gate and every coverage number reads these |
| Company page | formula on the CRM's own LinkedIn company property, shape-tested for the company path | | free | a domain is never handed to the enrichment: it accepts only a company page URL and fails on anything else |
| Page resolver | `custom_ai_agent`, web search on, from name and domain | Company page empty AND at least one gap | paid per row | resolves the page the CRM lacks; told to return empty rather than guess, because a guessed slug bills for the wrong company |
| Merged company page | formula | | free | the CRM's, else the resolver's |
| Company profile | `enrich_company` on the merged page | Merged company page not empty AND at least one gap | paid on success | proves the page and returns the matched name. Fallback after two identical failures on valid rows: the resolver again, handed the failure text, then this step on what it returns |
| Name check | formula | | free | the matched name against the CRM's name: Match, Differs, Not checked. Differs stops paid work and is a word on the row |
| Website usable | formula | | free | not empty, not a shortener or social host, a dot and a real TLD. A doubled scheme and the bare string of a scheme both came back from enrichment in captured builds and both passed a "not empty" gate |
| Website finder | `parallel_research` at its lightest tier, or `custom_ai_agent` with web search | Website usable = No AND Name check = Match | paid per row, an own-key run | runs on the few rows the free check could not settle |
| Merged domain | formula | | free | the finder's result where the input was unusable, else the profile's, cleaned to a bare domain |
| Firmographic columns | data extraction fields on the profile | | free | industry, employee count and range, HQ country, founded year, company page and handle, description, address |
| Free proxy band | a public register read over `baseloop_send_http_request`, or a value the record already carries, banded in a formula | the identifier resolves | free | a free proxy that narrows the answer to a band beats a paid figure that names one: a company's own filing exemption put half of one portal into a band low enough that the exact figure could not change the tier. Any classification with published thresholds has a free proxy, and finding it is the first step of the build |
| Paid figure needed | formula on the band against the decision boundary | | free | Yes, Optional, Settled. Settled rows never reach the paid step; Optional rows reach it only where the owner asked for the exact figure |
| Paid figure | `parallel_research` for the one fact the band left open | Paid figure needed = Yes, or Optional where the owner asked | paid per row, an own-key run | one fact, not a brief; the band is recomputed from it |
| Result | formula off a helper | | free | Filled, Nothing missing, Wrong company, No website, Failed, Pending |

**Depth 2, write it back.**

| Field | Action | Gate | Cost | Purpose |
|---|---|---|---|---|
| Live read of the record | `hubspot_lookup_object` on the record id, or the equivalent | record id | free | the value the CRM holds right now, not the import's copy. The decision word is computed against this. The read and the write sit in one run, so the only edit the gate cannot see is one a person makes during the run itself; a property the team is actively working is left off the list |
| Value to write, one per field | formulas | | free | the enriched value only where the gap column said Missing, empty otherwise. This is the column that keeps a live CRM quiet |
| Write decision, one per field | formula naming why | | free | Write, was blank. Write, was unknown. Write, override approved. No, already correct. No, conflicts with existing. No, already populated. No, unverified. No, not checked. The word next to the value is what makes a live CRM safe and lets an ops person read the run without opening the CRM. The best of them is a rule: a postcode that disagrees means the registered address is probably an accountant's and must not be written as the trading address |
| Basis, one per contested field | formula with the sources in a fixed order | | free | which evidence set the value; the CRM's own figure ranks below anything checked against an outside source, because a field nobody trusts is the reason the job exists |
| Fixed-option mapping | formula against the portal's own option list | | free | complete the map or do not send the field |
| Update company | `hubspot_update_object` by record id, ignore blanks on | record id AND the write decision starts with Write | free | one update per run, not one per track. The gate is the decision word, so nothing human-maintained is overwritten without an override on the row |
| Last enriched | formula off a column that re-runs each cycle, as a trigger only | | free | never a formula that computes the current date on its own. Each HubSpot import recomputes it on every row it touched, so the record is the CRM property the update writes after an enrichment |
| Coverage | a view per field plus one status-filtered count per step | | free | filled before, filled now, still empty, failed. The thing the ops person reads |

The decision word is what a finished customer build looks like. On one address decision, most rows wrote because the postcode matched, a similar number held because nothing verified them, a few hundred held because the field was already populated, a few dozen wrote because there was no location at all, and three held because the postcode pointed somewhere else. Without the word the run is a thousand writes and no way to tell a correction from a no-op. The same build showed the cost of not giving each fact one owner: four actions wrote the tier property, five wrote another, and one of those blanked it with no gate but a record id.

**Depth 3, refresh on a schedule.** The schedule sits on the import field, in its native units; every CRM import allows any unit. What a scheduled import does: it creates rows for records it has not seen and, with the table's Auto-run on new rows switch on, runs the action fields on those rows only; a record it has seen is an updated row, whose import columns and formulas refresh while its action cells keep their last value, Auto-update dependents on or off, because an import's refresh starts no chain. So the gap columns recompute every cycle for free and new records are filled on arrival, and a refresh over existing rows (a filled field older than the agreed months, a row that failed last cycle) is the action field's own schedule (`update_field` with a `schedule`), gated by a run condition on the refresh rule below, because a fire runs every row the condition admits and knows nothing of skip-filled-cells; never something the import does on its own, and never a person re-running it by hand each month. The write-back reads that field, so it follows the refresh through Auto-update dependents, switched on in the same build, never through a schedule of its own (engineering, Scheduling imports and action fields, item 8). State the rows per fire in the plan. What the schedule adds: a Source alive check, not a formula (it sees one row and recomputes only when that row changes): the import's runs against the interval (`list_runs` for a failed fire, and `get_run_status` for the rows a fire created where the import records them), because a list that stopped returning rows looks exactly like a list with nothing left to fix; a run date off a column that re-runs each cycle; and a refresh rule that tests the gap column first and the date second, because "last enriched more than N days ago" alone excludes every record that was never enriched, which is the population the job exists for.

**Depth 4, the expensive lookups.** Nothing at company level costs what a mobile does, so at this depth the expensive step is a paid third-party read: an available technology-lookup action on the domain, with its charge conditions confirmed from `get_action_schema`, gated on a domain with a dot and a TLD because a row without one fails before the call. Offered, not base: one captured build ran it thousands of times, got errors and Unknown on most, and fed one property. Name the technologies to check rather than asking what they use: the keyword list filters the result, and an empty list returns the whole stack.

**Depth 5, the extra facts on a schedule.**

| Field | Action | Gate | Cost | Purpose |
|---|---|---|---|---|
| Free signature pass | fetch the page's raw HTML over `baseloop_send_http_request` (no JavaScript, no redirects: request the root and the www host, as CRM cleanup 2.7 does), match the named list in a formula | Merged domain usable | free | the named tools found for nothing; the research below is gated on this pass having found none. One captured build had the pass, left it off, and paid the deep step on every row |
| Research | `custom_ai_agent` with web search for one to three points; `parallel_research` for a wide question needing cited evidence | Merged domain usable AND Name check = Match AND the account is one to touch | paid per row, an own-key run | one call, every point on it: the same call Account research runs once for one company, here on a schedule over the whole object |
| Evidence columns | research outputs | | free | one per data point, quoted, in the source language, the empty value spelled once |
| Judgments | `custom_ai_agent`, web search off, one call | at least one evidence column holds a real value | paid per row, an own-key run | the labels the customer asked for, read from the evidence columns only, the seller profile in the system prompt |
| Hiring | `li_company_hiring_activity` on the company page URL | the same gates | paid per company, and it bills on a miss | the one per-row lookup here that bills when nothing is found, unlike the enrichments that bill on success, so at CRM scale it bills the whole table. Keep the count and the top titles: the count answers the segment, the titles answer which motion they are hiring for, and a free formula over the titles flags an upmarket motion |
| Employee count growth | two readings of the profile's employee count, one per cycle, and a formula | | free | delivered as the percentage and a flag per window, thresholds named by the customer and applied in a formula, the unit fixed in one place. Two captured builds wrote the same property as a fraction from one and a percent from the other |
| The writes | custom properties, or a property the owner named, ignore blanks on | value changed | free | never the CRM's description, website or industry unless the owner named that property for these facts |

Offers on connected tools: custom research points on a schedule; an own research key, which prices research at zero and tiers it by depth rather than price; the technology stack; hiring, with the bills-on-a-miss shape said before it is built; a note on the record, only with a key that stops a second one.

What the builds proved. The free check beats the paid one: nearly every row never reached the website finder. The thinnest version of this recipe is an import, an agent guessing the company page, the enrichment gated on the guess and one update: no gap column, no live read, and it writes the CRM's description and website on every row, which is the one defect this file names twice. One gathering call plus four judgments ran thousands of times with no errors, while every failure in that table was an upstream identity failure. Identity checked after the research instead of before let a confident and correct brief about the wrong company sit on a row that reached no CRM record. A track can fail on every row while the table reads as finished: the same agent errored on all sampled rows in one workbook and on two in ten in its twin on the same connection, which is what the per-step status count is for. And one build spent a third of its whole bill finding a company page the CRM already held in its own property.

### 1.2 Enrich all contacts

The chain is Prospecting chain A depth 1 and chain C depth 1, cited: read `use-case-prospecting.md` as the fifth file this turn for the chain's own tables. Taking the request adds: whether a found work email may replace the primary email or goes to the additional-emails property; what the portal's engagement and owner fields are called, read back; whether a contact who has left is in scope at all.

**Depth 1, fill what is empty.**

| Field | Action | Gate | Cost | Purpose |
|---|---|---|---|---|
| The CRM import | `hubspot_contacts_criteria_import` or `hubspot_contacts_list_import`, with a record limit | | free | contact fields only, plus the associated company id. Company data on a contact record is a stale copy |
| Gap per field | formulas, read by content | | free | the LinkedIn field often holds a company page, the phone column a switchboard, the email column a personal address. A portal can hold two LinkedIn fields, so the gap column reads both |
| Personal email test | formula against one freemail list | | free | a freemail domain is a gap, not a value. The common consumer domains and their country variants, about two dozen, in one formula the customer can read; two captured workbooks carried the same list in two places |
| Account record | `hubspot_lookup_object` on the associated company id | id not empty | free | supplies the domain the email waterfall needs. When the contact's company field and the account record disagree, the account record wins |
| Chain A depth 1 | Prospecting, cited | the gap columns in place of the entry point's own helper | paid per row for the repair call, paid on success for the profile, an own-key run for the email | one AI call fills name parts, company, domain and the LinkedIn URL; `enrich_contact` runs only on what it could not finish; `waterfall_email_enrichment` last, its verdict the `status` in the cell's fullValue (`{{email.status}}`) |
| Position check | formula against the account record's name | profile enrichment ran | free | Still there, Left, Not checked. Left is a flag here and nothing more |
| Result | formula off a helper | | free | Filled, Nothing missing, No email, Left company, Failed, Pending |

**Depth 2, write it back.** The same shape as 1.1 depth 2: a value-to-write formula per field, one `hubspot_update_object` by record id with ignore blanks on, a last-enriched stamp off a column that re-runs, the coverage view. Two things are specific. A found work email goes to the additional-emails property unless the customer said otherwise. And a write carrying an email another record already holds is refused outright and loses every other property, so either the email is its own write or the retry-without-the-email fallback is built.

**Depth 3, refresh on a schedule.** As 1.1 depth 3, on the contacts import.

**Depth 4, the expensive lookup.** The mobile, which is recipe 1.4, built here when the same request asked for both.

**Depth 5, the extra facts.** Chain A depth 4, gated on the gap columns and on the account being one to touch. Role and seniority are the most-asked and they are recipe 1.5.

Offers on connected tools: the work email at zero credits on the customer's own provider key; the LinkedIn profile refresh, which is what makes the position check possible; a tag or source property naming the run, so the ops person can filter what this job touched.

What the builds proved. The thinnest version wrote a job changer's new employer into the company field as a fill, which is cleanup's finding and not this recipe's write, and mapped the found email to the primary address; its email and mobile steps never ran because the email gate was false on every row. Identity repair is worth its credit and the order matters: one build added a five-provider LinkedIn URL waterfall in front of the AI finder and still needed the finder as a last resort, and its gates ran the providers in one order while the merge picked from them in another, so the provider that answered first was not the one whose URL reached the profile lookup. Substring matching a company name against an experience list false-positives on short names, which is how a job changer gets marked as still employed. And one build paid for an AI second opinion on employment status on every enriched contact and then built the status from the formulas alone, so the call was dead weight on forty thousand rows.

### 1.3 Enrich a CRM view on a schedule

Not a separate chain: 1.1 or 1.2 with a list id instead of the whole object. It is its own recipe for three reasons: the customer owns the list definition, so the scope question is answered in the CRM and not in Baseloop; a list is where a team parks "these need fixing", which is a different request from "fix everything"; and the schedule sits on the import field, which brings new records in each cycle, recomputes the formulas and, with the table's Auto-run on new rows switch on, runs the action fields on the rows it creates; a refresh of the rows already there is the action column's own schedule with a run condition, as Depth 3 says. Two captured builds import CRM lists daily, one import table per list, into one working table with a view per list, which proves the shape and the schedule.

Taking the request adds: which list, by its id, read back with the row count through `crm_list_lists`; what puts a record on it and what takes it off, because that decides whether a filled row keeps coming back; the interval and the time; what happens to a record that arrives again and is already complete.

**What this recipe adds.**

| Field | Action | Gate | Cost | Purpose |
|---|---|---|---|---|
| The list import | `hubspot_companies_list_import` or `hubspot_contacts_list_import` with the native schedule: interval, unit, time, timezone | | free | a table holds one source, so each list is its own import table that sends into one working table with a view per list; the chain runs on the working table |
| Source alive | not a formula (it sees one row and recomputes only when that row changes): the import's runs against the interval (`list_runs` for a failed fire, and `get_run_status` for the rows a fire created where the import records them) | | free | Alive, Late, Dead |
| Run date | formula referencing a column that re-runs each cycle, as a trigger only | | free | the per-row "as of" date. A formula computing the current date freezes on a table fed by sends and moves on every import on a HubSpot import table, and the row's creation date never moves |
| Already complete | the gap columns | | free | a record that arrives again updates only its import-table row: the send does not re-run on an updated row, and a re-sent row recomputes no formulas, so the working table's gap columns keep their first values; the live read in 1.1 depth 2 is what sees a newer value |
| Source list | a formula on each import table holding its list name, mapped by its plain field name (a row send drops a `column:` value) | | free | the view per list filters on it. A record on two lists lands once, under the first list that sent it when the dedupe keeps the oldest row, and is filled once, which is the point: the enrichment runs per record, never per list |
| Duplicate check | `lookup_multiple_records` into the working table on the record id; run the send on one row, which creates the columns, then switch `set_auto_dedupe` on the record id column it created (keep oldest) before the full run | | free | a formula cannot see other rows, so cross-row dedupe is a table setting |
| The chain | 1.1 or 1.2 by object | the gap columns | as per that recipe | nothing new below this line |

Offers on connected tools: a `slack_send_message_to_channel` or `email_send_email_notification` summary per run, gated on rows having been filled, so a quiet run stays quiet; a second view of the rows the run could not fill, which is the queue an ops person works by hand.

What the builds proved. Recurrence breaks on state, not on logic: a scheduled source field's own run reports zero rows in its row counts and the real count shows on the send that follows minutes later, which is why the source-alive check reads `rowsCreated` in the run's `sourceImportSummary` from `get_run_status`, where the import records it, and not `totalRows`.

### 1.4 Mobiles for the whole CRM

The chain is Prospecting chain A depth 3, cited: read `use-case-prospecting.md` as the fifth file this turn. What the whole CRM adds is the money: a mobile is the most expensive step in the catalogue on Baseloop credits and an own-key run, and on forty thousand contacts the difference between gating on the CRM's live value and gating on the import's copy is most of the bill. So the first question is not the cap, it is the key: with one connected this recipe is close to free, and without one it is the single line that can empty a budget.

Taking the request adds: how many contacts have no mobile, read from the CRM; whether the customer has a phone provider key; a cap per run, in rows, agreed before the first real run; which property the number goes to, the mobile property and never the phone property.

**Depth 1, find the mobile.**

| Field | Action | Gate | Cost | Purpose |
|---|---|---|---|---|
| The CRM import | `hubspot_contacts_criteria_import` on the native schedule, with a record limit | | free | record id, name parts, company, the phone and mobile properties, the LinkedIn URL |
| Live contact read | `hubspot_lookup_object` on the record id | record id not empty | free | the current mobile and the current email. The best captured build hangs its whole waterfall off this |
| Rejected numbers | import extraction of whatever property the reps write a bad number into | | free | a memory beats reading the field by content, because a number can look perfect and be dead, and no formula reading the cell will ever know. Compare the last ten digits, stripped of spaces, dashes, brackets and plus signs, because the same number arrives in several spellings |
| Mobile already known | formula | | free | the live CRM mobile and the imported phone column, both read by content: a switchboard or toll-free number is not a mobile, and a number on the rejected list is not known, it is dead |
| Identity first | chain A's repair call, then `enrich_contact` | Mobile already known empty | paid per row, then paid on success | the waterfall requires first name, last name and company, and the LinkedIn URL, optional, is what finds the most. A full name concatenated without a null guard produces "undefined Smith" and feeds a paid finder |
| Mobile found | `waterfall_phone_enrichment` | known empty AND merged email AND first AND last AND company AND LinkedIn URL | paid on success, an own-key run | company name only; the action has no domain input and its output carries no deliverability status. There is no phone validation action, so the number is not promised as verified |
| Merged mobile | formula | | free | |
| Result | formula off a helper that says whether the waterfall ran | | free | Found, No mobile, Already had one, Missing inputs, Pending. No mobile only after the waterfall ran |

**Depth 2, write it back.** One `hubspot_update_object` by record id, ignore blanks on, gated on a merged mobile existing and the live mobile being empty, to the mobile property. Then the coverage view: mobiles before, mobiles now, and the rows that failed the input gate, which is the list worth repairing before the next run.

There is a second shape, because a CRM can hold several number slots. A write that owns a whole set of slots recomputes them from every candidate each run, but it cannot clear one: an empty slot column is dropped from the write whatever ignore blanks says, and a phone-number property is never sent empty, so a slot the ladder emptied keeps its old number. That write must read the record live first, or a number a person typed in since the last import is not a candidate and is overwritten, and each slot carries its own source label. The ladder and the slot rules are CRM cleanup 2.4, cited.

**Depth 3, refresh on a schedule.** As 1.1 depth 3, with the cap per run on the import and the live read gating every cycle.

Offers on connected tools: the customer's own phone provider key, which is the first thing to ask; a cap per run; a view per owner of who now has a number, for the calling team.

What the builds proved. The switchboard trap is live in the thinnest version: it gates the mobile on the imported phone property being empty and writes to phone, so a reception number reads as a mobile found. The best build gates every finder on no mobile in the live CRM, a full name and a LinkedIn URL, and writes with blanks removed so an empty result cannot erase; the one gap it cannot close is validation, because no validation action exists. And on an active provider connection the waterfall defaults to the customer's own key, so a batch of successful lookups that would list at thousands of credits costs that org almost nothing.

### 1.5 Role classification on every contact

A recipe rather than a column because an ops person asks for it on its own ("tag every contact by persona so marketing can segment") and it runs on rows that need nothing else. It reads the facts already on the row: a formula where the agreed rules fully decide the answer, otherwise one classification call with web search off. No email or phone lookup is needed to classify a contact.

**Buying role and department are separate outputs.** Influencer is a role in the purchase; HR is a department. Keep both, in the customer's vocabulary. A title suggests a persona, not a relationship: a manager is not a confirmed champion because the title matches, so the inferred role stays distinguishable from a role Sales confirmed, and the confirmed value is preserved. The classification stays here; selection for an account belongs to ABM depth 1, which reads this output.

**The existing label has a write policy.** Ask whether each property is filled only when empty, appended as a multi-value set, or reassessed when title or employer changes. Read the current record before applying it, append only missing values, never duplicates. A person who changes company can lose the buying role they held there, so preserve the old relationship as history and reassess the new one under the agreed rule.

Taking the request adds: the option list, written down with an example per label and read back; what Other means and whether it is allowed; whether the CRM property is a fixed list; whether a contact already carrying a label is re-classified and whether a changed title triggers one; the tie-break, because when two words in one title point at different labels one has to win, and a founder at a small company is an owner, not an executive; and what happens to the seller's own product in the option list, because one build mapped it to the catch-all and the customers it already had stopped being countable.

**Depth 1, classify.**

| Field | Action | Gate | Cost | Purpose |
|---|---|---|---|---|
| Title, industry, employee count | the contacts import plus `hubspot_lookup_object` on the associated company id | | free | title alone mislabels: the same title means different things at twenty employees and at five thousand |
| Persona, department and seniority | one classification step, formula or `custom_ai_agent` with web search off per the shared rules | title not empty AND a label is needed under the agreed policy | free, or paid per row and an own-key run | separate outputs for buying role, function and seniority; one call for all judgments where a model is needed, with the inputs closed in the first line of the prompt and every label carrying its own ordered heuristics that stop at the first match |
| Reasoning per label | agent explanation, or the matched rule from the formula | | free | the evidence next to the label is what lets an ops person audit forty thousand rows by reading twenty |
| Not one of ours | the option list itself | | free | Other is an answer where the agreed list carries it, and the common one on a mixed CRM. A classifier that never returns Other is stretching |
| Mapped value | formula against the property's own option list | | free | the select's options do not constrain the model: a Confidence select declared High, Medium and Low returned decimals across three captured workspaces |
| Label to write | formula comparing the mapped value with the live CRM value under the agreed policy | | free | empty when unchanged; fill a gap, append a missing member, or apply an approved reassessment. Buying role and department each carry their own policy |
| Update contact | `hubspot_update_object` by record id, ignore blanks on | label to write not empty AND policy permits the change | free | writes classification only; it does not mark email, phone or employment as verified |
| Coverage | a view and a count per label | | free | the distribution is the review: a label holding most of the CRM is a list problem, not a model problem |

Depths 2 and 3 are the write above and the schedule on the import, as 1.1. Offers on connected tools: the same classifier pointed at the company object for an account type or segment; a route word when the labels decide a next motion, which hands the row to ABM or Outbound; a second cheap pass when the list changes, which is the whole point of separating gathering from judging.

What the builds proved. The option list is a policy decision and not a model decision: one shared classifier marks every manager as leadership, Customer Success Manager included, because the prompt says so, and nothing downstream knows. Two defects in the same prompt are worth more than its design. The destination's spelling of one value was patched inside the prompt, stated twice, and the worked example still spelled it a third way: a mapping to the destination's vocabulary belongs in a formula after the judge. And the first worked example contradicted the rules above it, and a worked example outranks the instructions, so a wrong example is a wrong rule applied silently to every row that looks like it. The classifier sits where its answer is read: one build classified only the contacts whose branch used the label, its twin moved the same call in front of the fan-out and paid it on forty thousand rows.

## 7. Offering the next depth

When a depth is built and verified, offer relevant next depths, deepest first, in the depth order this use case uses: fill what is empty, write it back, refresh on a schedule, the expensive lookups, the extra facts. Each offer names the table, the object, the fields and the work in full and reads as a new request, never as resuming a plan that is already finished.

After depth 1, the three offers are, deepest first, the extra facts from depth 5, the schedule from depth 3, then the write-back from depth 2. After depth 2, they are the growth into the neighbouring use case the owner's own findings point at (the leavers the position check flagged, which is CRM cleanup 2.1; the roles missing per account, which is ABM; a campaign's slice, which is Outbound), then depth 5, then depth 3. Offer, never assume, and never build the next depth because it seemed obvious.
