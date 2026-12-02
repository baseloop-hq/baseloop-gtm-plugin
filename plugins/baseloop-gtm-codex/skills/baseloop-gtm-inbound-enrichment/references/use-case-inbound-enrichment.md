# Inbound Enrichment

Use this file when a lead arrived on its own (a form, a product signup, a demo request, a referral, a record a warehouse or a CRM workflow pushed) and the team wants it identified, qualified, in the CRM with an owner, and in front of a rep. It is the core of the Inbound enrichment use case and holds its 3 recipes: a new or changed CRM record, a webhook from a form, a product or a system, and a referral from a partner.

This file does not repeat the shared rules. The plan rules (taking the request) apply to the plan. The build rules (building), the CRM know-how (working a CRM) and the delivery rules (delivering) apply to the build and are not repeated here. The plan skill and the build skill hold them. What follows is what changes when the lead chose us and the clock is theirs.

## Contents

- 1. The job
- 2. Where Inbound enrichment stops
- 3. Taking the request: what this use case adds, the topic table, "I need from you"
- Which recipe
- 4. What changes for Inbound enrichment
- 5. The order of steps, and the delivery
- 6. The three recipes: the depths, the table count, then each recipe
  - A new or changed CRM record: depths 1 to 5
  - A webhook from a form, a product or a system
  - A referral from a partner
- 7. The next depth

## 1. The job

Inbound is the one motion where the lead chose us. The work is the same every time: find out who this is and where they work from what arrived, often only an email; check the CRM; enrich; decide whether they fit; write the record with an owner; tell the rep; find the buyer at the company when the signup is not the buyer.

Typical requests: "signups come in with just an email", "leads sit with no owner", "filter students and competitors out of demo requests", "we get more trial signups than the team can call". What they want back: the person and the company on the record, a fit word with the reason, the right owner, a task or an alert, and no duplicate. Then the buyer at the company when the signup was a user. What kills it: a lead that sits, a personal-mailbox signup enriched at full price, a student marked ICP because the judge had nothing and guessed, a blocklisted company researched and written back, a phone bought for every signup.

Speed comes from the schedule and the gates, not from skipping checks.

## 2. Where Inbound enrichment stops

- **Person and company enrichment** (skill `baseloop-gtm-person-and-company-enrichment`) takes a backlog of old leads worked once: its recipe "Follow up the leads that engaged but never became a deal". Inbound is on arrival, recurring, and the rep must hear about it the same hour. Its chain A (the person completed from what arrived) is in this skill as `chain-people.md`: depth 5 runs it, and nothing else of that use case is needed here.
- **ABM** (several roles per account; has no standard recipe) owns the buying committee across a list of named accounts. Depth 5 here finds the buyers at one signup's company, when the signup fits and is not the buyer, and everything it needs is written below.
- **Signals** (has no standard recipe) owns a record that arrives because something happened at a company. A signup is a person who acted, and belongs here.
- **CRM enrichment** (has no standard recipe) fills fields across the whole object on a schedule. This file fills one record on arrival.
- **Outbound** (skill `baseloop-gtm-outbound-outreach`) takes the qualified lead into a campaign as an offer; Rep assist (reply classification; no written recipe in this plugin) reads what comes back.
- **Score and route** (skill `baseloop-gtm-score-and-route`) takes over when the scoring and the routing outgrow one fit word and one owner formula, or when the leads already exist.

## 3. Taking the request

The plan rules set the order ("Take the request"): what the user sells, the input, the connections, then the questions. What Inbound enrichment adds at each step:

1. **What the user sells supplies the two lists.** Students, competitors, agencies, free mailboxes, countries, sizes: what is a good lead and what is not. The second list is what stops the judge stretching. When qualifying is planned and the conversation has not said it, this is the plain question this use case asks before the round, in these words: "What is a good lead for you, and what is not?" Draft both lists from the answer and have them confirmed: when qualifying is planned they stand under the steps of the short plan, 1 line each and a few words per list ("A good lead: {list}." "Not a good lead: {list}."), and the user's "build" confirms them. The seller profile the judge reads (depth 2) is these 2 lists and what the conversation says the user sells: it is not asked for separately.
2. **Check what is connected:** the CRM, Slack, the email sequencer, the provider keys. Where a follow-up on LinkedIn is wanted, also `list_outreach_senders` and `list_outreach_sequences`. The owner rule and the alert channel come from here.
3. **Read one real payload per event type before naming a step** (a sample the user pastes, or `get_row_details` on a row that already arrived). A form webhook carries an email and a few fields. A product webhook carries the user, the org and the plan. A CRM-sent webhook or a CRM list import carries the record ids and often a verification verdict. A warehouse or a partner list carries its own identifiers. A payload that already carries the CRM ids and a verification word skips every identity step.
4. **A recurring build that writes new records and sets owners on a live CRM** always gets the short plan first, the full plan document when the user asks for the details, and the user's approval before anything is built. Setting the owner overwrites a routing-critical property: name it in the plan's Run Intent. The short plan says so in the route step.

Ask from this table, in 1 round, as written, by the question-round rules of the plan skill.

| Rank | Header: ask, as written | Options, recommended first | What it decides (never shown) | Default, and the plan's line |
|---|---|---|---|---|
| not ranked, never asked in the round: read from the request and the survey | Source: where leads arrive, and what the sender already knows | not a question | The recipe (the table under "Which recipe"), the intake table and which identity steps exist at all. Read from the request and from 1 real payload per event type (step 3). What is missing joins the plain message before the round: "Where do new leads arrive?" and, when no row has arrived, "Paste 1 real example of what arrives." With a CRM connected and the request silent on it, the plain message also asks: "Do these leads already land in {CRM}?" | Read from the payload. "New leads come in from {where they arrive}." |
| 1 | Scope: How far should I take each new lead? | Enrich only (Recommended) "I find the person and their company for each new lead. Nothing is written to {CRM}." / Enrich and qualify "The same, and each lead is marked ICP, Not ICP or Unclear, with the reason." / Enrich, qualify and route "The same, and each lead is written to {CRM} with its owner, and the owner is told. Nothing is written before you approve sample leads." / All that, and mobile numbers "The same, and a mobile number for each lead that fits and has none in {CRM}. You pay per number found." | Identify and enrich; qualify; write, route and alert; the mobile; the committee (the committee is the Buyer topic). A request that asks for a fit, an owner, a rep or a task answers it: a fit plans qualifying; an owner, a rep or a task plans the route, and the route includes qualifying. The topics that wait on it (Owner, Alert, Buyer) are never asked in the same round as Scope: each ships as its default | Identify and enrich, then the offers. Enrich: "I find the person and company behind each lead." Enrich only adds: "Nothing is written to {CRM}." Qualify adds: "I mark each lead ICP, Not ICP or Unclear. The reason stands next to it." Route adds: "After you approve sample leads, I write each lead to {CRM} with its fit and owner. An owner already on a lead is replaced." Mobile adds: "I find a mobile number for each lead that fits and has none in {CRM}. You pay per number found." |
| 2 | Owner: Who should get each new lead? | 1 person you name (Recommended) "New leads go to that person. A lead from a customer or an open deal goes to that account's owner." / The company's owner in {CRM} "A lead from a company {CRM} already knows goes to that company's owner. The rest go to 1 person you name." / By territory "Each lead goes to the rep who covers its territory. You tell me who covers what." / In turns "The reps you name get the new leads in turns." | Territory, round robin, the account owner when the company is known, a default. Read the portal's own owner ids with `resolve_action_options` on `hubspot_owner_id`. A company that is already a customer or in an open deal goes to that owner, never to an SDR: always, and not an option. Asked only when the route is planned | The account owner where the account is in play, else one named default owner. "New leads go to {name}. A lead from a customer or an open deal goes to that account's owner." Another answer changes the first sentence: "New leads go to their company's owner in {CRM}, the rest to {name}." / "Leads go by territory: {their rule}." / "New leads go to {names} in turns." A lead the chosen rule gives no owner reads No owner in the Result (depth 3). The route not planned: no line |
| 3 | Personal: What should happen to a lead with a personal email address? | Stop there (Recommended) "Nothing is spent on that lead. It stays in the table, marked Personal email." / Look the person up anyway "I try to find who is behind the address. That costs credits." | Some teams drop it before any spend, some refuse it at signup, some want it resolved. It is the first free gate either way | Stop at the gate; never enriched, never the primary email. "Nothing is spent on a personal email address. The lead stays in the table, marked Personal email." Look up: "I look up who is behind a personal email address. That address never becomes the main email in {CRM}." |
| not ranked, never asked | Leave out: which companies are left alone | not a question | The blocklist by domain and CRM id. A blocklist column nothing reads stops nothing: the blocked companies are researched and written to the live portal. Customers and open deals are always left alone. A list of other companies is optional: it is offered as the last item under "I need from you" | The CRM's customers and open deals, plus a blocklist table the team fills. Fixed, and always in the short plan: "Nothing is spent on a lead from a customer or an open deal." When the user gives a list, add: "A lead from a company on your list is not looked up and not written back." |
| 4 | Speed: How often should I look for new leads in {CRM}? | Once a day (Recommended) "I pick up new leads from {CRM} once a day." / Every hour "I pick up new leads from {CRM} once an hour." | The schedule on the import sets the speed. Asked only for a CRM list or criteria import: a webhook has no schedule, each lead arrives when it is posted. An interval is offered only when a live call confirmed it: `allowedScheduleUnits` of the import holds its unit and `scheduleAccess` allows schedules, both read in the import's `list_actions` entry, or in `get_action_schema` when the list is compact. No hourly unit confirmed: "Every hour" is not offered, 1 option is left and the topic is not asked | Once a day, and never an interval no live call confirmed. Never more often than once an hour for a CRM list (every fire re-imports every record on the list, so a ten-minute import on a list that gains a record a day is cost with nothing to show). "I pick up new leads from {CRM} once a day. Tell me if you need it more often." Every hour, when chosen: "I pick up new leads from {CRM} once an hour." A webhook: "Each lead is worked when it arrives." |
| 5 | Alert: Where should the owner hear about a new lead? | A task in {CRM} (Recommended) "The owner gets a task on each lead that fits." / A Slack message "The owner gets a Slack message for each lead that fits, once the lead is in {CRM}. No task is created." / A task and a Slack message "The owner gets both: the task, and a Slack message once the lead is in {CRM}." | A task on the record or Slack is where the rep looks. A request that names the alert answers it exactly as asked, and nothing is added: a task is a write to {CRM} the customer must have asked for or chosen. Slack is offered only when it is connected: without it 1 option is left and the topic is not asked. The message comes after the lead is written to {CRM}, never instead of that write. Asked only when the route is planned | A task on the owner, when the request names no alert. "The owner gets a task in {CRM} for each lead that fits." Slack alone: "The owner gets a Slack message for each lead that fits." Both: the task line, ending "and a Slack message." The route not planned: no line |
| 6 | Buyer: Do you want the buyer at the company? | No, only the person who signed up (Recommended) "I work only the lead that arrived." / Yes, find the buyer too "When the person who signed up fits but is not the buyer, I look for the buyers at that company. You pay per person found." | When the signup is a user, the committee is a second step, priced per person found. Asked only when qualifying is planned | Offered after depth 3, never built unasked: no line in the steps, it is named as a next step (heading "The next depth"). Yes: "When a signup fits but is not the buyer, I find the buyers at that company, in the roles you name. You pay per person found." |

**These lines in the short plan.** The plan skill's short plan rule applies to every line of this table: the short plan carries a line only when the user chose its answer, when it changes the cost or when it could make the user say no. Every other line is in the full plan. A line's first sentence is its short form, and the short plan uses that; the route line alone keeps both its sentences. The Leave out line is fixed: it is always in the short plan. There is no fixed word count. When the short plan gets long, the lines whose answer was the recommended option may go to the full plan: Personal, then Speed. The Leave out line, the route line, the owner line, the 2 lists, the cost and "I need from you" stay.

**"I need from you"**, in this order: where the new leads sit in {CRM}, when they come from a CRM import and the survey did not find it ("The {CRM} list with the new leads."); who gets the leads, when the route is planned and no name was given ("The name of the person who gets new leads.", or who covers which territory, or the reps who take turns); the question of step 1 itself, when qualifying was chosen only in the round; last, as an offer, the list of other companies to leave alone ("A list of companies to leave alone, if you have one.").

## Which recipe

The Source topic decides it.

| Recipe | When to use |
|---|---|
| A new or changed CRM record | The lead is already in the CRM |
| A webhook from a form, a product or a system | The lead is not in the CRM yet, or the destination is not a CRM at all |
| A referral from a partner | A partner sends a list of their clients with the partner's own client id |

Pick the recipe whose "When to use" line fits what the request starts from. A recipe names the blocks it continues in. A recipe that is not in this table and starts with the same 4 lines is used the same way: the topics, the blocks and the gates of this file apply to it. In this file the blocks are the depths.

## 4. What changes for Inbound enrichment

**The email is the identity.** Company from the domain, never from the company name field, which is empty on most signups. Personal email is the first free gate. Name parts from the local part when nothing else exists. Only then the paid steps: the company profile from the domain, the person profile from the email. Where a profile found nothing, an agent looks for the LinkedIn URL and the profile step runs again from it. On a business trial funnel the personal-email gate stops few rows, so it is cheap insurance and not a saving.

**Company before contact, deduped, re-expanded.** One account table deduped on domain, one company enrichment serving every signup at that domain, contacts fanned back out from it. Companies are created from the account table only (the CRM know-how, "Companies are created from their own table"): a HubSpot company create never dedupes. This is what makes the arithmetic work at hundreds of signups a week.

**The fan-out is gated on identity, never on the write.** A rejected enum, a rate limit or a duplicate key fails the write, the gate is answered once, and contacts gated on that write are lost for good.

**Qualification lives in the build, not in the CRM's list criteria.** An ICP test kept in a CRM list closes the loop outside the build. The recipe puts the fit word, the persona and the reason on the row and writes them back, so the CRM and the table agree.

**A judgment needs at least one fact.** With no facts the judge guesses, and can invent the company name. Gate the judge on the enrichment having returned something (`isFound` on the enrichment, never a not-empty gate: an existing `enrich_company` or `enrich_contact` column writes "Not found" as a success, which passes one), and give it Unclear as a real word.

**A repeat arrival is not counted.** The account table's key keeps the first row for a domain and drops the rest, and no row counts how often a signup came back; Baseloop cannot count returning signups reliably, so tell a user who asks to track them.

**A blocklist that stops nothing is a false safety.** Same run, one row stopped by it, before the build is trusted.

**A personal address never goes in the primary email.** It is the CRM's unique key and the rep's own channel. A found personal address goes to the additional-emails property.

**A validator that cannot fail has not been tested.** An email checker can answer an authentication failure inside a 200 body: the cell reads success, every row falls to "unverified", and the forwarding gate reads that word. An HTTP 200 is transport, not a result: read the body's own status key, and gate on the states that mean go, all of them named. A validator that needs a key is a credential problem: `baseloop_send_http_request` carries no connection, and a key typed into it is stored in the field config and returned by `get_table_schema` to everyone who can read the table (the build rules, "A credential lives in a connection"). Where the team has a keyed validator, prefer its verdict arriving on the payload from the sender's side, read as a word; put the key in a field only with the user's explicit consent.

**A resolution is worth keeping.** A memory table of "partner plus their id" to the CRM company id, so a repeat referral is matched for free. What enters the memory needs a higher bar than what passes one write, and every memory row carries how it was decided and when (the CRM know-how, "A resolution is worth keeping, and what enters the memory needs a higher bar than what passes one write").

## 5. The order of steps, and the delivery

The lead arrives. Free first: personal or business email, the domain, the name parts, the sender's own ids and verdicts, the blocklist, the CRM lookup on what arrived. Then the enrichment, which also settles identity where it is missing: the company from the domain, then the person from the email or the profile URL, each with its fallback on a miss: an agent finds the LinkedIn URL and the profile runs again from it. Then one judgment call with the seller profile and the two lists, gated on facts having come back, returning the fit word, the persona, the seniority, the reason. Then the write: company from the account table, contact by id with the association, the fit and the reason on the record, the owner by the agreed rule, then the task or the Slack message the Alert answer names. Then the mobile, only on a qualified buyer where the CRM has none. Then the committee, only when asked. Result last.

**Delivery** is the CRM record: contact updated or created with the association, the fit word, the persona and the reason as properties, the owner set, a note with the specifics. The owner hears about it as the Alert topic was answered: a task on the owner, a Slack message, or both. A request that names 1 of them gets that 1: no task is created that the customer did not ask for or choose. A Slack message goes out after the record is written, never instead of it. A follow-up sequence is an offer: on LinkedIn the qualified lead goes into a LinkedIn sequence in Baseloop through a Send to sequence column (`linkedin_outreach`, created and configured by the agent, switched on and started by a person); on email it is handed to a campaign in the connected sequencer (the add-to-campaign actions take a per-row `campaignId` with `campaignId__dynamic: true`), and the reverse, a lead who converted or replied paused in the campaign. An add to a LinkedIn sequence or a sequencer campaign follows "Do-not-contact, and the gates in front of every add" in the outreach know-how, which the plan skill reads for every plan that contacts people; the plan asks who must never be contacted when the user's list of companies to leave alone did not already answer it. A warehouse or any system with an endpoint takes an HTTP post in its own shape, from an output table built in that shape (the delivery rules, "Format for the destination"). Baseloop itself sends LinkedIn outreach only, and only after a person switched the sequence on; the email goes out from the sequencer (the channel rule in `outreach.md`, which the plan skill and the build skill hold).

## 6. The three recipes

Depth 1 is the base. Each next depth adds on the one before, in the order speed to lead wants it: identify and enrich, qualify, write and route and alert, the mobile, the committee. Offered in that order, built on yes.

**Table count.** Three: an intake table per source, an account table deduped on domain, and a contacts table the account table re-expands. A committee table only at depth 5. Age bands and campaign copies are views or a source column. When the user names a different table shape, build that, but keep one domain-keyed account row as the single writer for enrichment and company creation (a separate account table with auto-dedupe on domain, however small; a `lookup_single_record` check only beside it, never instead), never domain auto-dedupe on a contacts or intake table, which permanently deletes every extra person of the same company, and say once what three would have given.

Cost below is shape only: read each figure from `creditCost` in `get_action_schema` at plan time, with the planned configuration in `input`. No price is written in this file.

### A new or changed CRM record

Recipe: A new or changed CRM record.
Use case: Inbound enrichment.
When to use: the lead is already in the CRM.
Continues in: depths 1 to 5, written under this heading.

The lead is already in the CRM; the job is to make the record useful and route it. The record arrives by a CRM list or criteria import on a short schedule, or by a CRM workflow posting each record to a webhook source with its ids. Either way, switch `autoRunOnNewRow` on for the intake table so new rows move on.

**Depth 1, identify and enrich.**

| Field | Action | Gate | Cost | Purpose |
|---|---|---|---|---|
| The record | `hubspot_contacts_list_import` or `hubspot_contacts_criteria_import` on a schedule, with a record limit for the first run, or a webhook source the CRM's own workflow posts to | | free | record ids, email, name, whatever the CRM holds, the verification word when the sender has one |
| Source alive | not a formula (it sees one row and recomputes only when that row changes): the newest row's Created At against the interval (a view sorted on Created At), plus the import's runs (`list_runs` for a failed fire, `get_run_status` for the `sourceImportSummary` of rows a fire created) | | free | a schedule that fires far more often than rows arrive shows up here |
| Email type | formula: personal or business, against one freemail list | | free | the first free gate; personal stops here unless the request said otherwise |
| Domain | formula from the email | | free | the account key, never the company name field |
| Blocklist | `lookup_single_record` on domain and CRM id | | free | Blocked is a word that stops every paid step and the write |
| Account status | `hubspot_lookup_object` on the company record: owner, open deals, lifecycle | | free | a customer or a live deal routes to its owner and skips the SDR path |
| Send to accounts | `send_to_table` in `send_row` mode; on the account table `set_auto_dedupe` on domain, `keepRule: "oldest"` so the enriched row stays, switched on after a one-row send creates the column and before the full run, approved by the user with the table, the column and how many rows would go | Business email AND not Blocked | free | one row per company |
| Company profile | `waterfall_company_enrichment` (Find company profile), the domain mapped in `companyDomain`, and the page in `companyLinkedinUrl` where the row has one | domain not empty AND not Blocked AND Account status not in play | paid on a find, nothing on no result | step 1, before any agent: name, industry, size, HQ, description, and the company's LinkedIn page |
| Company page | `custom_ai_agent` with web search, or `parallel_research` at its `lite` tier | (Company profile is not found OR has an error) AND domain not empty AND not Blocked AND Account status not in play | paid per row, free on the org's own key | the fallback, only on a miss: the company's LinkedIn page, resolved, never constructed. A missed cell is a success with an empty value and a skipped cell is empty too, so the gate reads `isNotFound` OR `hasError`, never an empty cell. A row the action cannot use fails with its reason, for example a website many companies share: "Add the company's LinkedIn URL". An account in play goes to its owner as it is, and nothing is spent on it |
| Company profile from the found page | a second `waterfall_company_enrichment` field, only `companyLinkedinUrl` mapped, on the found page | a helper formula: the found page contains a company path | paid on a find, nothing on no result | the profile step again, only where the agent found a page. A second field, never a re-run of the first: the first holds paid results and its gate was answered when it ran. The columns below read the first where it found the company, else this one |
| Name check | formula: the returned name against the arriving one | | free | Match, Differs, Not checked. Not checked when no name arrived, which is most signups, and the create then rests on the domain; Differs stops the write, because a wrong page renames a company in the CRM silently |
| Person profile | `waterfall_contact_enrichment` (Find person profile), every input the row has mapped: `email`, `linkedinUrl`, the name parts | (business email OR profile URL contains `/in/`) AND not Blocked AND Account status not in play | paid on a find, nothing on no result | step 1, before any agent: it identifies the person from the email where the row has no profile URL, and checks the answer against the row's name and profile URL where the row has them (the action's guide). The CRM's URL first; a company page in the URL field counts as empty |
| Profile URL found | `custom_ai_agent` with web search | (Person profile is not found OR has an error) AND business email AND not Blocked AND Account status not in play | paid per row, free on the org's own key | the fallback, only on a miss: the person's public `/in/` profile URL, empty when nothing is found. No `reverse_email_lookup` behind a miss: it asks the provider the profile step already asked for the email (both guides). It stays in front of an existing `enrich_contact` column only, its returned name checked against the arriving one |
| Person profile from the found URL | a second `waterfall_contact_enrichment` field, only `linkedinUrl` mapped, on the found URL | a helper formula: the found URL is a public `/in/` URL | paid on a find, nothing on no result | the profile step again, only where the agent found a URL. A second field, never a re-run of the first |
| Merged first name, last name, title, company, domain | formulas | | free | the CRM's value first, the profile's for what a profile owns, never a failed step's output |
| Result | formula off a helper | | free | Enriched, Personal email, Blocked, No profile, Account in play, Pending |

**Depth 2, qualify.** One call, every output, gated on at least one fact having come back.

| Field | Action | Gate | Cost | Purpose |
|---|---|---|---|---|
| Facts found | formula | | free | the judge's floor |
| Fit | `custom_ai_agent`, web search off, the seller profile in the system prompt with both lists | Facts found | paid per row, free on the org's own model key | fit word (ICP, Not ICP, Unclear), persona, seniority, the reason, and the offered outputs; numbered rules that stop at the first match and return the rule number beside the verdict |
| Output columns | extraction columns on the agent's outputs a gate, a write or a person reads | | free | |
| Phone eligible | formula on fit, size, seniority, persona | | free | the yes or no a person can read before the expensive step |
| Result | formula | | free | adds ICP, Not ICP, Unclear |

**Depth 3, write and route and alert.** The owner, the task and the alert are proposed from the rules: run them on a small slice first.

| Field | Action | Gate | Cost | Purpose |
|---|---|---|---|---|
| Company | on the account table: `hubspot_lookup_object` on domain, `hubspot_create_object` gated on its `isNotFound` and carrying every property the update writes, `hubspot_update_object` gated on its `isFound`, both with `ignoreBlanks: true`, then an Effective ID formula merging the two ids | Name check = Match or Not checked, AND domain | free | custom properties only; the CRM's own description stays |
| Enum values | formulas joined to the portal's option lists, read with `resolve_action_options` on the write's `fieldMapping` | | free | one wrong token refuses the whole payload; send empty rather than a guess. An option list typed into a prompt drifts from the portal's and fails writes |
| Contact | `hubspot_update_object` by the imported record id, with `associateWithObject` pointing at the account's Effective ID and `addToList` for the static list the team's segment reads, in the same call. In the webhook recipe the second CRM check gates it instead: update on its `isFound`, `hubspot_create_object` on its `isNotFound` with every property the update writes | merged email AND not Blocked | free | fit, persona, seniority, reason as properties. The gate is identity, never the company write, so a failed company write leaves the contact written and Association pending as a word on the row for a reconciliation re-run |
| Owner | formula: account owner if the account is in play, else the agreed rule | | free | never a hardcoded id; territory or turns: a small routing table read with `lookup_single_record`; turns from a formula on a stable id of the row, never a counter or a model call |
| Already logged | `hubspot_get_engagements` on the contact plus a formula on the arrival key | | free | one note and one task per arrival |
| Note and task | `hubspot_create_engagement`, a note, and a task on the owner (`hubspot_owner_id` from the Owner column, the due date in `hs_timestamp`) only when the Alert answer includes the task | Fit = ICP AND not Already logged | free | the specifics in the body |
| Alert | `slack_send_message_to_channel` to the owner, only when the Alert answer includes Slack | a helper saying the task was created this cycle; with no task, a helper saying the contact was written this cycle AND Fit = ICP | free | after the record, never instead of it; the helper, not the create's own state, so a repaired create still alerts |
| Result | formula | | free | adds Routed, No owner |

**Depth 4, the mobile.** `waterfall_phone_enrichment` gated on Phone eligible AND the CRM's own phone empty, read by content, AND first AND last AND company AND the LinkedIn URL (first name, last name and company are required inputs; the LinkedIn URL improves the match). Paid per success, free on the org's own provider keys. Not every attempt answers, so the price per lead is below the price per success, and it is still most of the bill. Never gate it only on "has no phone", which feeds every contact without a phone into the chain.

**Depth 5, the committee.** When the signup is a user, not the buyer, at a company that fits: `li_find_people_at_company` per role with a cap (`maxLeadsPerCompany`), writing into a committee table through its own `destinationListId`, an employer check against the account before anything is spent on the person (the finder can return people who now work elsewhere), then the people chain (`chain-people.md`, chain A of Person and company enrichment) from the first CRM check. Found rows already carry the LinkedIn URL, headline, role and company: add no "find LinkedIn profile" step. Cost shape: the search paid per person found at the cap, then the profile per person and the seat call where it is an agent, on top of the signup.

| Field | Action | Gate | Cost | Purpose |
|---|---|---|---|---|
| Qualified signup | on the account table: `lookup_multiple_records` into the contacts table on the domain, returning Fit and the persona, plus a formula on the records | | free | Yes when a signup at this company came back ICP and none has one of the agreed roles as its persona (depth 2's persona list names the agreed roles, or this test cannot see a buyer). It reads the signups after depth 2 has judged them; a lookup that ran before that reads No and spends nothing |
| Find people, one field per role | on the account table: `li_find_people_at_company`, `destinationListId` the committee table, the role's titles in `currentJobTitles`, the cap in `maxLeadsPerCompany` (1 to 10); leave `useOwnAPI` out so the action picks a connected LinkedIn account with Sales Navigator when the org has one | Qualified signup = Yes AND Name check = Match or Not checked AND page not empty AND not Blocked AND Account status not in play | paid per person found, less through a connected LinkedIn account with Sales Navigator (read `creditCost`), nothing when it finds nobody | an exclusion is the same list's `{ "value": ..., "excluded": true }`; the cap is per field, so the roles multiply it; in a non-English market the list carries the local spellings too. Read the role lists against each other before the first run: a title in two lists is a duplicate human paid for twice. Never put a Send to Table after it: it writes its own rows (First Name, Last Name, Full Name, Role, LinkedIn URL, Company, Company LinkedIn URL) and upserts on the person's LinkedIn id |
| Account row | on the committee table: `lookup_single_record` into the account table on the company LinkedIn URL, then the domain | | free | the account name for the employer check, the Effective ID for the write; the account row keeps one spelling of the company page, or the lookup misses |
| Employer check | a formula normalising both company names with the legal suffixes stripped, and `custom_ai_agent` only on a mismatch | | free, then paid per row on a mismatch | Mismatch blocks the write; it does not silence the row |
| Seat | the seat call: a formula, or `custom_ai_agent` with web search off, the title against the agreed roles | title not empty AND Employer check = Match | free as a formula, or paid per row, free on the org's own model key | the role and the function; where `searchRelaxed` is true in the search's fullValue, the title filter was ignored and the rows came from the whole company, so they are not written until this call has read them |

The people chain runs on rows with a seat and a matching employer. The write is depth 3's Contact row on the committee table, the update on the second CRM check's `isFound` and the create on its `isNotFound`, as in the webhook recipe, with `associateWithObject` pointing at the account's Effective ID. This table never creates a company. Switch `autoRunOnNewRow` on for the committee table once the first one-row search has created its columns, so new rows move on.

Offers on connected tools: hand the qualified lead to a sequencer campaign; pause the campaign when the lead converts or replies, with a campaign table joined on an id instead of a list in a prompt; a weekly coverage count for the owner.

### A webhook from a form, a product or a system

Recipe: A webhook from a form, a product or a system.
Use case: Inbound enrichment.
When to use: the lead is not in the CRM yet, or the destination is not a CRM at all.
Continues in: the CRM record recipe, depth 1 from its Domain row onward, then depths 2 and 3.

The lead is not in the CRM yet, or the destination is not a CRM at all. What changes against the CRM record recipe: the identity step does most of the work, because a form or a product hands over an email and little else. The CRM check runs twice (the CRM know-how, "Check the CRM twice"), on what arrived and on the merged email, with OR groups, and the create runs only after the second: the update gated on the second check's `isFound`, the create on its `isNotFound`, never a contact created without an email. A verification step, where the team has a keyless validator, runs first over `baseloop_send_http_request` and is proved on one row that returns its negative answer. The destination can be a system with an endpoint instead of a CRM: then an output table in that system's shape, and one HTTP post per row, keyed so a re-run posts the difference. Two event types on one webhook (a signup and an invited user) are two shapes: one intake table each, or a source column and a gate per shape. Swap the intake paths and the posted field names and the middle of this chain is unchanged, which is why the same chain answers "our leads sit in a warehouse" and "our leads come from our app".

| Field | Action | Gate | Cost | Purpose |
|---|---|---|---|---|
| The payload | a webhook source, `autoRunOnNewRow` on (the plan must include webhooks: `sourceCapabilities.webhook`) | | free | one field per posted key the chain reads; the raw body kept |
| Event shape | formula on the keys present | | free | signup, invited user, other: the thin shape drops the ids |
| Job id, requester, date | formulas from the payload | | free | a request that arrives as a job carries them on every row, so the destination can join the batch back |
| Verification | the sender's own verdict on the payload, read into a column; a keyless checker over `baseloop_send_http_request` where one exists, with an extraction column on the body's own status key | email not empty | free | the states that mean go, all named; proved on one row that returns its negative answer |
| Shared mailbox | formula: neither name token appears in the local part | | free | flagged before a paid step reads it |
| Name order | formula on the country | | free | in China, Japan, Korea, Taiwan and Vietnam the first token can be the family name |
| First CRM check | `hubspot_lookup_object` on OR groups: the email; first, last and domain; the LinkedIn URL | email OR (first AND last) | free | on what arrived, before any spend |
| The chain | the CRM record recipe, depth 1 from Domain onward, then depths 2 and 3 | | | |
| Second CRM check | `hubspot_lookup_object` on the same groups plus the merged email | merged email OR LinkedIn URL | free | the create runs only after this |
| Output row | formulas in the destination's shape | the destination is not a CRM | free | what the next arrival is checked against, so the memory is what was delivered, not what was attempted |
| Post | `baseloop_send_http_request` to an endpoint that needs no credential in the call: a signed URL the destination issued, or an automation tool's own inbound hook | Output row complete AND not already posted | free | one post per row, keyed; an error status fails the cell and reads as a word, never as delivered. An endpoint that wants a key in a header is called only with the user's consent, since the key is readable from the field config; otherwise the destination takes the rows from a view (the app exports a view as CSV) |

The parts worth copying: the gather-then-judge split with a helper between; the seller profile in the system prompt with competitors in three tiers; the three-source identity cascade each gated on the cheaper miss; the label and custom-value pair for a fixed CRM enum; a formula that returns empty when the destination already holds the value; a campaign table joined on an id for the pause loop; one free `lookup_single_record` that carries every column the company leg computed onto the person's row. And the traps: a status formula that tests emptiness miscounts an errored cell, because an errored cell is not empty; a prompt whose no-match branch sets the matched label reads "matched" on every row; a phone write that sends the whole waterfall object instead of the phone.

### A referral from a partner

Recipe: A referral from a partner.
Use case: Inbound enrichment.
When to use: a partner sends a list of their clients with the partner's own client id.
Continues in: no depth. It ends at its own Result.

A partner sends a list of their clients with the partner's own client id. The job is to match each referral to a company the CRM already holds, or say honestly that it does not. Proposed from the rules: run it on a small slice first.

| Field | Action | Gate | Cost | Purpose |
|---|---|---|---|---|
| The referral | a file the user uploads in the app, or a webhook source the partner posts to | | free | the partner's name and their id, cleaned in a formula |
| Memory key | formula: partner plus id | | free | |
| Crosswalk | `lookup_single_record` into the crosswalk table on the memory key | | free | a repeat referral matched for free |
| CRM by id | `hubspot_lookup_object` on the property made for the partner's key | Crosswalk empty | free | never a free-text field the CRM already uses for something else |
| CRM by email | `hubspot_lookup_object` on the contact email | still unmatched | free | |
| How matched | formula | | free | Memory, Id, Email, Unresolved: one word |
| Identity | `reverse_email_lookup` | Unresolved | paid on a match | only unresolved rows pay |
| Candidate pick | `custom_ai_agent`, web search off, over the CRM's candidate companies | Unresolved AND candidates exist | paid per row | a confidence word and a reason; declining is right when nothing confirms the match, name similarity alone is never enough, and the first candidate is not the default |
| Write the memory | `send_to_table` into the crosswalk | confidence = High | free | how it was decided, when, the confidence |
| Attach the contact | `hubspot_update_object` with `associateWithObject` | confidence = High | free | |
| Review | a view on Medium | | free | writes nothing |
| Result | formula | | free | Matched, Review, Unresolved |

Medium passes neither the memory write nor the CRM write. A wrong high match is permanent, so the high ones are sampled by hand before the crosswalk is trusted, because a judge can take "the city is close" or a marketing note as evidence. The crosswalk is the pattern to keep for any recurring inbound where the same account arrives under a different spelling: one row per source and identifier, the CRM id, how it was decided, when, and the confidence.

## 7. The next depth

When a depth is planned, end the plan (and the build report) with one line naming at most three next depths, deepest first, in this use case's order: identify and enrich, qualify, write and route and alert, the mobile, the committee. Name the table, the source, the records and the work in that line, so it can start a new plan on its own.

After depth 1, the offers are the write, the owner and the task (depth 3), then the fit word (depth 2), then the schedule check on the source. After depth 3, they are the committee at the company when the signup was a user (depth 5), then the follow-up sequence (a LinkedIn sequence in Baseloop, or the email sequencer) and the pause loop, then the mobile on qualified buyers. Offer, never assume, and never build the next depth because it seemed obvious.
