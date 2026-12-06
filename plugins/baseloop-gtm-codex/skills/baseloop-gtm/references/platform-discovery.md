<!-- SYNC SOURCE: docs/reference-sources/platform-discovery.md. Run `bun run references:sync` to refresh. Do not edit directly. -->

# Platform Discovery

Baseloop's backend is the source of truth for platform availability, action metadata, and action configuration. Plugin markdown teaches workflow patterns; it must not be treated as an action inventory or schema cache.

## Contents

- Runtime Source of Truth: which call answers what, and that the backend wins
- Facts the Product Answers: prices, credits, plans, limits, models, senders
- When the `list_actions` Catalog Is Large: the compact list and how to price a job from it
- When `list_tables` Comes in Pages
- Metadata Semantics: what each field of an action's metadata means
- Planning Rule
- Build Rule
- Review and Diagnose Rule

## Runtime Source of Truth

Before choosing or configuring provider-specific workflow steps:

1. Call `get_connected_platforms` to learn which providers are connected for the organization.
2. Call `list_actions` to load the current backend action list and metadata.
3. Filter candidate actions by `capabilities` when the workflow needs a semantic job such as CRM lookup, source import, outreach enrollment, AI web research, or notification send.
4. Prefer actions that can run now (`connectionMode` `none` or `optional`, or `required` with `connectionStatus: connected`) and whose metadata does not include `deprecationNotice` (a compact list leaves it out: read it in `get_action_schema`, see "When the `list_actions` Catalog Is Large"). A missing required connection does not remove the action from the plan: see `connectionStatus` below.
5. Prefer stable actions over `isBeta` actions unless the user explicitly asks for beta behavior or no stable equivalent exists. In a compact list, read `isBeta` in `get_action_schema`.
6. Optimize for business outcome per credit, not for the lowest-cost path. Treat `creditCostHint` as context for the workflow tradeoff, not as an automatic tie-breaker. Do not replace enrichment, AI research, validation, QA, or fallback steps with cheaper alternatives when that would materially reduce workflow quality or user value.
7. When multiple actions still tie, break ties deterministically. For tied finalists, call `get_action_schema` as needed, then prefer the action whose `capabilities` most exactly match the needed capability, then the action whose schema can be satisfied from fields already present on the table, then actions with `hasDetailedGuide: true`. If multiple actions still tie, ask the user to choose between the tied action display names with cost, connection, and lifecycle notes; do not pick by `list_actions` order.
8. Call `get_action_schema` before configuring any action field or source field. Use the live config schema, `aiDescription`, `allowedScheduleUnits`, and returned table-aware defaults.
9. Call `resolve_action_options` for dropdowns, enum fields, CRM properties, campaign IDs, Salesforce API names, Send to Table array paths, and any dynamic option set.
10. Call `get_table_schema` before writing field references. Action input templates must use explicit `{{field_name}}` tokens from the live schema, while Send to Table mappings use plain field names.

## Facts the Product Answers

Never state these from memory or from a number written in a skill file. Read them when they matter and say where the figure comes from:

- **The price of an action:** `creditCost` in `get_action_schema`. For a column action, `amount` is the most a row reserves, in credits. For an import, `amount` quotes a reference run of a fixed size, not one row: the action's guide says how to read it. `isFree` says the run costs nothing. `base`, when present, is the typical bill per row for an action that reserves more than it usually bills. Pass the planned configuration as `input` (model, web search, own key, result limits): without it the quote covers the default configuration only. For a field that already exists, `get_table_schema` returns its `creditCost`.
- **How the action bills:** `creditCost.billing` is the billing rule of a paid action. It names the unit charged (`unit`), the credits per unit (`creditsPerUnit`), the most units one row can bill (`maxUnitsPerRecord`) and what a run with no result costs (`zeroResultsCredits`). `rateType` says how to read the rate. Absent, the rate is fixed. `maximum`: the figure is the most a row can cost, so the estimate is an upper bound and the approved sample shows the real cost. `base_plus_usage`: the figure is a base and the bill grows with usage, so say that the test will show the real cost. `description` states when credits are charged, and is what to tell the user (for example "only charged when found" or "charged even with no result"). `zeroResultsCredits: null` means the no-result charge varies with usage: read `description`. When `billing` is absent on a paid action, take the rule from the action's guide (`aiDescription`). If the guide is silent, say that the 1-row test will show it. Never assume a miss is free. For the columns of a table that already exists, `get_table_schema` returns the same `creditCost`, `billing` included: it is the source when reviewing or diagnosing a table that is already built.
- **The balance and the plan:** `get_credit_balance` returns the credits available, the plan's name and the rows run on the org's own keys (`ownKeyRuns`: used, remaining, and whether the plan sets a limit). "Free on the org's own key" in a recipe means the run spends no Baseloop credits; whether the plan limits own-key runs, and what a run past that limit costs, is what `ownKeyRuns` and the action's guide say.
- **Whether the plan includes an action:** `canAccess`, `minimumPlan` and `lockedReason` on the action. Name the plan the product returns, never one from memory.
- **Defaults and limits of an input:** the action's properties in `get_action_schema` (default, minimum, maximum).
- **AI models and research tiers:** `resolve_action_options` on the model field, or the action's schema.
- **LinkedIn senders:** `list_outreach_senders` returns which accounts are switched on, their limits and how many the plan allows.

`creditCostHint` in `list_actions` only says free, paid or variable. It gives no amount: for a figure, read `creditCost`.

## When the `list_actions` Catalog Is Large

A small catalog returns full entries, with every field under Metadata Semantics. A large catalog comes back in 1 of 2 shapes: check which one before choosing an action.

**The compact list.** `actions` is the full array, 1 compact entry per visible action, and the response carries a `nextStep` that points to `get_action_schema`. Every action is there, so filter and compare on it as on a full list. A compact entry holds `key`, `displayName`, `description` (cut short), `provider`, `type`, `creationMethod`, `capabilities`, `canAccess`, `minimumPlan`, `connectionMode`, `connectionPlatform`, `connectionStatus`, `creditCostHint`, `ownKeyMetering` and `hasDetailedGuide`. It does not hold `isBeta`, `isNew`, `deprecationNotice`, `allowedScheduleUnits` or `scheduleAccess`: from the list alone you cannot see that an action is replaced, in beta or can run on a schedule.

- Before settling on an action from a compact list, call `get_action_schema` for it and check `deprecationNotice` and `isBeta` there. When the plan needs a schedule, read `allowedScheduleUnits` and `scheduleAccess` there too.
- A tie is broken the same way, by the steps under Runtime Source of Truth, with the lifecycle fields read from `get_action_schema` for each finalist.
- Baseloop's own actions stay the default, with the stable keys listed under the fallback below, and a `deprecationNotice` is handled as described there.

**The shortened response (fallback).** The response carries `_truncated: true`, and `actions` holds a short `preview` with a `totalItems` count instead of the full list. That preview is a sample, not the catalog.

- Never choose an action because it happens to be in the preview, and never conclude that an action does not exist because it is missing from it.
- Take the action key from the recipe or reference you are following, then confirm it with `get_action_schema` on that key: a key the org cannot use answers with an error or with `canAccess: false`.
- Baseloop's own actions are the default, and their keys are stable: `waterfall_email_enrichment` for a work email, `waterfall_phone_enrichment` for a mobile, `waterfall_contact_enrichment` (Find person profile) and `waterfall_company_enrichment` (Find company profile) for a person's or a company's profile, `li_find_people_at_company` for people at a company. Where a recipe names an action whose schema carries a `deprecationNotice` (the notice on `enrich_contact` and `enrich_company` names the 2 profile actions above), plan the replacement the notice names and say so. A single provider's action (an Apollo or ZoomInfo action, for example) is the choice only when the user names that provider or wants to run on their own key for it.
- Other action keys follow stable patterns you can try directly with `get_action_schema`: a CRM's actions are `<crm>_lookup_object`, `<crm>_create_object` and `<crm>_update_object` (for example `hubspot_update_object`), an outreach tool's add is usually `<tool>_add_to_campaign` (a few tools only create a lead or a contact and have another key), and Baseloop's own LinkedIn sequence is `linkedin_outreach`. A wrong guess answers with an error and costs nothing.
- Say in the plan that the catalog came back shortened, so the build confirms each action the same way.

## When `list_tables` Comes in Pages

In an organization with many tables, `list_tables` with no filter answers in pages: `totalTables` is every table that matches, `returned` is how many this page holds, and `hasNextPage` and `nextOffset` say that more remain. Narrow the call first: `query` returns the tables whose name contains the text, `workspaceId` the tables of 1 workspace, and a narrowed list usually arrives whole. When the whole list is needed, pass `nextOffset` back as `offset` until `hasNextPage` is false, never `offset` plus `limit`: a page can hold fewer tables than asked. Never treat 1 page as the whole organization: a table missing from it may exist, so say `totalTables` when not every page was read. `query` matches the table's name only, not its columns or its rows: what a table holds is read with `get_table_schema` and `list_rows`. When the search for an existing table was done by name only, say so in the plan.

## Metadata Semantics

Use backend action metadata as hints for planning and safeguards:

- `provider`: which platform or Baseloop module owns the action.
- `capabilities`: sparse semantic tags for discovery. Use generic tags first, then provider tags as tie-breakers. Examples: `crm.lookup`, `crm.create`, `crm.update`, `crm.activity`, `crm.source`, `source.import`, `outreach.enroll`, `ai.web_research`, `ai.structured_output`, `notification.send`.
- `connectionMode`: `required` (cannot run until `connectionPlatform` is connected), `optional` (runs on Baseloop credits with no connection; a connected account only changes price and limits, for example Find People and Sales Navigator imports), or `none`.
- `connectionPlatform`: the platform the connection answer is about, when exactly one applies.
- `requiresConnection`: an alias. Read `connectionMode` and `connectionPlatform` instead.
- `connectionStatus`: `connected` or `missing` for `connectionPlatform` in this org. `missing` blocks only when `connectionMode` is `required`: then build and run everything else, leave the dependent steps configured but unrun, and name the connection the user must add. Call `list_actions` again after the org connects or disconnects a platform.
- `canAccess`, `minimumPlan`, `lockedReason`: whether the org's plan includes the action. When `canAccess` is false, do not plan the action: name the plan it needs (`minimumPlan`) and offer the nearest alternative. A compact `list_actions` entry leaves `lockedReason` out: read it in `get_action_schema`.
- `sourceCapabilities.webhook` (top level of the `list_actions` response): whether the org's plan includes inbound webhooks (`canAccess`). Without it `create_table` refuses a webhook source; offer rows routed in from another table or `create_rows` instead.
- `creationMethod`: whether the action is a source/table-creation action or a field action.
- `hasDetailedGuide`: whether `get_action_schema` includes richer `aiDescription` guidance. Read it before designing or building that action.
- `isBeta`, `isNew`, `deprecationNotice`: lifecycle signals. Prefer non-deprecated stable actions. A compact `list_actions` entry leaves them out: read them in `get_action_schema`.
- `creditCostHint`: coarse credit guidance such as `free`, `paid`, or `variable`. Treat it as a planning and ROI hint, then confirm with rung testing before scale.
- `allowedScheduleUnits`: valid schedule units for source actions and for action fields that can be scheduled. Never invent schedule units. A compact `list_actions` entry leaves it out: read it in `get_action_schema`.
- `scheduleAccess`: whether the org's plan allows schedules. If it does not, say so instead of trying to switch one on. A compact entry leaves it out too.

## Planning Rule

Static examples can name common action families, but final action choice must come from `list_actions`. If an action mentioned in plugin docs is missing, renamed, hidden, legacy, deprecated, or disconnected in the runtime list (with a compact list, lifecycle comes from `get_action_schema`), adapt to the current runtime response and explain the setup or migration needed. 1 exception: the Find leads sources (`find_leads_companies`, `find_leads_people`) can be missing from `list_actions` and still exist: `get_action_schema` on the key is the answer.

Capability examples:

- Need a CRM lookup: filter `list_actions` for `capabilities` containing `crm.lookup`, then choose among connected providers such as HubSpot, Salesforce, or future CRM actions.
- Need a CRM write: use `crm.create`, `crm.update`, or `crm.activity` instead of hardcoding one provider's action key.
- Need outreach enrollment: for LinkedIn, Baseloop's own Send to sequence column (`linkedin_outreach`) comes first; for email, or when the team keeps LinkedIn in its own tool, use `outreach.enroll` and pick the connected provider and live campaign schema. See outreach.md.
- Need AI research (`ai.web_research`): default open-ended, multi-source, cited research (ICP fit, funding, hiring, account briefs) to `parallel_research`, which takes typed `outputFields`. Its `processor` tier sets the credits per row: read the tiers and their price from `get_action_schema` with the tier in `input`. The highest tiers run only on the user's own Parallel.ai key. `custom_ai_agent` judges evidence the row already has (score, classify, extract, write). Use `custom_ai_agent` with web search for research only when the user names it, the answer is an array Send to Table fans out, or a specific model is required. With `enableWebSearch: true`, `custom_ai_agent` takes no system prompt and no examples: gather with web search in one column, judge with web search off and the profile in the system prompt in the next.
- Need notification: use `notification.send`, then configure the returned action schema and dynamic destination options.

## Build Rule

Never configure an action from examples alone. The minimum build path for an action field is:

1. `list_actions` for current metadata and connection status.
2. `get_action_schema` for the live flattened config schema and guide.
3. `get_table_schema` for source field names.
4. `resolve_action_options` for every dynamic field.
5. `create_field` or `create_table` with config derived from the live schema.

## Review and Diagnose Rule

When auditing or fixing an existing action field, compare the stored action key and config against the current `list_actions` metadata and `get_action_schema` response. Flag disconnected providers, deprecated or legacy actions, stale option values, missing autoRunConditions on paid or variable-credit actions, and configs that no longer match the live schema.

For `baseloop_send_http_request`, authentication belongs in the connected HTTP API account selected as `auth`, never a key stored in headers, query parameters or a body. The action guide and `creditCost` remain authoritative.
