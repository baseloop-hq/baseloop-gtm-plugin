# The full plan: its format and its checks

The format of the full plan, with the cost and risk checks every plan passes. The plan skill reads this in Phase 3 before any plan is written, and again when the user asks for "details" and when the plan is handed to the build.

## Before any plan is written

Use runtime metadata to choose actions: prefer connected providers and non-deprecated stable actions. Treat `creditCostHint` as context for the cost/value tradeoff, not as the deciding factor. If the best action requires a missing connection, call it out as a setup prerequisite instead of silently swapping in a weaker workflow.

Default to the workflow with the best expected business outcome per credit, not the lowest-cost path. Higher-confidence steps are appropriate when they materially improve coverage, confidence, CRM integrity, deduplication, contact quality, deliverability, or downstream conversion. Do not remove enrichment, validation, fallback, or QA solely to lower the estimate.

How a plan ends: the short plan ends on its closing line ("build" or "details") and carries no offer. A line that names next depths, which a recipe or the plan rules ask for, closes the full plan and the build report only.

## The sections of the full plan, in this order

### Workspace

A new workflow gets a new workspace named after it. Use an existing one only when the user named it or the new tables read from or feed tables there.

### Tables

For each table:
- **Name** and entity type
- **Source** (how data gets in)
- **Field chain** (ordered list: what each column does in plain words, the condition it runs on, its purpose)
- **Send to Table connections** (if routing to other tables, specify mode and key mappings)

The plan handed to the build also names the action key of each step. On "details" the user reads the plan without the keys, unless they ask for the technical version.

### Data Flow Diagram

Show the table-to-table flow:
```
[Companies] --one row per person found--> [Contacts] --create the contact--> HubSpot
```

### Cost Estimate

Follow the cost rule in `cost-estimation.md` ("When to Raise Cost With the User"): a full section when the work would use 10% or more of the credits available or the user asked what it costs, otherwise one sentence with the estimate, which then stands in place of this section. Approximate credit cost per row flowing through the full workflow. Note which actions are free vs. paid. Read each price from `creditCost` in `get_action_schema`, with the planned configuration in `input`, and the balance from `get_credit_balance` (`platform-discovery.md`, "Facts the Product Answers"). State no credit figure that a tool did not return, and say which figures are still unknown until the 1-row test.

When it would help the user choose between materially different cost-quality paths, briefly present tiers and mark **Recommended** as the default:
- **Core**: simpler path; explain the expected quality, coverage, or confidence tradeoff.
- **Recommended**: best outcome per credit; include the steps that materially improve the workflow.
- **High confidence**: extra enrichment, fallback research, QA, or validation for higher coverage and lower operational risk.

Include an **Outcome rationale** explaining how the recommended steps improve coverage, confidence, reliability, or downstream results. If a simpler option exists, state the expected tradeoff.

### Risks and Considerations

Flag any concerns: missing integrations, data quality requirements, rate limits, non-deterministic steps.

Standard risk items to check:
- **Company domain availability:** If the workflow enriches contacts and the enrichment may return null for `companyWebsite`, the plan must include a gated AI domain resolution step (custom_ai_agent with web search; it then takes no system prompt, so the instructions go in the prompt) before HubSpot company lookup. Flag this as a variable-cost step in the estimate.
- **Duplicate producers:** check what the upstream action already returns before adding a producer. Find People rows carry the LinkedIn URL, headline, role and company; Sales Navigator import rows already carry profile and company columns. Add a second producer only as a fallback gated on the first finding nothing (`isNotFound`, or `hasError` for a provider error).
- **Plan-gated actions:** read `canAccess` and `minimumPlan` for each planned action from `list_actions` (webhook sources: `sourceCapabilities.webhook`; schedules: `scheduleAccess`, from `get_action_schema` when the list is compact). Do not plan a step whose `canAccess` is false; name the plan it needs.
- **Inputs the plan cannot invent:** a persona inferred from a website is a hypothesis to confirm. Outbound copy needs a campaign brief with real examples. A Sales Navigator import needs a real search URL: the user's own link, or one built with `build_linkedin_sales_nav_search_url` and shown to the user. Never write one by hand.

### Testing Strategy

Define how the workflow will be validated before running on the full dataset:

1. **1-row checkpoints**: for each table, what does a successful 1-row test look like? (Expected output values, expected row count in destination tables, expected CRM state)
2. **10-row scope**: 10 rows through the full chain. What to verify at scale (error rate, data quality, CRM dedup).
3. **Test cost**: only when the cost rule calls for the full cost section (the work would use 10% or more of the credits available, or the user asked): estimated credits for the 1-row run (1 row × full chain) + the 10-row run (10 rows × full chain). Under the 10% line the one sentence under "Cost Estimate" covers it.
4. **Full-scale cost**: estimated credits for all rows, in that same sentence or section. This number will be reported to the user before the full run.
5. **Full-run batch strategy**: for tables with >100 rows, plan to use `list_row_ids` (with `hasNotRun` filter) to paginate row IDs, then batch through `run_fields` with `rowIds` (100 rows per batch).
6. **Approval points**: say them in the plan, in these words or close to them: the full run starts only after the user has seen the 10-row results and approved it. Before any write to a CRM, the user reviews real sample rows, with the values to be written next to what the CRM holds now, and approves. Before anyone is contacted, the user approves the people and the texts, and a person starts the send.

### Run Intent

State what the build creates (tables, fields, CRM records, campaign adds), what it re-runs, and which existing cells or CRM fields it overwrites. For each key output, name its source and whether it can arrive empty.
