# ABM

Read `rules-build.md`, `area-crm.md` and `rules-delivery.md` when building these workflows. Use live action schemas for inputs, access and billing; the host owns questions, approvals and sample sizes.

## Contents

- 1. The job
- 2. Where ABM stops
- 3. Taking the request
- 4. What changes for ABM
- 5. The sequence, and the delivery
- 6. The three recipes
- 7. Offering the next depth

## 1. The job

A team picks the accounts it wants this quarter, by name. The question is not who to target, it is who to talk to at each one. Several people decide together, so the output is a committee per account: a person in each seat the deal needs, in the CRM, associated to the account, with the campaign on the record and the seats nobody filled named out loud. Everything is in bulk, and the work has a start and an end. The list is the campaign. When the campaign closes, the searching and the enrichment close with it.

How users say it: "we have fifty target accounts, who do we talk to at each?", "get me the whole buying committee at these thirty companies", "we have contacts at half of them and nothing at the rest", "which roles are we missing per account?". What they want back, per account: a person in each seat, with a verified work email, in the CRM and attached to the account, tagged with the campaign; then the seats still empty, named; then the mobiles for the ones who get called. What kills it: the same person twice, once from the CRM and once from the search; a contact created loose, with no account on it; a search that kept running after the campaign ended and kept spending; a list of thousands of people that never left the tool.

## 2. Where ABM stops

- **Prospecting**, "The right people at a company list" in `prospecting-recipes.md`, is one rep, a handful of companies, a list. Chain B (a list of companies, then the people at them) and chain A (a person completed to a verified email) are written in `use-case-prospecting.md` and cited here, never rewritten. When a recipe below cites a chain, read that file as an extra read this turn: `use-case-prospecting.md`.
- **Outbound** is many accounts and one or two personas, starting from a description of who. ABM is the account list, a persona per role, into the CRM, per campaign. A workspace named for outbound that fills five roles per account is ABM by shape.
- **TAM sourcing** qualifies. An account on the list is in; a list that has to be qualified first is TAM sourcing feeding this.
- **CRM enrichment** 1.5 owns buying role and department on the contact; ABM reads that output to select for the account. The whole CRM on a schedule is CRM enrichment; on request, per record, from a CRM flag is Prospecting.
- **Signals** watches the accounts while the campaign runs. **Account research** 10.1 puts account-level facts on the account, once, not once per committee member. **Rep assist** 11.2 writes the pre-call brief per committee member.

## 3. Taking the request

The shared rules set the order: confirmed company context, input and connections. What ABM adds at each step:

1. **The profile names the seats.** Who buys, who signs, who influences: the committee is the whole recipe and it cannot be invented.
2. **Check what is connected**: the CRM, the LinkedIn account, which makes the finder cheaper, the email and phone keys, the sequencer and Slack for the offers.
3. **Read the list by its values**: which accounts, and whether the rows carry a company page, a domain or only a name.

Use confirmed answers first. These topics identify missing requirements; the host decides the question format and approval flow. Do not silently default a material unresolved requirement.

| Rank | Question | What it decides | Default when it ships unasked |
|---|---|---|---|
| 1 | What is the committee? | The seats, in their words, one role per seat, and the cap per seat: three or four seats at one to three people each is what the captured builds run. Which seat is the champion and which one signs, because they get different treatment later. The total to select per account, the function priorities, the seniority tie-break, any difference by segment. The search cap and the number handed to the rep are separate choices | Never defaulted; this is the card's first question |
| 2 | When does the campaign start and end? | A name, a start date and an end date, on every row. Everything paid gates on the window | The end of the quarter |
| 3 | Do you already have contacts at these accounts, and how stale are they? | The CRM's own contacts are free and a found person is paid, so the existing ones are read and seated first. A CRM contact at a named account is often someone who left, which decides whether the position check is base or an offer | Read first; position check as base where the contacts are older than a year |
| 4 | What must not be touched? | The leave-alone test on the account (customer, open deal, owner, contacted recently, read back with the portal's own values) and the claim rule on the person when reps own contacts | Customers and open deals left alone; no claim rule |
| 5 | Which accounts, and where is the list? | A CSV, a CRM view or list, or a company table already in the workspace. The list is theirs; qualification is not part of this job | The list as supplied |
| 6 | Should weak buyer coverage open an influencer search? | Whether a capped search per agreed influencer function runs where the buyer seats came back thin, and the coverage threshold that opens it | Not built; offered when the coverage word lands |
| 7 | Where does it land, and who owns each account? | The CRM is the default and the account owner is who hears about it; a sequencer and Slack are offers | The CRM, the account owner |

## 4. What changes for ABM

**The account is given, so coverage is the job.** Nothing here qualifies a company. Every paid step exists to fill a seat, and the measure of the build is not how many people it found, it is how many accounts have every seat filled. So the verdict lives on the account, not on the person.

**A seat is one search with its own cap.** One `li_find_people_at_company` field per seat, the titles as items on its title list and an exclusion the same item toggled to exclude, the cap in `maxLeadsPerCompany` (at most ten). The cap is per field, so four seats at three people each is up to twelve people per account and the bill multiplies with it. Both large captured builds run exactly that shape, and one ran it with the connected-account flag off, paying double for every person. The action upserts on the person's LinkedIn id inside its destination, so two seats finding the same person land once, which is one more reason for one people table.

**The free stream runs before the paid one.** The CRM's contacts at the account cost nothing; the search costs per person found. So the existing contacts are read and seated first, and each search is gated on its seat still being empty. Run the other way round, the build pays to find someone the CRM already holds.

**One people table for both streams, with the key on before the full run.** An existing contact and a found person are the same human often enough to matter, and a formula cannot see other rows. Run the send on one row, which creates the columns, then switch `set_auto_dedupe` on the LinkedIn URL column it created (keep oldest) before the full run: it also runs over rows already there, and the rows it removes do not go to the trash, so it is set while the table holds only that row and never changed on a table that has run. Two people tables cannot answer "is this person already ours".

**Classify the person, then select for the account.** CRM enrichment 1.5 owns buying role and department. Here those labels feed a complete eligible roster per account, ranked by the agreed function priorities, segment and seniority, with a stable person key breaking ties. Return Selected, Bench or Selection pending. A missing, truncated or misaligned roster is pending, never automatic selection. Refresh the selection after the candidate searches finish, because a ranking over the first arrivals cannot enforce the final account cap. Paid contact lookups and handoffs read Selected; the bench is a view on the same table.

**The campaign has an end, and the end is a column.** A search left on auto-update outlives the campaign and keeps paying, silently, because nothing on the row says the window closed. The campaign name, the start and the end sit on every account row and travel to the people rows; every paid step on both tables reads a Campaign open word computed from the window against a date that recomputes each cycle, and the free steps keep running so a closed campaign still reads correctly. On close, the word flips and the searches stop themselves. Name the artefacts for the window too, so somebody opening the workspace months later sees that the list closed in April without reading a formula. A word on the row cannot stop a scheduled source that runs outside the table, so closing the campaign is its own step with an owner and a date: the scheduled sources switched off, and Auto-update dependents switched off on the tables whose search columns it drives, in the same pass.

**The employer check is a formula first and an agent on doubt.** A person found on LinkedIn states their own employer, and it is not always the account. Normalise both names in a formula, strip the legal suffixes, and send only the mismatches to an agent. One captured build did this and spent a few dozen agent calls instead of thousands.

**A profile beats a research call for what a profile owns.** Where both can fill the title, the employer or the URL, the enrichment's value wins over research. One captured row wrote "Chief Technology Officer" from research over "VP GTM Operations" from the profile, because the merge preferred the researched column.

**Match back on one spelling of the account key.** People come back stating their own employer, so the people table finds its account by the company LinkedIn URL, then the LinkedIn company id, then the domain. Keep one canonical spelling of that URL on the account row: one build needed two lookups and two merge columns because the same company URL existed in two spellings.

**Nothing found is written back to the account.** An account where no seat could be filled is a result the owner needs, not a silence. One captured build writes it as a CRM note on more than a thousand companies, and that is the right instinct. The empty-account note is written only where every seat search actually ran without erroring; a throttled search is reported to the owner as pending, never as an account with nobody at it.

**Do not build the people leg before the write is agreed.** One captured people table holds a hundred and fifty people with their profiles, emails and phones, and zero contacts in the CRM, because both write fields were switched off and never run. Every credit there bought a row nobody outside the tool can see.

## 5. The sequence, and the delivery

The accounts arrive and the campaign window goes on every row. The company page is resolved and proved, because a guessed slug points paid work at the wrong company: Prospecting chain B depth 1, cited. Then the free stream: the contacts the CRM already holds at the account, several not one, fanned into the people table with their record ids. Then the seats: one search per seat still empty after the free stream, capped, gated on the campaign being open and the page being proved. A seat that comes back empty gets one web-search call that reads the seat columns and fills only what is missing.

On the people table the chain forks once, on where the row came from, and never again. An existing contact arrives with a record id and is re-read live, then position checked. A found person arrives complete and is checked for employer. Both then run the same steps: the seat and department, the first CRM check, selection against the account roster, then the email for selected people who need it. Classification, selection and contactability stay separate states. Then the writes, with the account's id, which the accounts table produced. Then the mobiles, only where they will be called. Then the account's own word: which seats are covered, which are missing. Then the extra facts, on the people who survived.

**Delivery** is the CRM, associated: contacts created or updated and attached to the account record, with the campaign name on the contact as a property or a list membership, appended and never overwritten. Companies are created from the accounts table, once, never from the people table. The account record carries the coverage word, the missing seats, and a dated note keyed on the campaign so a re-run writes nothing twice; this is what the account owner reads. Offers: a sequencer campaign per account, and Slack to the account owner. Baseloop hands the records over. It does not send.

## 6. The three recipes

Two entry points into one campaign, and a third that hands the finished committee to a channel. Depth 1 is the base. Each next depth adds on the one before, in the order a team asks for it: complete the committee, put it in the CRM linked to the account, the mobiles, the committee view, the extra facts. Offered in that order, built on yes. A chat started from a page recipe has already answered the entry point and the depth.

**Table count.** Two. The campaign accounts table, and one people table that both streams write into, with auto-dedupe on the person's LinkedIn URL (keep oldest) switched on after a one-row send and before the full run. No third table for the net-new stream by default: a user who names the tables they want gets those, told once that the roster lookup and the LinkedIn URL dedupe work inside one table, so a person present in both is ranked and capped by each table on its own and deduplicated by neither; only the CRM lookup before create or update still catches the duplicate.

Cost below is shape only. Read the figure from `creditCost` on `get_action_schema` at build time (a saved field: `get_table_schema` with `fieldId`); `cost-estimation.md` says what each action bills, never how much.

### 6.1 Existing contacts at the accounts

No captured build runs this stream; it is written from the rules and from one outside build. The rows arrive with a record id, so there is no identity step; the CRM record is re-read live because the import's copy is a snapshot; the position check comes before any paid lookup, because a mobile for someone who left is the most expensive credit in the catalogue spent on nothing; and the write is an update, not a create, on almost every row. Taking the request adds two questions: how stale the contacts on these accounts are, which decides whether the position check is base or an offer, and what the team does with a leaver, which is a different sales conversation and never a silent skip.

**Depth 1, complete the committee.** The roles are also a tag written onto the contacts the CRM already holds, not only seats to search for: one captured build tags champions, influencers and economic buyers on its existing contacts so reps filter on the role in the CRM, and the recipe reads the tag on a re-run to know which seat is empty. On the accounts table, the rows both streams share and this stream's own:

| Field | Action | Gate | Cost | Purpose |
|---|---|---|---|---|
| The campaign list | text, `hubspot_companies_criteria_import` or `hubspot_companies_list_import`, or a file | | free | the accounts the team named, with the campaign name, start and end on every row |
| Campaign open | formula on the window against a per-row date that recomputes | | free | Open or Closed. The word every paid step below reads |
| Company page, profile, Account check, Company name, Domain | Prospecting chain B depth 1, cited | | paid per row, then paid on success | resolve and prove the LinkedIn company page; a slug cannot be derived from a name |
| Account status | formula on the portal's own values | | free | the leave-alone word: customer, open deal, owner, contacted recently |
| Contacts at the account | `hubspot_lookup_object` on contacts by the associated company id, limit above one | account record id | free | a free step, so it keeps running after the window closes and the final coverage word is never stale; every contact the CRM already holds here, several not one |
| Send existing contacts | `send_to_table`, `send_for_each_item` mode, `sourceArrayPath` the lookup's `results`, `sourceItemKey` the contact record id | at least one contact | free | one row per existing contact into the people table; the key makes a re-run update the same row |
| Seat covered before the search | formula per seat, reading the existing contacts by title | | free | the free stream's coverage, so the paid search in 6.2 runs only on what is empty |
| Result | formula off a helper | | free | Committee found, Partly found, No people found, Account left alone, Campaign closed, Pending |

On the people table:

| Field | Action | Gate | Cost | Purpose |
|---|---|---|---|---|
| Input | the input field both senders write into | | free | 6.1 rows arrive with the CRM record id and the CRM's fields; 6.2 rows arrive complete from LinkedIn |
| Source | formula | | free | Existing or Net new. The only fork |
| Account row | `lookup_single_record` into the accounts table on the company LinkedIn URL, then the company id, then the domain | | free | pulls the account name, domain, CRM company id, campaign and window across |
| Live contact record | `hubspot_lookup_object` by record id | Source = Existing | free | the CRM's current values; the imported copy is stale by definition |
| Identity repair | Prospecting chain A depth 1, cited | an essential still missing after the live read, on either source | paid per row | name parts, LinkedIn URL, domain. A CRM row usually lacks the LinkedIn URL the position check needs, so this runs before it; a row from LinkedIn arrives complete and never reaches it |
| Position check | `enrich_contact`, then a formula against the account's name | Campaign open AND LinkedIn URL not empty | paid on success | a CRM contact at a named account has often left. A leaver stops here with the word on the row. Fallback after two identical failures on valid rows: `custom_ai_agent` with web search for the current position |
| Seat and department | CRM enrichment 1.5's classification, cited | title not empty | free, or paid per row | separate buying role and function; an inferred persona stays distinguishable from a relationship Sales confirmed |
| Already in the CRM (first check) | `hubspot_lookup_object` on OR groups: first, last and company; first, last and domain; the LinkedIn URL | (first AND last) OR LinkedIn URL | free | free, and it supplies the email the CRM already holds |
| Account roster and selection | `lookup_multiple_records` of eligible candidates by account, then rank and cap in a formula | lookup after the candidate searches complete; the formula always computes | free | an incomplete roster gives Selection pending, never Selected; priorities and tie-breaks come from the request, not arrival order |
| Work email | `waterfall_email_enrichment`, `settings.verifyCatchAll` on BetterContact's step when it runs on the customer's own key | Campaign open AND Selected AND known empty AND first AND last AND (company OR domain) | an own-key run, else paid on success | classification and selection do not depend on this lookup |
| Deliverability, merged columns | a data extraction field, then formulas one per field | | free | input first, then the profile for what a profile owns, then the research |
| Result | formula off a helper | | free | Done, No email, Bench, Selection pending, Left the company, Not a seat, Wrong employer, Campaign closed, Pending |

**Depth 2, put it in the CRM linked to the account.** On the people table. The account already exists or was created once on the accounts table; this table never creates a company.

| Field | Action | Gate | Cost | Purpose |
|---|---|---|---|---|
| Already in the CRM (second check) | `hubspot_lookup_object`, the same OR groups plus the merged email | merged email OR LinkedIn URL | free | four groups, always. The merged email did not exist at the first check |
| Several matches | a data extraction field counting the lookup's `results`, on a lookup whose limit is above one | | free | the cell reads Found whether one or five matched, so the count is the only way to see several. Several stops the write |
| CRM company id | formula: the account row's id | | free | pulled through the account lookup, never created here |
| Update contact | `hubspot_update_object`, ignore blanks on, the association to the account | Selected AND found AND not Several | free | the role, the campaign and the email where the merged email exists; a role-only update on an existing contact follows CRM enrichment 1.5 and does not wait for an email, which ignore blanks makes safe |
| Create contact | `hubspot_create_object` with the association to the company id | Selected AND not found AND merged email AND Campaign open AND not Several | free | never without the second check |
| Campaign on the record | property write or list add | written | free | the campaign name appended, never overwritten |
| Result | formula | | free | adds Written, Several matches, Duplicate email |

A refused email is a duplicate found, not an error: the other record id goes on the row, the rest is written without the email, and a person decides the merge.

**Depth 3, the mobiles.** Prospecting chain A depth 3, cited, with two things specific to a campaign: the gate carries Campaign open AND Selected, so only the seats that get called are paid for, and only after a verified email; and the write goes to the mobile property, never the phone property. Mobile already known is read by content: a switchboard number, a do-not-call placeholder and a formatted blank are none of them a mobile.

**Depth 4, the committee view.** Back on the accounts table, after the people table has run. This is the word the account owner reads, and the only place that can answer which accounts are covered. Read the existing role counts from the CRM where it owns them, and show the selected candidates by role and department alongside. Count distinct people and keep candidate, selected and written counts separate: selecting an influencer does not fill a missing economic-buyer seat. The captured build proves the count-and-summary step; the complete coverage write-back and the recurring refill are written from the rules.

| Field | Action | Gate | Cost | Purpose |
|---|---|---|---|---|
| People at this account | `lookup_multiple_records` into the people table on the company LinkedIn URL, limit above one | | free | the seats and the emails come back as the count and the values |
| Seat state | formulas, one per seat | | free | Covered, Covered but no email, Missing, Not checked |
| Coverage | formula | | free | Complete, Partial, None. One word per account |
| Missing seats | formula | | free | the roles named, for the rep now and for the next run |
| Already reported | `hubspot_get_engagements` on the company plus a formula on the campaign key | | free | keyed on the campaign, so a re-run writes nothing twice |
| Coverage on the account | `hubspot_update_object` for the word, `hubspot_create_engagement` for the dated note | Coverage computed AND not Already reported | free | a property holds the state, a note holds what was found |
| Result | formula | | free | Complete, Partial, No people found, Campaign closed |

**Depth 5, the extra facts.** Prospecting chain A depth 4, cited: one `custom_ai_agent` call with several fixed outputs, gated on a person who has an email and a seat, so nothing is researched for someone who cannot be contacted. Account-level facts belong on the account, once: Account research 10.1, cited. For a committee the named set to offer is what each seat owns, what they said publicly about the problem, and the tool in use that the seller sells against; the team cuts it. The same call can write the person's brief as a dated note on the contact. On a campaign that re-runs, the account carries the date its seats were last searched and the searches gate on it, or every cycle pays again for the same committee.

What the captured stream shows, and what this entry changes: the full name handed to the phone step was the raw first plus last, not the merged last name, so exactly the rows the repair had fixed went into the paid step incomplete. Every step reads the merged column or the repair was pointless. And the stream never met the net-new stream, so the same person could be worked twice.

### 6.2 Net-new per persona

"The right people at a company list" in `prospecting-recipes.md` is the seed: the same accounts-plus-people shape, one rep, no campaign and no CRM ownership. Taking the request adds the seats and the caps, because the search is priced per person found and both answers change the bill. What is specific: the search is per seat and gated on that seat being empty; the found person states their own employer, so the employer check runs before the write; the fallback is a web-search call for a seat LinkedIn could not fill, and it reads the seat columns so it does not refill a seat that is done.

**Depth 1, what this stream adds on the accounts table**, after 6.1's shared rows:

| Field | Action | Gate | Cost | Purpose |
|---|---|---|---|---|
| Find people, one field per seat | `li_find_people_at_company` into the people table as its `destinationListId`, the cap per seat in `maxLeadsPerCompany` | Campaign open AND Account check = Verified AND page not empty AND that seat not covered | paid per person found, less on the customer's own LinkedIn account | titles as items on the title list, an exclusion the same item toggled to exclude; the cap is per field, so the seats multiply it; in a non-English market the list carries the local spellings too. The seat lists are read against each other before the first run: a title in two lists is a duplicate human paid for twice |
| Found count per seat | the search's own total, one column each | | free | the count depth 4 reads without opening the people table |
| Influencer fallback (offered) | a capped search per agreed influencer function into the same people table | Campaign open AND account eligible AND the buyer searches complete AND usable coverage below the agreed threshold | as the find step | broadens the roles only where needed; a search error stays pending, and an influencer does not satisfy a missing buyer seat |
| Seat fallback | `custom_ai_agent` with web search, `outputFormat: "jsonSchema"`, a `contacts` array | Campaign open AND a seat still empty after the searches (not found OR error) | paid per row | reads the seat columns and fills only the empty ones; the empty answer spelled once; both states in the condition, because a provider error never sets not found |
| Send fallback people | `send_to_table`, `send_for_each_item` over the array, `sourceItemKey` the profile URL, which the schema makes required | the array is not empty and is not the literal `[]` | free | verified before they are sent: one check rejects a former employer, a same-name collision and anything that is not a profile URL, and returns nothing when none pass |

On the people table, 6.2 rows take 6.1's chain with one row of their own: **Employer check**, a formula normalising both company names with the legal suffixes stripped, and `custom_ai_agent` only on a mismatch. Mismatch blocks the write; it does not silence the row. A seat can also be gated on another seat having found nobody, where one role stands in for another at a smaller company. A failed or unfinished buyer search is Search pending, not proof of weak coverage. A cap of three returns fewer than three per account where LinkedIn finds anybody, which is the number to cost with.

What the builds proved. One build with three seats per account, gated on the account's tier and a proved company page, found people at most accounts and ran the web fallback on the accounts LinkedIn returned nobody for; on the people table the seat classifier matched nearly everyone to one of ten named seats, the employer check ran as a formula first and sent a few dozen rows to an agent instead of thousands, the email waterfall ran on the customer's own key at no credit, and thousands of contacts were updated or created with the association. Its one gap was the CRM match, one rule on the email, where the rules ask for OR groups and a second check. Another build ran seven searches per account, three champion seats that always run plus a budget-holder search picked by the segment, and created or updated thousands of contacts, each associated to the company; its own-account flag was off while three LinkedIn accounts sat in the config, so every person cost double, and it writes a note on every account where nobody was found, which is the committee view in its earliest form. The same leg built four more times elsewhere shows the failures worth naming: a people table with a hundred and fifty people and zero CRM writes because both write fields were off; ten find-people fields on one table, a live set and a superseded set, both pointed at the same destination; and a second people source run ungated against the first, so both were paid for on the same accounts. What none of them establish is a campaign with an end, one people table with a cross-stream key, and a complete coverage word written onto the CRM account: this entry adds those from the rules.

### 6.3 The audience for a channel play

The same target list, a different handoff. The committee is already in the CRM from 6.1 and 6.2. This recipe does not find anybody new: it makes the accounts and the people on the list matchable by an ad platform, and hands them over as a CRM static list the ad platform syncs. The sequencer sends; here the ad platform serves. Baseloop does neither. Two more channels take the same chain with their own field set, handed over as a view in the tool's import shape because no native integration exists, or posted over `baseloop_send_http_request` with the tool's key in an HTTP API account where the tool has an API: a landing-page tool (the logo, the company facts and the right person per account) and a direct-mail house (a verified office address and the recipient).

**Taking the request** adds four questions. Which platform, and which one first: the platform decides the columns and most of the bill, so never build for three at once; build the one they are running this quarter, and confirm each platform's own key spec before quoting it. A person on one platform costs an email or a profile URL; on another it costs a phone, which is the most expensive credit in the catalogue where the CRM has none; an account audience costs almost nothing. The key sets the captured templates assert: one platform matches a person on first and last name, one of a work email, a personal email or the profile URL, and a country; another the same with a phone and a country; a third the same with a country code. Account audience or person audience: different jobs, and a team that only wants air cover over the list needs the first one and should not be sold the second. Who must never be in an ad audience: customers, employees, competitors, anyone who opted out, anyone a rep has claimed, read back from the portal's own values, asked before the plan and never an offer. Does the CRM already sync lists to the ad account: the handoff is a static list and nothing else, and a portal with no connected ad account ends in a list nobody collects.

**Table count.** Two, and they are the two ABM already has: the account audience is columns on the campaign accounts table, the person audience is columns on the people table. A table holding a filtered copy of the people who happen to be ready is a filter on a live table, and it leaves every earlier row behind. Every paid step reads the same Campaign open word. A user who asks for separate tables gets them, told once what the filter would have kept.

**Depth 1, the account audience.** On the accounts table, after ABM depth 1. Everything free except one enrichment, and it is the cheapest thing in this entry.

| Field | Action | Gate | Cost | Purpose |
|---|---|---|---|---|
| Suppressed | formula on the portal's own values | | free | Customer, Employee, Opted out, Do not touch, or empty. The word that blocks the add |
| Company page proved | Prospecting chain B depth 1, cited | | paid on success | already on the account row from ABM depth 1 |
| Name check | formula comparing the enrichment's returned name to the CRM's | | free | one captured row held three names for one company and said nothing |
| Domain, Company name | formulas, one merge per field | | free | the CRM's value first, then what the enrichment returned |
| Location parsed | one shared `custom_ai_agent`: city, state, state code, country, country code | a location exists AND any part is missing | paid per row | one step reused by every table in the workspace, not a copy per table |
| Country code, State code | `lookup_single_record` into a codes table, or the list inline in a formula | | free | a fixed published list is a join, never a model's answer |
| Account audience ready | formula on the platform's key list | | free | the specific keys, named. Not "has a name or a domain" |
| Result | formula off a helper | | free | In audience, Missing domain, Missing page, Suppressed, Campaign closed, Pending |
| Add to the audience list | `hubspot_update_object` with the list add, ignore blanks on | ready AND not Suppressed AND Added on empty | free | one call patches the properties and adds the record to the static list; a property delta gates the property update, never the membership, or an account whose keys were already complete never joins |
| Added on | formula off the list add, as a trigger only | | free | the delivery record. A re-run compares instead of rewriting; each HubSpot import recomputes it, so read it as filled or empty, not as a date |

**Depth 2, the person audience on one platform.** On the people table, after ABM depth 2. The committee is already there with a record id, so nothing is created and nobody new is found. Suppressed is pulled through the account lookup plus the person's own opt-out. Match keys missing is the free check that decides every spend below, and it goes here, not at the end. The profile URL counts only where it contains `/in/`; where the platform matches on it and it is empty, `custom_ai_agent` with web search finds it, then `enrich_contact` fills names and location where an essential is still missing. The write reads the merged first, last and country, never the enrichment's raw columns. Then Person audience ready, one formula per platform, Result (In audience, No match key, No country, Suppressed, Campaign closed, Pending), the list add, and Added on.

**Depth 3, buy the missing match key.** Only the gap, only on the platform that needs it, only inside the window. This is where the whole bill is: `waterfall_phone_enrichment` gated on Campaign open AND the platform matches on a phone AND no email match key AND the CRM's mobile empty by content AND first AND last AND company; on one captured platform it was nearly the entire bill. A personal address from `find_personal_emails` is the last resort where no other key exists and the profile URL is known, and it never goes in the primary email property: the additional-emails property, always.

**Depth 4, the second platform.** Offered only after the first one is running and the match rate is known. Adds the columns the second platform matches on, from the same shared location parser with extra outputs on, never a second table and never a second parser: one platform wants codes where another takes names, and that is the entire difference in width. Its own ready word and its own list id, so a person can be in one audience and not the other.

**Depth 5, keep it current and report the coverage.** Source last seen, from the import's runs against the cycle (`list_runs`, and `get_run_status` for the rows a fire created where the import records them), not a formula (it sees one row and recomputes only when that row changes), plus a word when it is older than the cycle, because an audience that stopped refreshing looks exactly like one with nothing new. In audience now, comparing the intended state to Added on, so a re-run writes the difference and nothing else. Audience coverage per account over the people rows: how many of the committee are matchable, and which seats are not, written to the account as the word and a dated note where not already reported. The platform's own match rate, entered once per cycle, is the only honest measure of the recipe, and it does not come from Baseloop.

What the captured templates proved. The shape is right and it is small: import the list, test the identifier the CRM already holds, fill only what the platform matches on, compute one word, update the record and add it to a static list in the same call; the platform delta is about a dozen columns across three platforms. The bill sits in one place, the mobile, and whether a person needs one is decided by which platform is running, which is why the platform is the first question and the readiness check belongs in front of the spend. Three failures, each one line of config: a research step read back on the wrong extraction path, so three paid columns were empty on every row and the write carried nothing from them; every write sent the raw enrichment column instead of the merge next to it, so the write carried the unmerged values wherever the two differed; and nothing anywhere suppressed anybody. And across every sample row, ready read yes: the no branch had never run, so the whole "nothing found" half was untested.

### Offers on connected tools

| Offer | Needs | What it does |
|---|---|---|
| The campaign to the sequencer, per account | a sequencer connected | the account's committee added to that account's campaign, only rows with a verified email and a seat, never an empty lead |
| Slack to the account owner | Slack connected | one message per account when the coverage word lands: the seats filled, the seats missing, the record links |
| The exclusion audience | the same CRM | customers, employees and opted-out contacts as their own list, so the ad account can exclude them rather than the build hoping |
| Per-seat audiences | the seats from depth 1 | one list per seat, so the champion and the signer see different creative |
| Rank the list first | the free screen and the research | a tier per account, so the campaign starts with the best twenty, not all two hundred |
| Warm paths | the CRM's own history | who at our company already knows someone there, from past deals, notes, meetings and replies |
| Watch the accounts during the campaign | Signals 7.1 on the list | hiring, funding, job changes while it runs, delivered as a task; the tier recomputed when a signal lands |
| Refill a seat when someone leaves | CRM cleanup 2.1 | the committee member who moved is caught by the job-change audit and the seat is searched again |
| Personas from your own won deals | the CRM | the titles on closed-won deals, so the committee roles come from who actually bought |
| The account audience without the people | nothing | air cover over the list at almost no credit cost, for a team not ready to buy mobiles |

More offers, each from something captured or from the rules, taken on yes and inside the boundary: a multi-threading check, the accounts where only one person has ever replied or met, so the second and third are found; parent and subsidiary grouping, one parent column on the accounts table, because the committee spans the group; account heat from replies, meetings and visits rolled up per account into one word, built only for the signals that arrive; do-not-touch across reps, who last touched each account and each person, free from the CRM; event attendees matched to the list through "Turn a web page into a contact list" in `prospecting-recipes.md`; language per account as a merge field, from the country and the profile; contact grading, a rank per person in a formula over the role, department and seniority CRM enrichment 1.5 returned, so the committee is ranked and not just listed; headcount by role from the finder's own count; a per-persona handoff to the sequencer with the account facts as merge fields; a warm and cold split off the CRM's own engagement; a refresh on a cycle with the last-seen word and the difference-only write; the visitors on the list from Signals 7.3; coverage over time, seats filled per week; and the campaign close as its own step, searches off, imports off, a final coverage count.

## 7. Offering the next depth

When a depth is built and verified, offer relevant next depths, deepest first, in the depth order this use case uses: complete the committee, put it in the CRM linked to the account, the mobiles, the committee view, the extra facts. Each offer names the table, the campaign, the accounts and the work in full and reads as a new request, never as resuming a plan that is already finished.

After depth 1, the three offers are, deepest first, the committee view from depth 4, then the CRM write from depth 2, then the influencer fallback where coverage came back thin. After depth 2, they are the watch on the accounts while the campaign runs (Signals 7.1), then the extra facts and the pre-call brief (Rep assist 11.2), then the mobiles for the seats that get called. The channel play, 6.3, is offered once the committee is in the CRM and never before. Offer, never assume, and never build the next depth because it seemed obvious.
