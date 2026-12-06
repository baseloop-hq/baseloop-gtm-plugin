# TAM sourcing

Read `rules-build.md`, `area-crm.md` and `rules-delivery.md` when building these workflows. Use live action schemas for inputs, access and billing; the host owns questions, approvals and sample sizes.

## Contents

- 1. The job
- 2. Where TAM sourcing stops
- 3. Taking the request
- 4. What changes for TAM sourcing
- 5. The sequence, and the delivery
- 6. The four recipes
- 7. Offering the next depth

## 1. The job

Somebody has to answer "how many companies are in our market, and which ones matter". TAM sourcing finds them all, once, throws out the ones that do not fit, ranks the rest, and puts them in the CRM as accounts with a tier and a reason. Every other list starts from this one: a campaign takes a slice, ABM takes the top tier, a rep takes a territory.

How users say it: "how many companies are in our market", "we want every food manufacturer in three countries in the CRM", "the reps keep finding companies we should have had", "half the accounts in the CRM are not our ICP and nobody knows which half". The reader is the person who owns the account list, RevOps or marketing ops, and behind them the founder who wants the size of the market before hiring reps. What they want back: every company that fits, in the CRM, with a tier and the reason next to it, deduplicated against what was already there, and a number: how many we found, how many fit, how many were new. What kills it: a market that is exactly the size of the search cap, a research brief about the wrong company, a tier nobody reads, a create that duplicates a customer, a description a human wrote overwritten by the model's, and a list with no date, read as current a year later.

The user's own word does not pick the recipe. Workspaces named for outbound or prospecting often start with a market import. If the request is "every X in the CRM" or "how big is our market", it is this file.

## 2. Where TAM sourcing stops

- **Outbound** is one campaign's slice plus the people. It takes a slice of this list and reads the tier written here.
- **ABM** is few accounts and the whole committee. It takes the top tier and never recomputes it.
- **CRM enrichment** fills empty fields on companies the CRM already holds, on a schedule. TAM sourcing decides which companies belong in the CRM at all; a build that only re-screens the CRM on a schedule to keep fields filled is CRM enrichment 1.1.
- **Signals** hands over a company that did something and is not yet an account: it enters here to be qualified.
- **Account research** is one company, on request. The market pass gathers the same facts once for every company.
- **CRM cleanup 2.6** owns normalising the CRM's own vocabulary; recipe 3.3 runs it before the judge reads the row.

## 3. Taking the request

The shared rules set the order: confirmed company context, input and connections. What TAM sourcing adds at each step:

1. **The company profile carries the market in the seller's words, as two lists:** what passes and what fails. Own-brand manufacturers pass; contract manufacturers, distributors and pure software fail. Write both with the user if the profile lacks them, because the second list is what stops the judge stretching, and both go into every judging prompt verbatim.
2. **Check what is connected** with `get_connected_platforms`: the CRM, a LinkedIn account (Sales Navigator imports run on it when one is ready, on Baseloop's managed access otherwise; on the new price list free either way for an org on a paid plan, free only on the own account during a free trial and on legacy plans), and research or model keys. An own research key prices the expensive step at zero and moves the design's spend to where the key does not reach.
3. **A whole-market pass always escalates into plan mode**: it spends at scale and writes onto a live CRM.

Use confirmed answers first. These topics identify missing requirements; the host decides the question format and approval flow. Do not silently default a material unresolved requirement.

| Rank | Question | What it decides | Default when it ships unasked |
|---|---|---|---|
| 1 | Where do the companies come from? | A Sales Navigator search (3.1), a provider list or a file (3.2), the CRM's own back catalogue (3.3), or a description in plain language (3.4). Most markets need more than one door, into one table | Every door the connections allow, one import table each, into one accounts table |
| 2 | What is the tier, and what fact is it made of? | A band needs a fact: plant count, employee count, revenue, site count, a certification. The fact has to be gathered before the band can be computed, and the band has to gate something afterwards or it is not a tier | Employee count from the profile, three bands, the band gating the CRM write |
| 3 | What must not be created? | Customers, open opportunities, competitors, partners, a blocklist. Read the CRM's state on every match and ask what the words are, because lifecycle stages are custom per portal | Customers and open deals are never created or overwritten; competitors get their own word |
| 4 | Which properties may the build write? | Firmographics and the tier, yes. A description or a name a human maintains, only with permission: two captured builds overwrote human descriptions on thousands of live records | Firmographics, tier, reason, segment and as-of date; never the description or the name |
| 5 | Does it run again? | Once is the base. A schedule that keeps the market current, and a re-tier when a signal lands, are the deeper option | Once |
| 6 | What unit is the number in? | A revenue figure carries its currency as a column or it cannot be banded; one build banded a USD figure on a GBP scale on hundreds of companies | The profile's currency, as a column |

What is never asked: which size band is running. Read it back from the prompt, not the name: one build was named for a small band and screened up to ten times that, so the band that runs is the one in the prompt, never the one in the title of the list.

## 4. What changes for TAM sourcing

**The cap is not the market.** The import splits a filter-based Sales Navigator search past LinkedIn's 1,000-row window by itself, so the cap that bites is maxCompanies (up to 10,000); a saved-search or account-list URL cannot be split and stays at 1,000. One captured build ran seven searches, another eight, and a negative example ran one, got exactly the cap's worth of rows, and nothing on the row said so. A count that equals the cap is a truncation. Searches split by hand stay one definition, extracting the same fields into one table, because two halves of one search have already drifted apart in a captured build.

**One accounts table, fed by one import table per door.** A table holds exactly one source, attached when it is created, so every search, list or CRM import is its own small import table whose only job is to send its rows on with `send_to_table` into the one accounts table, where auto-dedupe on the company page (one column per table; the domain is the Already here lookup) is switched on after a one-row send creates the column, before the full run. The accounts table has no source of its own: it receives. The import tables carry the source, the as-of date and the send, and nothing else: one captured workspace ran its intake on fifteen of them and re-asked the ICP question the hub answered properly a step later.

**The row carries where it came from and when.** Six of six captured builds lack a date on the row, and one filled its source column on a few dozen of five hundred companies. Every account list is a snapshot that reads as current forever unless the row says otherwise.

**The free screen comes first and it is the same five columns everywhere.** A shortener and social host test before paying for a website search. A domain cleaner plus a validity test with a real TLD, because one build passed the literal string of a URL scheme into a paid research call. A profile URL merge with a shape test, never constructed. A size helper on every paid gate. A self-lookup with the send gated on not found, which stopped nearly a third of one campaign's rows before anything was spent. A pre-filter score is the same screen written as one number, with weights the customer can read, and it is worth it only where several weak signals have to be combined before a row earns the paid call.

**Gather once, judge cheaply, and the judge needs a precedence rule.** One research call returns quoted evidence and is forbidden to classify. Cheap classifiers with web search off read it, each gated on the verdict before it: four classifiers read one call thousands of times with no errors in a captured build. An eight-way classifier drifts unless one rule wins, so the prompt names the rule that always wins. The verdict returns empty, not a negative, while the pipeline is incomplete. Two columns, never one call, however short the list: a five-name paste gets the research column and the judge column that five thousand get, and the judge stays empty behind its Evidence complete gate while the Result formula says Unresolved, never Not fit from a name. A classifier given only what an index already said, an industry label and a blurb, can only rearrange the index's opinion: it decides who is worth reading about, and the qualification still has to read the company's own site.

**Identity before research.** The name the enrichment returned is compared with the name that arrived and a mismatch is a word on the row. Five of six captured builds skip this, and the result is a confident brief about the wrong company. Prompt quality decides the hit rate, not the action: the same list and the same enrichment gave errors on half the rows with a two-sentence resolver prompt and almost none with a four-strategy prompt.

**A tier is a band from a fact, computed by formula, and it gates something.** A verdict word (fit, not fit, competitor) stops spend; a band orders the market. Sourcing needs both, and the paid step only runs where the free band leaves the decision open: a public register put half of one market into a band low enough that the exact figure could not change the tier. Two captured builds computed a band that nothing read, which costs the same as not computing it. The cheapest substitute for a tier is a proof gate: one cheap search that shows the account has the thing you sell to, and the expensive work gated on it having found somebody.

**The CRM is matched on more than the domain.** Four of six builds match on the domain alone, and a company whose CRM record spells the domain differently becomes a duplicate. The lookup takes OR groups on domain, company page and company id, reads back the lifecycle, the owner and the last contact, and a customer or an open deal is never created twice or overwritten. Reading those fields into columns and gating nothing on them costs the same as not reading them.

**Own keys change the shape, not only the bill.** One build researched twenty thousand companies for zero credits on a connected key and paid only for the two cheap classifiers; another had no key anywhere and paid per company for less. With a key the expensive step is free and the design moves the spend to where the key does not reach.

**Coverage is the deliverable.** How many we had, how many we found, how many fit, how many were new, how many failed. No captured build ends in that number, and six of six have no Result word.

## 5. The sequence, and the delivery

The companies arrive through one or more doors into one accounts table, each row carrying its source and its date. Free first: the domain cleaned and tested, the shortener test, the profile URL merged and shape-tested, the size helper, the self-lookup so a company arriving twice is one row. Then identity: the company enrichment, and the returned name compared with the arriving name. Then the CRM read, on OR groups, returning the state of the account, so a customer, an open deal or a blocked account stops here with its word. Then one research call gathering the facts the tier needs, gated on identity having settled. Then the cheap judges: fit or not, the reason, the segment, the competitor test, each gated on the one before. Then the band, by formula from the fact, and only where the free band leaves it open does a paid figure run. Then the write: create from this table where the CRM has nothing, update by id where it does, the tier and the reason and the as-of date as properties, ignore blanks on, never a human's field. Result last, one word: Created, Updated, Not fit, Blocked, In play, Unresolved, Pending. And the count.

**Delivery.** The CRM: every company that fits, created or updated by id, with the tier, the reason, the segment and the as-of date as properties, and nothing a human wrote overwritten. In the workspace: one view per tier and one per Result word, and the coverage count in each view's footer. The reason next to the tier is a short fixed word, not a sentence, so the tiers group into themes the owner can read: what the best accounts have in common is the answer to the next search. Static lists in the CRM as an offer, one per tier, which is what reps work. The handoff: Outbound takes a slice, ABM takes the top tier, both read the tier property and never recompute it. Nothing is sent by Baseloop.

## 6. The four recipes

Depth 1 is the base. Each depth adds on the one before: the market, qualify, tier, put it in the CRM, keep it current. Offered in that order, built on yes. A chat started from a page recipe has already answered the door and the depth.

**Table count.** One accounts table with dedupe on, plus one import table per door that only sends into it. Companies are created from the accounts table and it is what Outbound and ABM read. A review queue is a view on it. A second table only where a signal feed needs its own capture, and that table is Signals' table, cited. When the user wants the source on the accounts table or a different split, build that and note the door it closes.

Cost below is shape only. Read the figure from `creditCost` on `get_action_schema` at build time (a saved field: `get_table_schema` with `fieldId`); `cost-estimation.md` says what each action bills, never how much. Where a recipe names the HubSpot action, the Salesforce, Dynamics 365, Pipedrive and Attio equivalents apply. Recipe 3.1 carries the whole chain by depth; the other three cite it and add what their door changes.

### 3.1 From a Sales Navigator company search

**Depth 1, the market.**

| Field | Action | Gate | Cost | Purpose |
|---|---|---|---|---|
| The import | `li_import_sales_nav_companies`, one import table per search (the import splits past LinkedIn's window itself; split by hand only a saved-search or account-list URL), each created with its own source field and sent on with `send_to_table` into this accounts table, the search URL built with `build_linkedin_sales_nav_search_url` (on Baseloop's managed access when no LinkedIn account is connected), never fabricated | | paid per company imported, free on the customer's own LinkedIn account | a hand split is by a parameter, every import table extracts the same columns, and the accounts table receives them all |
| Source and as-of date | formulas on the import table, carried across by the send | | free | which search, when; the row says it forever |
| Cap check | the import's run summary (`wait_for_run`: records processed against maxCompanies, `split.truncated`), not a formula, which sees one row | | free | equal means truncated, and the chat says so |
| Cleaned domain | formula: lowercase, strip scheme, www, path and generic subdomains; empty on website builders | | free | |
| Domain valid | formula: labels, a dot, a real TLD; blocks link hosts | | free | stops a bare scheme reaching a paid step |
| Shortener or social | formula on the website host | | free | decides whether to pay for a website search |
| Company page | the import's URL, shape-tested | | free | must contain the company path; never constructed |
| Size helper | formula on employee count against the profile | | free | on every paid gate after this |
| Already here | `lookup_multiple_records` on this table by the company page, then by the domain | | free | one row per company across every door |
| Result | formula off a helper | | free | Imported, Out of size, No domain, Duplicate, Pending |

**Depth 2, qualify.**

| Field | Action | Gate | Cost | Purpose |
|---|---|---|---|---|
| Company profile | `enrich_company`, `selectedOutputFields` narrowed to the gaps | Company page not empty AND (the row came through 3.2 or 3.3, OR the import left a field the tier needs empty, OR Shortener or social) | paid on success | rows from the Sales Navigator import already carry name, page, website, industry, location, employee count and description from the same provider; re-buying them adds a second column under the same label. For the other doors this is the identity step that returns the matched name. Fallback after two identical failures on valid rows: `custom_ai_agent` with web search to resolve the page, then this step on what it returns |
| Name check | formula: returned name against arriving name | | free | a mismatch is a word on the row and stops the research; Match by definition on a Sales Navigator row |
| Website found | `parallel_research` at its lightest tier, or `custom_ai_agent` with web search | Shortener or social AND Size helper = yes | paid per row, an own-key run | only where the import gave no usable site |
| Research | `parallel_research`, gather only, the outputs the tier needs, pointed at the valid cleaned domain, else at the website the finder returned | (Domain valid OR Website found not empty) AND Name check = Match AND Size helper = yes | paid per row, an own-key run | quoted evidence; forbidden to classify. Told to return positive or neutral public facts and leave the pain to be inferred |
| Evidence complete | formula: all evidence columns non-empty | | free | the judge's floor |
| Fit | `custom_ai_agent`, web search off, the seller profile with both lists, a precedence rule | Evidence complete | paid per row, an own-key run | fit word, reason, segment, competitor status, in one call; returns empty while incomplete |
| Result | formula | | free | adds Fit, Not fit, Competitor, Unresolved |

**Depth 3, tier.**

| Field | Action | Gate | Cost | Purpose |
|---|---|---|---|---|
| The fact | from the research, or a free public register read over `baseloop_send_http_request` | Fit = Fit | free, or as the research | plant count, site count, a filing band, an employee count |
| Free band | formula from the fact against the thresholds | | free | thresholds are rules, never a prompt |
| Paid figure needed | formula: does the band span a tier boundary | | free | Yes, Settled |
| Paid figure | `parallel_research` at a deeper tier, or `custom_ai_agent` with web search | Paid figure needed = Yes | paid per row, an own-key run | one captured build ran its deep pass on a twelfth of its market |
| Tier | formula from the settled fact | | free | tier 1, 2, 3; the judge returned the count, code derived the band |
| Result | formula | | free | adds the tier |

**Depth 4, put it in the CRM.**

| Field | Action | Gate | Cost | Purpose |
|---|---|---|---|---|
| CRM company | `hubspot_lookup_object` with OR groups: domain, company page, company id; reads lifecycle, owner, last contact | Domain valid | free | one key is a duplicate generator |
| Account state | formula on what came back | | free | Customer, Open deal, Blocked, Known, New |
| Blocklist | `lookup_single_record` on a blocklist table by id and by domain | | free | the list is a table the owner can add a row to, never a prompt |
| Unit | formula on the figure's currency | | free | a figure without its unit is not banded |
| Write decision | formula per property: was blank, conflicts, already correct | | free | the word that makes a live CRM safe |
| Create | `hubspot_create_object` from this table | Account state = New AND Tier not empty AND not Blocked | free | a second self-lookup on the merged domain before it |
| Update | `hubspot_update_object` by id, ignore blanks on | Account state = Known AND Write decision = write | free | tier, reason, segment, as-of date, firmographics; never the description |
| Created or found | formula written at the create | | free | the lookup re-runs later and erases the answer |
| Coverage | one view per Result word, whose footer is the count (`list_row_ids` returns the same `total`) | | free | the number the owner asked for |
| Result | formula | | free | adds Created, Updated, In play, Blocked |

**Depth 5, keep it current.** The import on its native schedule, which the Sales Navigator company import carries by day, week or month; the CRM's own companies re-screened through recipe 3.3 on a schedule; the as-of date refreshed only when the tier was recomputed; and a re-tier when Signals lands a hire, a funding round or a new site on the account. Untested design: the schedule exists on every import door (a file door has none), and no captured build has it switched on.

What the builds proved. One build screened four thousand companies on one thirteen-output call, tiered them on site count, created two thousand and updated a thousand, with the tier gating the write and the contact discovery; its CRM match was the domain alone and it needed an in-table guard to patch it. Another screened three thousand down to a third with the paid technology step touching only the rows already judged a fit, and kept a blocklist of twenty-three that nothing read. A third stopped nearly a third of its rows before any spend and updated only three properties on known records. The negative example spent thousands of credits on a thousand companies and delivered nothing: no screen, no CRM read, no create, most accounts with no person and no word. The free screen earns its place: on two builds a few hundred rows never reached a paid website search, and the half of one qualification that ran on the customer's own model key cost nothing, which is the difference between a market pass a customer repeats and one they do once.

### 3.2 From a provider list or a file

What changes against 3.1: the list arrives qualified by whoever sold or typed it, so the build's job is identity, the CRM match and the write, and the free screen is what stops a bought list from re-creating customers. The provider's own "already in CRM" column is present and ignored in favour of the build's lookup. A second judgment that a loose first one relies on, an ownership check for instance, needs a consumer: in one build the companies its own check called subsidiaries went on to be phoned and written. And the number carries its unit.

The chain is 3.1 from depth 2 on the pasted rows, with Source set to the list's name and the as-of date to the paste. Where the list carries a company number instead of a domain, the domain is resolved from the register, never guessed. A list built from an observable fact about the account, every company running a named tool, carries its own offer, because the offer can name the thing that was observed.

What the builds proved. A second-generation resolver prompt took the enrichment from errors on half the rows to almost none on the same list. Nine per-property updates, each gated on the live CRM value being empty, are the cleanest write-back captured, and every value they wrote came out of manual columns with no formula between the enrichment and the CRM. And a band with correct values that nothing reads, and two list pushes with no run condition, mean the routing lived in which rows a person selected.

### 3.3 From the CRM's own companies

The CRM is part of the market. The companies it already holds go through the same screen and get the same tier, so the market is tiered as one list and a new entry is deduped against a tiered catalogue. What is specific: the record id arrives, so there is no lookup and no create, only the update; the account state is read from what arrived; and the "not contacted since" filter is a number the owner chooses, because a date set to yesterday suppresses nobody. Normalise into the CRM's own vocabulary before the judge reads the row, so one column serves the gate, the judge and the write: that pass is CRM cleanup 2.6, cited.

| Field | Action | Gate | Cost | Purpose |
|---|---|---|---|---|
| The import | `hubspot_companies_list_import` or `hubspot_companies_criteria_import`, its own import table on the native schedule, sent into the accounts table as a third door | | free | record id, name, domain, company page, lifecycle, owner, last contacted, and every field the judge reads |
| Account state | formula on the imported fields | | free | Customer, Open deal, Blocked, Known: read from what arrived, never looked up again |
| Outside the target market but ours | formula | | free | an existing account outside the target countries is still their account; the word forgives it instead of dropping it |
| The chain | 3.1 from the free screen through the tier | as 3.1 | as 3.1 | |
| Update | `hubspot_update_object` by the imported id, ignore blanks on | Tier not empty AND Write decision = write | free | the tier, the reason, the segment, the as-of date; a Non-ICP word on the companies that failed |

What the builds proved. One build forwarded fewer than half of its CRM companies and wrote a Non-ICP word on the ones that failed. Another let through a company last contacted a month earlier because its cut-off was one day before the campaign started. The thinnest version of this recipe is a score template: the score is the model's own number, most values are multiples of ten, the threshold lives in the prompt and the score gates nothing but its own write; it also wrote a wrong employee count and overwrote the record's context line on every row.

### 3.4 From a description in plain language, or lookalikes

Company search from a description (`find_companies`) exists but is hidden from the catalog today; offer it only when `list_actions` lists it. Otherwise use `build_linkedin_sales_nav_search_url` (3.1, managed access needs no LinkedIn connection) or a provider list (3.2). Lookalikes have no native action: derive criteria from reference companies.

For lookalikes from a CSV, CRM, existing table or pasted list, inspect the chosen reference cohort first. Resolve coded categories through source metadata; unmapped codes and missing values stay unknown. Report usable coverage for traits driving the search. Leave unsupported filters unset: sparse headcounts cannot justify a size range, even if you disclose the gaps. Use the organization's ICP only when the user includes it or chooses a broader search after you explain the evidence gap. Distinguish customer-derived traits, user-supplied targeting and assumptions in the plan.

Fill material gaps from existing profiles or authorized research. Ask one focused question when unavailable evidence changes targeting; otherwise proceed without another discovery loop. Preserve exclusions and the requested sample boundary. Verify candidates against supported traits and show why each matches, with sources and unresolved gaps; search membership alone is not similarity. Pause before scaling when the user requested sample feedback. Use only recipe steps needed for the requested outcome; add no unrequested CRM writes or outreach.

Offers on connected tools, for every recipe: one static list per tier in the CRM; a free public register as the tier's fact, one HTTP read; research at zero credits on an own research key; a second door from a people list, the employer picked per person and the send gated on a self-lookup; a re-tier when Signals lands on this table; the tier read by Outbound and ABM, never recomputed.

## 7. Offering the next depth

When a depth is built and verified, offer relevant next depths, deepest first, in the depth order this use case uses: the market, qualify, tier, put it in the CRM, keep it current. Each offer names the table, the doors, the market and the work in full and reads as a new request, never as resuming a plan that is already finished.

After depth 1, the three offers are, deepest first, the CRM write from depth 4, the tier from depth 3, then qualifying from depth 2. After depth 4, they are the growth into the neighbouring use case the owner's own list points at (one campaign's slice, which is Outbound; the whole committee at the top tier, which is ABM; a watch on the accounts for hiring, funding and new sites, which is Signals), then the schedule from depth 5, then a second door, its own import table sent into this one. Offer, never assume, and never build the next depth because it seemed obvious.
