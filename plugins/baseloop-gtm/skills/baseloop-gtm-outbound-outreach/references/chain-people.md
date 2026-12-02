<!-- SYNC SOURCE: docs/reference-sources/chain-people.md. Run `bun run references:sync` to refresh. Do not edit directly. -->

# The people chain: a list of people comes in

Chain A of Person and company enrichment: how a list of people is completed, depth by depth, from who each person is to a verified work email, the CRM, the mobile, the extra facts and the fit. The Person and company enrichment skill uses it after the answers when a list of people comes in, the Outbound skill with its recipe "from a list of people", the Inbound enrichment skill when its committee depth is planned. It stands alone: every step it names is in this file.

## Contents

- How each step bills (the first paragraph)
- Chain A. A list of people comes in: the tables
- Depth 1, complete the person and reach a verified email: profile first, the agent only on a miss
- How a miss reads, and the fallback gate
- Depth 2, put them where the rep works, and the outreach step
- Depth 3, the mobile
- Depth 4, the extra facts and the fit
- Why chain A works

Cost below is shape only: read each figure from `creditCost` in `get_action_schema` at plan time, with the planned configuration in `input`. No price is written in this file. How each step bills, where `creditCost.billing` is absent (when present, its `description` wins): `waterfall_contact_enrichment` and `waterfall_company_enrichment` bill the step that found the row and nothing on no result, plus each profile read while `refreshProfile` is on; `waterfall_email_enrichment` bills per deliverable address on Baseloop credits (a risky or missing address bills nothing) and nothing on the org's own keys; `waterfall_phone_enrichment` bills per mobile found; `li_find_people_at_company` bills per person found, less on the org's own LinkedIn account; Sales Navigator imports bill per imported row on Baseloop credits and nothing on the org's own LinkedIn account; `parallel_research` bills per row, by tier.

## Chain A. A list of people comes in

In Person and company enrichment 6 recipes run on this chain: a CSV of contacts, mobile numbers, LinkedIn URLs, a Sales Navigator search, a web page, and people saved from the browser. 1 people table, plus 1 companies table shared by the whole workspace. The web page recipe puts a pages table in front of the people table; the browser recipe runs the research and the fit on the companies table before the person is spent on. The companies table never receives a contact.

**Depth 1, complete the person and reach a verified email.** Find person profile runs first, from what the row holds. Only where it found nothing does an agent look for the person's LinkedIn URL, and a second profile step runs from that URL. Formulas merge, then the email. The first CRM check belongs here, not in depth 2.

| Field | Action | Gate | Cost | Purpose |
|---|---|---|---|---|
| The input columns | text, or the recipe's own source action | | free | read by value, never by header |
| Needs profile | formula | | free | Yes when the name, the company or the LinkedIn URL is missing or not usable (a LinkedIn URL that is not a public `/in/` profile URL, unless repaired), OR the user chose the basics and the row lacks the job title or the person's location, the 2 of the basics this step returns, OR the user chose the basics, the row lacks industry, company size or HQ country and it holds neither a usable domain nor a company page for the Company profile step to start from. Never because industry, company size or HQ country alone is missing on a row that has a domain or a company page: Find person profile returns none of the 3, and the Company profile step fills them. Never on a row that already holds everything the answers ask for. A recipe's own helper can narrow it further |
| LinkedIn profile | `waterfall_contact_enrichment` (Find person profile), every input the row has mapped: `linkedinUrl`, `email`, the name parts, `companyName`, `companyDomain` | Needs = Yes AND the row holds what the action needs to start: a profile URL, an email, or first AND last AND (company OR domain) | paid on a find | step 1, before any agent: it bills nothing where it finds nobody. It reads only a public `/in/` profile URL as a URL. With `refreshProfile` on it reads the live LinkedIn profile, at a price per read: off, the answer is as recent as the provider's last update |
| Repair | `custom_ai_agent`, web search on (so no system prompt: the instructions go in the prompt) | Needs = Yes AND (LinkedIn profile is not found OR has an error, OR the row holds none of the 3 starts). Never because the LinkedIn URL is missing: that is the profile step's job | paid per row | the fallback. One call: the person's LinkedIn URL first, then name parts, company, domain, and the extended set on yes. Told to fill only what is missing, to return empty when nothing is found, and never to invent an email |
| Found URL | formula | | free | the agent's URL only where it is a public `/in/` profile URL, else empty: a sentence about finding nothing passes a not-empty gate |
| LinkedIn profile from the found URL | a second `waterfall_contact_enrichment` field, only `linkedinUrl` mapped, on Found URL | Found URL not empty | paid on a find | the profile step again, only on rows where the agent found a URL. A second field, never a re-run of the first: the first holds paid results, its gate was answered when it ran, and a field that reads the agent's URL while the agent reads that field's state is a loop |
| Merged LinkedIn URL | formula | | free | the input's value first, then the URL a profile returned, then Found URL; a company page or a search URL counts as empty |
| Merged first name, last name, company, domain | formulas | | free | input wins, then agent, then profile (the first profile field where it found the person, else the second), except the company, where the profile beats the agent (the build rules, "Never overwrite what the user gave you"); one merge per field. The domain merge leaves the value empty when it has no TLD |
| Company profile | `waterfall_company_enrichment` (Find company profile), the merged domain in `companyDomain` and the company page a profile returned in `companyLinkedinUrl` | the user chose the basics AND industry, company size or HQ country is missing AND (domain OR company page not empty) | paid on a find | Find person profile returns no industry, company size or HQ country: this step does. No agent behind it in this chain: on a miss the 3 keep the agent's value where the Repair ran, else stay empty |
| Job title, Location, Industry, Company size, HQ country | the profile fields' own output columns (`selectedOutputFields`), else the agent's outputs | | free | the base extended set, offered once |
| Already in the CRM (first check) | `hubspot_lookup_object`, or the Salesforce, Dynamics 365, Pipedrive or Attio lookup `list_actions` names, on OR groups: first, last and company; first, last and domain; the LinkedIn URL | (first AND last) OR LinkedIn URL | free | runs before the email step: it is free and it supplies the email the CRM already holds, which stops a paid lookup. Never email alone, and never before there is a name to match on |
| Work email already known | formula | | free | the row's own email when what it contains is a real address, else the CRM's |
| Work email found | `waterfall_email_enrichment` | known empty AND first AND last AND (company OR domain) | free on the org's own key, else paid per deliverable address | the company OR domain pair stops the field failing outright on an empty domain. Catch-all re-verification (`verifyCatchAll`) exists only when the run uses the org's own keys, and only a BetterContact key on the org's BetterContact Pro or Enterprise plan acts on it: switch it on there and say so in the plan. On Baseloop credits and on any other key the address is checked but catch-all domains are not re-tested, so the promise is that the address is checked |
| Deliverability | a data extraction field on the email column, `extractionPath` `status` | the email step ran | free | the provider's own word: deliverable, risky, undeliverable or unknown. The action returns a success with the address in the cell for a deliverable and a risky result alike, so without this column a risky address reads as found |
| Merged work email | formula | | free | the known address, then the found one only where Deliverability says deliverable. A risky, undeliverable or unknown address stays visible in its own column and never becomes the address the CRM writes and the sequencer uses |
| Result | formula, off Deliverability and a helper that says whether the email step ran | | free | Done, Risky email, Incomplete, No email, Pending. Done means a merged address exists, Risky email means the waterfall returned one the word does not call deliverable, and No email only once the waterfall has actually run |

With no CRM connected, the first check is not built and the known-email helper reads the input column alone.

**How a miss reads, and the fallback gate.** A cell of Find person profile or Find company profile that found nothing is a success with an empty value: `isNotFound` is true and `hasError` is false. A row the action cannot use ends failed (`hasError`), with a message that names the input it needs. A cell whose run condition was not met is empty too. So the fallback is gated on `isNotFound` OR `hasError`, never on the cell being empty.

The plan's line for the profile step and its fallback. The basics chosen (job title, location, industry, company size, head office country): "I add job title, location, industry, company size and head office country where they are missing." Nothing extra chosen: "I fill in what is missing only on rows that lack a name, a company or a LinkedIn URL." The cost line counts the profile step only on the rows it will run on. The fallback (the agent, then the second profile) runs only on the rows the first profile missed, and that count is not known before the run: the line counts it as the worst case, every one of those rows, and says so, and after the 10-row test it uses the misses seen. When the rows are not in yet, it says the count is known after the upload.

Every CRM write in this file (depth 2, and the write of the mobile in depth 3) is planned only when the user asked for the CRM, and runs after sample approval. The first CRM check in depth 1 only reads. Not asked: the list stays in the Baseloop table.

**Depth 2, put them where the rep works.** The second check, the companies table, the writes.

| Field | Action | Gate | Cost | Purpose |
|---|---|---|---|---|
| Already in the CRM (second check) | the same lookup action, on four OR groups: the three from depth 1 plus the merged email | merged email OR LinkedIn URL | free | four groups, always. Built with two, it creates a duplicate for every person whose email is new and whose profile URL is empty |
| Company in the CRM | the same lookup action on domain OR name | domain OR company | free | |
| Send company for creation | `send_to_table`, `send_row` mode | company not found AND domain | free | one row per company into the companies table, which creates the company in the CRM |
| Company row in the companies table | `lookup_single_record` on domain | same gate | free | fetches the created id back |
| CRM company id | formula | | free | the existing id, else the created one |
| Update contact | `hubspot_update_object` by record id, `ignoreBlanks` on, with the association | second check found AND merged email | free | |
| Create contact | `hubspot_create_object`, with the association | second check not found AND merged email | free | never without the second check, and carrying every property the update writes |

The companies table is five columns plus its own CRM company lookup, a create gated on that lookup's not found, and an Effective ID formula, and every chain A recipe that writes contacts feeds the same one. Never pre-create its columns: run the send on one row, which creates them, then switch `set_auto_dedupe` on the domain column the send created (keep oldest) and `autoRunOnNewRow` on (`update_table`) before the full run. The created id reaches the people table only after the companies table's create has run, so the contact writes wait on the CRM company id formula being non-empty (the build rules, "Resolve identifiers, never construct them", on lookups into a table that is still computing).

For LinkedIn outreach, alone or beside the CRM: a Send to sequence column (`linkedin_outreach`) that enrols each person in a LinkedIn sequence in Baseloop. It needs the profile URL and the name parts, never an email, so no paid email column belongs in front of it; the agent creates and configures it and a person switches the sequence on (the channel rule). For an email sequencer: the add-to-campaign action for the connected tool (`lemlist_add_to_campaign`, `instantly_add_to_campaign`, `smartlead_add_to_campaign`), gated on a verified merged email and on the row not being empty, because some tools accept an empty lead. All of them take the campaign per row (`campaignId: "{{campaign_formula}}"` with `campaignId__dynamic: true`), and their duplicate checks stay strict: Allow Duplicate Leads Across Campaigns off on lemlist and Smartlead, Skip if in Any Campaign on for Instantly. `reply_create_contact` creates the contact in Reply and enrolls it in nothing, so with Reply the enrollment stays with the rep. `heyreach_add_to_campaign` is LinkedIn outreach in an outside tool, planned only when the team says they run LinkedIn there: it needs first name, last name and the profile URL, never an email.

**Depth 3, the mobile.** Only on request. A user who asks for a mobile for each person gets the lookup for every person the action can look up: first name, last name and company name are its required inputs (`get_action_schema`). Propose the cheaper way in the plan, in 1 line, as a choice: "Cheaper: a mobile only for people with a verified work email, because you pay per number found. Tell me if you want that." The email goes into the gate only when the user picks it.

| Field | Action | Gate | Cost | Purpose |
|---|---|---|---|---|
| Mobile already known | formula | | free | the rep's phone column and the CRM's mobile, with switchboard and toll-free numbers read out by content |
| Mobile found | `waterfall_phone_enrichment` | known empty AND first AND last AND company; AND merged email only when the user picked that limit | free on the org's own key, else paid on success | company name only; the action takes no domain input. The LinkedIn URL is optional for the action: map it where the row has one, it is what finds the most |
| Merged mobile | formula | | free | |
| The write | `hubspot_update_object`, `ignoreBlanks` on | merged mobile not empty | free | the mobile property (`mobilephone` in HubSpot; confirm with `resolve_action_options`), never the phone property |

**Depth 4, the extra facts and the fit.** One research call, several fixed outputs, each one a question the rep asked for, gated on a row that already has an email and a domain so nothing is researched for a person who cannot be contacted. The fit, when asked, is a separate judge reading those outputs (the build rules, "Gathering and judging are two steps").

| Field | Action | Gate | Cost | Purpose |
|---|---|---|---|---|
| Company facts | `parallel_research` with typed `outputFields`; `custom_ai_agent` with web search only when the user names it or a specific model is required | merged email AND domain not empty | paid per row, free on the org's own key | one call carries every output: seven outputs cost what one costs |
| One column per question | the call's outputs, fixed shape each | | free | uses a given tool (a technology-stack action `list_actions` names can answer this one), number of sales reps, raised in the last twelve months, hiring SDRs, who runs sales, plus what the company's offer implies. The rep cuts the set |
| Fit | `custom_ai_agent`, web search off, the criteria in the system prompt, reading the fact columns | the facts came back | paid per row | only when the rep asked to qualify, against the criteria in their own words |

Why chain A works: the profile step is paid only on a find, so it runs first; the agent is paid per row whatever it finds, so it runs only where the profile found nothing or could not start. Every filled cell is read by content, because a switchboard number in a phone column, a LinkedIn URL in an email column and a company page in a profile column all read as filled. Most of the columns in any chain A table are this shared chain; a recipe adds the rest.
