<!-- SYNC SOURCE: docs/reference-sources/area-sources.md. Run `bun run references:sync` to refresh. Do not edit directly. -->

# Sources know-how

A source is how rows arrive in a table. This file holds the rules for choosing and setting up a source, and for finding people at a company, which adds rows of its own.
Read it for a direct question or a small change about a source, before planning, creating, running or fixing a source step, and when a review finding needs the rule behind it.

## Rules

- **Choose the right people-finding method**: `li_find_people_at_company` (LinkedIn) vs `custom_ai_agent` with web search vs both. Don't default to building both. LinkedIn works for tech/enterprise/B2B; AI web search works for small businesses, non-tech, or low-LinkedIn-adoption regions. Companies that arrive with a company page, such as the rows of a Sales Navigator company search, take the LinkedIn finder at every size; the AI web search is for companies with no page, and as the fallback. Ask about the target audience before deciding. The full decision guide is "People-Finding Strategy: LinkedIn vs AI Web Search" in `patterns-sources.md`.
- **Webhook as universal ingestion**: external systems (ad platforms, call tools, phone providers, follower trackers, outreach platforms) push data via webhook. Pair with `autoRunOnNewRow: true` so processing starts automatically with zero manual intervention.
- **Per-segment sourcing tables**: create separate import tables per country × vertical × team member. All share identical schema but are owned by different people. This makes parallel sourcing conflict-free and lets each team member manage their own searches independently. Each one sends on to one shared table where enrichment and CRM sync run once.
- **A list from a description: Find leads first**: when the user describes the companies or the people and has no list, the source is a Find leads search ("Find leads", below): it needs no connected account and its preview is free. A Sales Navigator search is the source when the user asks for Sales Navigator, names it or pastes a link. A list the user already has (a table, a CRM list, a file) comes before both.
- **Sales Navigator import**: `li_import_sales_nav_contacts` for a people search, `li_import_sales_nav_companies` for a company search. It needs a Sales Navigator search URL: the link the user pasted, or one built with `build_linkedin_sales_nav_search_url` ("A Sales Navigator search the agent builds", below). Never write a search URL by hand. Ask for the number of records unless the plan already states it. People rows arrive with name, title, profile URL and company, company rows with name, industry, size and page: never buy those again.
- **CRM import**: CRM records come in through the CRM's list import or criteria import with a record limit (for HubSpot `hubspot_contacts_list_import` or `hubspot_contacts_criteria_import`, and the companies versions), never typed in with `create_rows`. `resolve_action_options` on `listId` returns the lists. Other CRMs have their own import actions in `list_actions`. In HubSpot, "leads" means contacts unless the user names the Leads object. With more than 1 account of that CRM connected, set the account the user chose on the import: its default can be another account (the CRM know-how, "Every CRM action is set to the account the user chose").
- **CSV import**: these tools cannot upload a file. The user uploads it in the app: in the workspace, sidebar **Create**, then **Create table**, **Start from a source**, **CSV file**, which creates the table with the file's columns; into an existing table, toolbar **More options**, **Import CSV**. `create_rows` (up to 100 rows per call) is only for a small list the user hands over in the chat.
- **Chrome extension**: a rep saves people one at a time from the browser with the Baseloop Chrome extension, set up in the app under Integrations (`/integrations/chrome-extension`). Each row arrives with name parts, title, company, location, headline, profile URL and LinkedIn id, so do not enrich those again. The extension saves into a table with no other source: create that table without a source field, because a table with a webhook or import source is refused.

### A table's source is fixed at creation

Only `create_table` with `sourceField` attaches a webhook or import. `create_field` rejects source action keys, so a table created without one never gains one: decide the source before creating the table, and never offer to add one to an existing table. When an import can fetch the records, use it even for a sample, sized by its own limit; `create_rows` is for data the user hands over.

### Find leads

A search by filters that Baseloop runs and exports to a new table: `find_leads_companies` or `find_leads_people`. It needs no connection. Both keys can be missing from `list_actions`: `get_action_schema` on the key answers, with `canAccess`, `minimumPlan` and `creditCost`.

1. `find_leads_filter_options` returns the values a filter takes. Put the `value` and the `label` of each chosen option in the filter. Job titles are text; every other list filter takes a looked-up value, never a guessed one.
2. `preview_find_leads` (`searchType` `people` or `companies`, and `filters`) returns up to 25 matches in `rows`, the number of matches in `totalCount`, and a `sourceField`. It costs no credits and adds nothing. The organization gets 10 previews per minute and 100 per day, shared with the Find leads page in the app: never call it in a loop.
3. Show the user the filters in plain words, `totalCount` and a few of the matches. The count goes into the plan and its cost line.
4. To import: `create_table` with the returned `sourceField` as it is, only the record limit changed (`maxCompanies` or `maxContacts`, 1 to 10,000), then "Running a source", below. A run bills per record created or updated (`creditCost.billing`). A second run updates the rows already in the table: count them again in its cost.

The filters are never edited on the field: a changed search is previewed again and exported to a new table. The action's guide does not say which columns the export creates: read `get_table_schema` after the first run, before planning an enrichment step on it. Never say where Find leads data comes from and never name a provider or a network for it: the action's guide forbids it.

### A Sales Navigator search the agent builds

The user wants Sales Navigator and gave no link: build the link with `build_linkedin_sales_nav_search_url`, `searchType` (`people` or `companies`) and `filters`. Pass plain labels (a country, an industry, a headcount band): the tool resolves them and reports each match in `filterResolution`, an `ambiguous` one with its `alternatives`. A label it could not resolve is looked up with `search_linkedin_sales_nav_filter_options`, and the returned id goes into the filter.

It returns `generatedUrl`, the import to use (`actionKey`) and that import's input (`suggestedInput`). With `preview: true` it also returns up to 25 matches and their total (`preview.totalCount`). Show the user the filters as resolved, the alternatives, the total and the link. Import only after their yes: `create_table` with a source field of that `actionKey` and `suggestedInput`, the record limit set to the test's size.

What it needs. Building costs no credits and needs no connected LinkedIn account. Without a connected Sales Navigator account, label lookups run on Baseloop's accounts and share 60 per minute for the organization, and a preview is 1 of 10 per minute and 100 per day. The import needs no connection either. It uses a connected Sales Navigator account by default, and an own-account run needs a Sales Navigator seat on that account: its price and its daily export limit are in the import's guide. That guide can still say the builder exists only in the in-app chat: when the builder is in the tool list, use it.

### Running a source

`create_table` makes an import's source column with `autoRunEnabled: true` and takes no parameter for it. Right after `create_table`, before anything else, switch it off with `update_field` (`autoRunEnabled: false`) on the source field, and confirm it in `get_table_schema`: every runnable column is built with auto-run off, this one too.

**For action-based sources** (HubSpot import, LinkedIn import):
1. Check `get_action_schema` for source-specific sampling controls such as `recordLimit`, `maxJobs`, list selection, criteria, or selected properties.
2. Configure sampling in the source field input when needed; do not create placeholder rows for source imports.
3. Call `run_field` with only the new table ID and the source field ID. Omit `runAction` and `selectedIds`; source imports execute as `entire_set` internally and create or update their own rows.
4. `wait_for_run` and inspect `sourceImportSummary` when available. Imports run 10 to 30+ minutes and `processing` with 0 rows is normal: a `wait_for_run` timeout (2 minutes) is not a failure, so wait again. Never `cancel_run` or re-run a healthy import; a second `run_field` returns `RUN_IN_PROGRESS` with the running `runId`.
5. `list_rows` to verify data was imported. Report row count to user.

**For webhook sources:**
1. `get_table_schema` to find the webhook field ID (type=webhook).
2. `send_webhook_data` with the webhook field's `fieldId` and sample JSON. Use plain, stable payload keys (`name`, `company`), the same on every send: each webhook data column is an extraction column of the webhook field (`extractorFieldId` = the webhook field, `extractionPath` = the key). Give the user the payload shape.
3. `list_rows` to verify. `send_webhook_data` returns before rows commit and creates no run: if rows are missing, re-check once, never re-send.
