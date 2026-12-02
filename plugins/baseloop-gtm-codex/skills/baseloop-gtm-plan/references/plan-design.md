# Designing a workflow that has no standard recipe

The 5 design steps for a goal with no standard recipe. The plan skill reads this in Phase 2, after the survey and before any question: what it tells you to ask goes into the round. A goal with a standard recipe takes its tables and its gates from the recipe and does not need this file.

### 1. Identify entity types
What data entities are involved? Companies, contacts, deals? Each gets its own table.

### 2. Map the data flow
For each table, define the field chain in order:
- **Source**: Where does data come from? (LinkedIn import, HubSpot list, webhook, manual). Name the source of every table the plan creates; if the user has not said, ask before presenting the plan. Never plan a table whose rows "will be imported later". CRM records come in through a source import with a filter and a record limit, never typed in with `create_rows`, which is for data the user hands over. `area-sources.md` holds the rule that a table's source is fixed at creation.
- **Enrichment**: What data needs to be added? (Find company profile `waterfall_company_enrichment`, Find person profile `waterfall_contact_enrichment`, email/phone enrichment)
- **Research**: `parallel_research` for open-ended, cited research; `custom_ai_agent` to judge evidence the row already has. 2 jobs, 2 columns: "Research Columns: Gather, Then Judge" in `patterns-ai-research.md`.
- **People finding**: If the workflow needs to find contacts at companies, choose the method by the target audience: `area-sources.md`, "Choose the right people-finding method". If target audience, region, or buyer channel is unclear, ask before choosing LinkedIn, AI web search, or both.
- **Qualification**: What filtering/scoring is needed? (formula, `custom_ai_agent`, or another current AI/web-research action from `list_actions`). Use formulas only for compact deterministic logic; use `custom_ai_agent` for semantic or high-cardinality classification such as deciding whether a mixed location value is a country or a city.
- **Routing**: Does data flow to other tables? (send_to_table with mode and field mappings)
- **Sync**: Does data go to a CRM? (the connected CRM's lookup, create and update actions)
- **Outreach**: Do people get contacted? Then "A plan that contacts people" in the plan skill's Phase 2 applies.

### 3. Define the run conditions
Which fields gate on which upstream results? Apply outcome-preserving gates:
- Deterministic gates: formulas, lookups, blocklists, and required non-null source values
- Enrichment and people-finding: run when the row is still in the selected audience and the output improves coverage, confidence, routing, or CRM integrity
- AI + web research: gate on meaningful prerequisites or missing deterministic data, but keep it when it materially improves the workflow's selected tier

### 4. Check CRM integrity
Any CRM sync MUST follow the lookup-before-create pattern: `area-crm.md`, "Look up before create". The plan shows the lookup, the create, the update and the sample review before the first write, each as its own step.

### 5. Plan recurring refresh
When data must stay fresh, use native schedules (on the import field and on action fields) before any outside scheduler. Follow "Schedule chains" in `patterns-tables.md`: schedule only the columns that must be fresh every cycle, the rest follow through `autoUpdateDependents`. Switch `autoRunOnNewRow` on for a scheduled import's table so its new rows move on. State the rows per fire (the rows its run condition admits; `table.rowCount` is the ceiling), and what else the `autoUpdateDependents` switch would re-run on that table: if it already runs other action columns, offer a separate monitor table. The mechanics of a schedule are in `area-tables.md`, "Schedules".
