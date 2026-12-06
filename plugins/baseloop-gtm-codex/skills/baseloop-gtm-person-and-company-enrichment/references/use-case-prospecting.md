<!-- SYNC SOURCE: docs/reference-sources/use-case-prospecting.md. Run `bun run references:sync` to refresh. Do not edit directly. -->

# Person and company enrichment: the core

This is the standard recipe for Person and company enrichment: a person or a company, from any source, completed from A to Z. Other skills use its chain A, the shared file `chain-people.md`.

Use this recipe when somebody already has the people or the accounts in hand (a file, a web page, a Sales Navigator search, a few names, a list of accounts, or their own CRM view) and wants rows they can call or email today, or the company records themselves completed. Finding more people at a company is part of it only when the user asks for it. The plan rules apply to the plan; the build rules, the CRM know-how and the delivery rules apply to the build; none is repeated here. What follows is what changes when the people are already named.

## Contents

- Which recipe, and which files this request needs
- 1. The job
- 2. Where Person and company enrichment stops
- 3. Taking the request: what the survey adds, and the topic table
- 4. What changes for Person and company enrichment
- 5. The three chains: the depths, and how each step bills
- 6. Delivery
- 7. Offering the next depth

## Which recipe, and which files this request needs

Every request needs this file first. After the answers it needs the chain its list starts on and, from `prospecting-recipes.md`, the contents list and the section of the 1 recipe that fits the request, not the other 9. Nothing else. A block here is a chain or 1 of its depths.

| What comes in | The chain it needs | Its recipes, by name |
|---|---|---|
| A list of people | `chain-people.md` (chain A) | a CSV of contacts; mobile numbers; LinkedIn URLs; a Sales Navigator search; a web page; people saved from the browser |
| A list of companies | `prospecting-chain-companies.md` (chain B). People asked for at those companies: `chain-people.md` too, where the people continue | people at a company list. Companies only: chain B alone, no recipe |
| Contacts from the CRM | `prospecting-chain-crm.md` (chain C), and `chain-people.md` for its email step, the mobile and the extra facts | CRM leads never touched; leads that engaged; leads sales worked |

Pick the recipe whose "When to use" line fits what the request starts from. A recipe names the blocks it continues in. A recipe that is not in this table and starts with the same 4 lines is used the same way: the topics, the blocks and the gates of this file apply to it.

## 1. The job

The rep is not asking you to enrich a list. They are asking you to make it usable so they can start calling or emailing today. Every row ends with a verified work email, often a mobile, and lands where the rep already works.

The starting point is never the problem. Any list, any page, any search, any CRM view can start this. Making it usable is the job. The rep already chose these people, so completing and delivering is the work, and qualification happens only when the rep asks for it.

What the rep wants back, in this order: emails that do not bounce, because every address passes verification before it is delivered, and a result the provider marks catch-all or risky is flagged rather than counted as found; numbers that connect, because the mobile is looked up with the LinkedIn profile attached; no duplicates, because every contact is checked against the CRM before it is written and the row says which record it matched; the list where they already work, a CRM, an outreach tool or a file; and only then the context that makes the first call better: title, company size, industry, tools in use, funding, who runs sales.

Where a team already pays a contact-data vendor, keep it. With the key connected, that provider runs first at no Baseloop credit, and the next source (another connected key, or a second waterfall column on Baseloop credits gated on the first one's not found) runs only on what it missed. Coverage always depends on the providers connected, so the word on the row is verified, never guaranteed.

## 2. Where Person and company enrichment stops

- **TAM sourcing** (the whole market) defines a market and finds the companies in it. Person and company enrichment completes people and accounts somebody already named; when the request cannot say who the people are, the market is undefined and that is the other job.
- **Outbound** (outbound workflow) starts from a description of who to find, so finding and qualifying is the core of it. Person and company enrichment starts from who is already named, so completing and delivering is the core.
- **CRM enrichment** (empty fields filled across the whole CRM) fills fields across a whole object, for ops, usually on a schedule. Person and company enrichment works one rep's list now and stops when that list is workable; a request that grows to the whole database has become the other use case.
- **Rep assist** (it has no recipe) works one meeting, one call or one reply. Person and company enrichment works the list the rep will call after it.

The same table grows without starting over, and that is the reason to build the list here: a list of accounts becomes the whole buying committee at each one (ABM), the contacts get a brief before the call (account research, which has no recipe), the accounts get watched for hiring, job changes and funding (signals). Name the growth as the next depth; never plan it unasked.

## 3. Taking the request

Use the confirmed source, targeting, outputs, exclusions and destination. Read actual rows and connected platforms before choosing the chain. The host controls how missing requirements are gathered, how the plan is presented and how sample approval is obtained.

Confirm the input list, missing outputs, destination, requested qualification and any refresh of already-complete records. Mobile numbers remain required when requested even without email. Reuse supplied requirements; do not add a CRM write, campaign or qualification unasked.

## 4. What changes for Person and company enrichment

**Rows from LinkedIn skip the repair chain.** They arrive complete, so a Sales Navigator import or a Find People result goes straight to the email step and the repair chain is not built at all, with one narrow exception: a Sales Navigator row with an incomplete name, or a website that yields no usable domain, gets the repair chain before the email step (the recipe "a Sales Navigator search"), because the email waterfall needs a first and last name plus a company or a domain. Rows from outside (a file, a page, a webhook, a CRM view) get the repair chain, and it starts with the profile action: Find person profile (for a company, Find company profile) on rows where the name, the company or the LinkedIn URL is missing, or where the basics were chosen and the row lacks 1 of them, never on a row that already holds everything the answers ask for. The repair agent runs only where that profile found nothing, or on a row that lacks what the profile needs to start: it looks for the LinkedIn URL, and the profile step runs again from it. Each next step is gated on what is still missing. When an outside row already looks complete, ask the rep once whether to refresh it from LinkedIn rather than deciding for them.

**The position is the one at the company on the row.** When the row carries a company or a domain, take the position at that company, not the most senior title elsewhere. Past positions are not used here; they belong to job-change signals.

**The first CRM check sits before the email step, not after it.** It is free, and it supplies the email the CRM already holds, which stops a paid lookup on a person the company can already reach. Placed after the paid steps it gates nothing and the money is already spent.

**The phone comes last, and only when asked.** Asked for each person, it runs for every person the lookup can run on: first name, last name and company name are its required inputs. It is the one step that can burn a budget on its own, so the plan proposes the cheaper way in 1 line, as a choice: a mobile only for people with a verified work email. That limit is built only when the user picks it. Attach the LinkedIn URL where the row has one, because that is what finds the most.

**The 2 fallbacks after 2 identical failures on valid rows.** The fallback for contact and company enrichment is a `custom_ai_agent` with web search filling the same merged columns; the fallback for people finding is a `custom_ai_agent` with web search and a JSON Schema array feeding the same destination table (the build rules, "An action failing is a fork in the plan, not the end of the build").

## 5. The three chains

10 recipes sit on 3 chains. A chain is written once, by depth. A recipe is 1 way in: it cites its chain and adds only its own columns. Depth 1 is the base; each next depth adds on the one before, in the order a rep usually wants it: complete the person, put them where the rep works, the mobile, the extra facts and the fit. Offered in that order and planned on yes. Each chain is its own file, named in the table under "Which recipe, and which files this request needs".

Cost in the chains is shape only: read each figure from `creditCost` in `get_action_schema` at plan time, with the planned configuration in `input`. No price is written in this file. How each step bills, where `creditCost.billing` is absent (when present, its `description` wins): `waterfall_contact_enrichment` and `waterfall_company_enrichment` bill the step that found the row and nothing on no result, plus each profile read while `refreshProfile` is on; `waterfall_email_enrichment` bills per deliverable address on Baseloop credits (a risky or missing address bills nothing) and nothing on the org's own keys; `waterfall_phone_enrichment` bills per mobile found; `li_find_people_at_company` bills per person found, less on the org's own LinkedIn account; Sales Navigator imports bill per imported row on Baseloop credits and nothing on the org's own LinkedIn account; `parallel_research` bills per row, by tier.

## 6. Delivery

A CRM write is planned only when the customer asked for it (the Result topic), and runs after sample approval. Not asked: the list stays in the Baseloop table.

**Same CRM as the source.** Update by the record id that came with the import, `ignoreBlanks` on, so an empty result never erases a value.

**Any other CRM.** Look up by the merged email, update on found, create on not found. Company before contact, then associate: never a flat company name on a contact. Fixed-option properties reject free text, so map to the destination's own list (`resolve_action_options`) or leave the property out of the write.

**Outreach tools.** Only rows whose merged email exists, which means an address the rep or the CRM already held, or a found one the deliverability word calls deliverable. A risky, undeliverable or unknown address is never sequenced, and never an empty lead. LinkedIn outreach takes the profile URL and the name parts instead: Baseloop's own LinkedIn sequence first, another LinkedIn tool only when the team keeps LinkedIn there.

**Anywhere else.** `baseloop_send_http_request` for a custom endpoint, with authentication in a connected HTTP API account (the build rules, "A credential lives in a connection"); a file is exported from the app.

Whatever the destination, the last column is Result, one word per row, and the rep filters on it.

## 7. Offering the next depth

End the plan, and the build report once a depth is verified, with one line naming at most three next depths, deepest first, in this use case's order: complete the person, put them where the rep works, the mobile, the extra facts and the fit. Name the table, the rows and the work in full, so the line reads as a new request.

After depth 1, the three are, deepest first, the extended set from depth 4, then depth 3, then depth 2 in the destination the rep named. After depth 2, they are the growth into the neighbouring use case the rep's own list points at (the whole committee at those accounts, a brief before the call, or a watch on those accounts), then depth 4, then depth 3. Offer, never assume, and never plan the next depth because it seemed obvious.
