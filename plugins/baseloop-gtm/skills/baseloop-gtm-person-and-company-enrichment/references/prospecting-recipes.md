# The recipes of Person and company enrichment

10 ways into this use case. A recipe names its chain and adds only its own columns: the topics and the gates are in the core, the chains in their own files. The Person and company enrichment skill uses 1 recipe per request, after the answers: the one whose "When to use" line fits what the request starts from.

## Contents

- Enrich a CSV of contacts with work emails
- Find mobile numbers for a contact list
- Find LinkedIn URLs for a contact list
- Turn a Sales Navigator search into a list with emails
- The right people at a company list
- Turn a web page into a contact list
- Work the CRM leads sales never touched
- Follow up the leads that engaged but never became a deal
- Revive the leads sales worked but never turned into a deal
- One person at a time, from the browser

## Enrich a CSV of contacts with work emails

Recipe: a CSV of contacts
Use case: Person and company enrichment
When to use: the list is a file of contacts, or a few names, and the user wants work emails.
Continues in: chain A, depth 1. The next depths on yes.

Chain A. The user uploads the CSV in the app, which creates the table with the file's columns, or hands over a small list for `create_rows`. Base is one verified work email per row and delivery; everything else is offered. Raw text columns and a repair prompt that names all of them and states that the headers are unreliable. Result: Done, Risky email, Incomplete, No email, Pending.

The profile step (Find person profile) runs on a row where the name, the company or the LinkedIn URL is missing, or where the user chose the basics and the row lacks 1 of them. With "Nothing extra" it runs only on rows with a missing name, company or LinkedIn URL. Never on a row that already holds everything the answers ask for. The repair agent runs only where the profile found nothing, or on a row that lacks what the profile needs to start (chain A, depth 1). The plan line, with the basics: "I add job title, location, industry, company size and head office country where they are missing." With nothing extra: "I fill in what is missing only on rows that lack a name, a company or a LinkedIn URL." The cost line counts the profile step on those rows and the fallback as chain A says (the worst case, said as such), or says the count is known after the upload.

Where the file goes, as the plan's line and the first item of "I need from you". A new table: "You upload the CSV in Baseloop: open your workspace, click Create, then Create table, Start from a source, CSV file. That creates the table." A table that exists (the reuse choice): "You upload the CSV in Baseloop: open the table, click More options, then Import CSV."

## Find mobile numbers for a contact list

Recipe: mobile numbers
Use case: Person and company enrichment
When to use: the user wants mobile numbers for the people on a list, or for 1 contact a rep flags in the CRM.
Continues in: chain A, depths 1 and 3.

Chain A plus depth 3, and a phone column read by content rather than by emptiness. The mobile step runs for every person with a first name, a last name and a company: the limit to people with a verified work email is proposed in the plan, and built only when the user picks it (chain A, depth 3). The enrichment helper carries phrases instead of yes or no, so the rep sees why a row was skipped. A second way in: a rep sets a property on one contact, a CRM workflow posts that record with its id to a webhook table (plan-gated: `sourceCapabilities.webhook` in `list_actions`), and the chain runs for that one person. Built that way it runs one contact at a time, indefinitely, with each provider's number validated before it is accepted.

## Find LinkedIn URLs for a contact list

Recipe: LinkedIn URLs
Use case: Person and company enrichment
When to use: the user wants the LinkedIn profile of each person on a list, or has profile URLs that need checking.
Continues in: chain A, depth 1.

Chain A, with one change: a URL can be checked, never guessed. Resolve the rep's URL with `waterfall_contact_enrichment` (Find person profile), only `linkedinUrl` mapped so the answer comes from the URL, and read the name back. Name matches, keep it. Name differs, resolve the researched URL instead and keep the rep's original visible on the row. Check the name, never the employer: senior people often show a board seat as their main position. Two resolves, a supplied-URL check and a URL check each carrying phrases rather than yes or no, and a merge that reads the check. Result adds No URL.

## Turn a Sales Navigator search into a list with emails

Recipe: a Sales Navigator search
Use case: Person and company enrichment
When to use: the list is a Sales Navigator people search the user already has.
Continues in: chain A, depth 1.

Chain A from a source action: `li_import_sales_nav_contacts` with a people search URL (`https://www.linkedin.com/sales/search/people?query=...`) and `maxContacts`, neither one fabricated: ask the user for both. A user with no link gets one built with `build_linkedin_sales_nav_search_url`, `searchType` `people`, and sees the filters and the link before the import (the sources know-how, which the plan skill holds as `area-sources.md`: "A Sales Navigator search the agent builds"). The import needs no LinkedIn connection. On the org's own connected LinkedIn account (the default when one is connected) it is free, and that account's daily export quota caps the run (the action's guide states the quota); a scheduled re-run restarts from the top of the search rather than paging deeper. On managed access (`useOwnAPI: { "useOwnAPIEnabled": false }`, paid per contact) a filter-based search splits past LinkedIn's 2,500-result window by itself, up to `maxContacts` (its maximum is in `get_action_schema`); a saved-search or lead-list URL cannot be split and stays near 2,500, so ask for the filter URL instead. On the org's own account the daily export quota caps the day however the search is split. For more in one pass, offer managed access (`useOwnAPI: { "useOwnAPIEnabled": false }`, paid per contact), or spread filter URLs the user builds in Sales Navigator over several days, one import table each, each sending into one people table. Rows arrive with name, title, profile URL, company and website, so the repair finds little and only two merges exist. The website is a URL, not a domain: clean it in a formula before the email step. Some out-of-network profiles show an initial instead of a surname, enough to matter and quiet enough to miss, so a row repair helper flags it and the repair chain recovers the surname and the domain: Find person profile first, one narrow agent call only where it found nothing; the email still passes the waterfall.

## The right people at a company list

Recipe: people at a company list
Use case: Person and company enrichment
When to use: the list is companies, and the user asks for the right people at each one.
Continues in: chain B depth 1, then chain A from its first CRM check. Depth 2 of each only when the user asked for the CRM.

Chain B, depth 1, and depth 2 when the user asked for the CRM. Personas and the cap per company are asked before the find step runs, because it is priced per person found. A second way in: a rep flags one company, a CRM workflow posts it with its id to a webhook table, and the people are found and created for that one account. Built that way it runs one account at a time against a fixed title list.

## Turn a web page into a contact list

Recipe: a web page
Use case: Person and company enrichment
When to use: the people are named on a web page.
Continues in: chain A, depth 1, behind a pages table.

Chain A behind a pages table of four columns: the URL, what to extract, the transcriber agent, and the split send. The agent (`custom_ai_agent`, web search on to read the page, `outputFormat: "jsonSchema"`) reads the page as a transcriber, not a researcher: everything the page shows, nothing it does not, returned as an array. `send_to_table` in `send_for_each_item` mode fans it into the people table, with the page URL carried across using a `column:` reference. The `sourceItemKey` is the person's LinkedIn URL where the page shows one, otherwise a per-entry id the transcriber is told to emit on every entry and never leave empty. Keyed on the person's name instead, an entry with no name fails and the second of two people with the same name fails after the first, so the page silently loses rows. The people table then runs chain A; its profile and repair outputs are read by dotted path and there are no merged name columns. The page is one paid call and each person found is one profile step, plus one repair call only where the profile found nothing, because the page shows names and the chain has to find everything else. Result reads Pending from the email step, never from the repair agent: read from the wrong step it says No email on rows where the waterfall never ran.

## Work the CRM leads sales never touched

Recipe: CRM leads never touched
Use case: Person and company enrichment
When to use: CRM contacts nobody in sales ever contacted.
Continues in: chain C.

Chain C. Filter: contacted zero times, no sales activity, no owner. Next step words: Cold intro, Left company, Hand to account owner.

## Follow up the leads that engaged but never became a deal

Recipe: leads that engaged
Use case: Person and company enrichment
When to use: CRM contacts that visited, opened, clicked or filled in a form, and never became a deal.
Continues in: chain C.

Chain C. Filter: visited, opened, clicked or filled in a form, no sales activity, no deal. Engagement properties differ per portal, so read the portal's properties (`resolve_action_options` on the import's criteria) or ask which fields carry engagement before designing the filter. Inbound contacts often arrive as an email address and little else, so the person is rebuilt from the email domain. Re-engage warm only where there is a recent, concrete action to open with: ask which actions count and how far back. Next step words: Re-engage warm, Cold intro, Left company, Hand to account owner.

## Revive the leads sales worked but never turned into a deal

Recipe: leads sales worked
Use case: Person and company enrichment
When to use: CRM contacts sales contacted before, with no deal and no next activity.
Continues in: chain C.

Chain C. Filter on the last contacted date, not the sales activity date, which lags by years: last contacted before the cutoff, contacted count above zero, no deal, no next activity. Reading the real history is part of the recipe, not an option: the notes and the last few emails, both free, gated on the account check. Ask only how deep the read goes, subjects and direction or the full bodies. Weigh by direction, discount sequence sends, and let a rep's own note outrank any email. Where the team draws the re-open line is a judgment, so ask. Next step words: Re-open, Cold re-intro, Left company, Hand to account owner, Do not contact.

## One person at a time, from the browser

Recipe: people saved from the browser
Use case: Person and company enrichment
When to use: a rep saves people 1 at a time with the Baseloop Chrome extension.
Continues in: chain A, in the order this recipe gives: the company first, then the person.

Chain A with the order reversed: qualify the account before spending on the person. A rep sees someone and saves them with the Baseloop Chrome extension (set up in the app under Integrations), and the row arrives already complete: name parts, title, company, location, headline, profile text, profile URL and LinkedIn id, so no repair agent is built at all. The extension saves into a table with no other source: plan a table created without a source field, because a table with a webhook or import source is refused.

What changes: the employer is resolved to its company page from the person's own position list, sent to the companies table, researched and tested against the fit criteria there, and only a person at a company that passed gets a CRM check, an email or a mobile. Disqualified companies then cost nothing at person level, which at a thousand accounts is the whole budget. When a rep brings people one at a time forever, that order is the cheap one.

Two things are asked before the plan: the claim rule, meaning how long the clicking rep holds the contact, what counts as a touch and whether a colleague's record can be reassigned, and the blocklist, meaning the accounts nobody may touch, read by CRM id and by domain from a blocklist table. The employer match between the supplied company name and the profile's position list gets a word on the row when it disagrees; unflagged it fails silently. The second CRM check on the found email is not optional here: without it, writes fail because the address already belongs to another record. The rep reads the outcome in the CRM, on a contact that is owned, tagged and associated, with a note carrying the fit report and the call brief; a view per rep on the pool is the in-app equivalent.
