# Tool Classifications

Tools organized by permission level and cost. Use this to understand which tools are safe to call freely vs. which require caution.

When the login reaches several organizations, every org-scoped tool needs `orgId` in its input, the read-only tools included (`organizationId` is accepted too). `list_organizations` needs none.

## Contents

- Read-Only Tools (Free, No Side Effects)
- Mutation Tools (Modify Data): low risk, medium risk, high risk
- Outreach and sharing tools
- Expensive Tools (Rate Limited), and how each kind of action bills
- Preset Tools
- Template Tools
- Execution Control Tools

## Read-Only Tools (Free, No Side Effects)

These tools only read data. Call them freely for exploration and validation.

| Tool | Purpose |
|------|---------|
| `list_organizations` | See available orgs |
| `list_workspaces` | See workspaces |
| `list_tables` | See all tables |
| `get_table_schema` | Read field definitions |
| `list_views` | See table views |
| `list_rows` | Browse rows with search, filters, and sorting |
| `list_row_ids` | Lightweight row ID pagination for batch operations |
| `get_row_details` | Inspect a single row |
| `list_actions` | See available actions |
| `get_action_schema` | Read action configuration guide |
| `get_connected_platforms` | Check connected integrations |
| `resolve_action_options` | Load dropdown options |
| `find_leads_filter_options` | Look up the values a Find leads filter takes. No credits; lookups by query share 60 per minute for the organization |
| `preview_find_leads` | Preview a Find leads search: up to 25 matches and the number of matches. No credits; 10 per minute and 100 per day for the organization, so never in a loop |
| `search_linkedin_sales_nav_filter_options` | Look up the Sales Navigator option behind a label, for the search builder |
| `build_linkedin_sales_nav_search_url` | Build a Sales Navigator people or company search URL from filters. No credits; it imports nothing. A preview without a connected account is 1 of 10 per minute and 100 per day |
| `get_run_status` | Check run progress |
| `list_runs` | See run history |
| `preview_formula` | Test a formula (no field created) |
| `list_trash` | See deleted workspaces, tables and fields restorable from the Trash |
| `get_credit_balance` | Check the org's remaining credits and plan before work at scale |

## Mutation Tools (Modify Data)

These tools create, update, or delete data.

### Low Risk (Reversible)
| Tool | Risk | Notes |
|------|------|-------|
| `create_workspace` | Low | Can be deleted |
| `update_workspace` | Low | Rename only |
| `create_table` | Low | Can be deleted |
| `update_table` | Low | Rename, move, toggle auto-run |
| `create_field` | Low | Can be deleted |
| `create_fields` | Low | Batch create in one table; prefer it for 3 or more fields |
| `update_field` | Low | Config changes only |
| `create_rows` | Low | Can be deleted |
| `update_row` | Low | Cell values only |
| `create_view` | Low | Can be deleted |
| `update_view` | Low | Config changes |
| `set_view_filters` | Low | Can be removed |
| `delete_view_filters` | Low | Filters only |
| `set_view_sorting` | Low | Can be removed |
| `delete_view_sorting` | Low | Sorting only |
| `reorder_fields` | Low | Field order in a view |
| `update_view_fields` | Low | Show/hide/resize/place fields |
| `send_webhook_data` | Low | Test data ingestion |
| `duplicate_table` | Low | Creates a copy |
| `clone_workspace` | Low | Creates a copy with all tables |
| `clone_field` | Low | Creates a copy of a field with all config |
| `reorder_tables` | Low | Table order within a workspace |
| `restore_from_trash` | Low | Restores a trashed workspace, table or field within 30 days |

A change that switches on auto-run, auto-update of dependents or a schedule starts runs (the tables know-how, "What starts on its own").

### Medium Risk (Data Loss Possible)
| Tool | Risk | Notes |
|------|------|-------|
| `delete_field` | Medium | Moves to the Trash for 30 days; restore with `restore_from_trash` |
| `delete_view` | Medium | View config lost |
| `delete_table` | Medium | Moves to the Trash for 30 days; restore with `restore_from_trash` |
| `delete_workspace` | Medium | Trashes the workspace with all its tables and fields for 30 days; does not need to be empty |

### High Risk (Permanent Data Loss)
| Tool | Risk | Notes |
|------|------|-------|
| `delete_rows` | High | Permanent; rows have no Trash |
| `set_auto_dedupe` | High | Deletes every row whose key column repeats, rows already in the table included; permanent. Get approval naming the table, the column and how many rows would go |

## Outreach and sharing tools

A pause and a do-not-contact entry are undone only by a member, so name the target and get the user's yes first.

| Tool | Notes |
|------|-------|
| `create_outreach_sequence` | Creates a LinkedIn sequence. A new sequence is off and sends nothing: a person switches it on in the app, no tool does |
| `update_outreach_sequence` | Shapes the steps and the texts of a sequence. Read its description first |
| `pause_outreach` | Pauses a sequence, one table's feed or a sender. Only a member resumes |
| `add_outreach_do_not_contact` | Puts a person on the do-not-contact list. Only a member takes someone off the list |
| `refresh_outreach_leads` | Carries a fix to a row to leads already in the sequence. Only after the person said the change should reach those leads |
| `update_outreach_lead_value` | Edits values of 1 lead in a LinkedIn sequence; its table row is never written. A first name, last name, company name or job title edit goes out in every sequence that profile is in. Only when the person asked to change this lead's value, never to fix data on your own. Read its description first |
| `share_workspace`, `unshare_workspace`, `set_workspace_default_access` | Change who can view, edit rows or edit the workflow. Only the workspace owner or an admin can share. Read each description first |

## Expensive Tools (Rate Limited)

These tools consume external API credits or trigger LLM inference. Limited to 20 calls per minute per org.

| Tool | Cost | Notes |
|------|------|-------|
| `run_field` | High | Triggers action execution (enrichment, AI, CRM sync) |
| `run_fields` | High | Triggers multiple actions with dependency ordering |

**Cost depends on the action being run.** No prices are written here: read each action's price from `creditCost` in `get_action_schema`, with the planned configuration in `input`, and the balance from `get_credit_balance` ("Facts the Product Answers" in `platform-discovery.md`). Which AI models an action offers comes from `resolve_action_options` on its model field: models the org cannot use are left out of that list.

How each kind of action bills. The rule itself is `creditCost.billing` on every paid action; the list below is a summary, and where `creditCost.billing` or the action's guide says otherwise, they win:
- Profile enrichment (`waterfall_company_enrichment`, `waterfall_contact_enrichment`; on existing columns `enrich_company`, `enrich_contact`): billed per found record, on a waterfall at the price of the step that found it; a not-found result is free; a `refreshProfile` read is billed per read on top
- `custom_ai_agent`: billed per row, by model; heavy rows and deep web-search runs add an overage on top of the base. Each row reserves more than its base at run start and the unused part is refunded: quote `base`, check affordability against `amount`
- `custom_ai_agent` on the org's own key: free, except Baseloop web search, which is billed per search
- `parallel_research`: billed per row, by tier; the highest tiers need the org's own Parallel key
- Find People (`li_find_people_at_company`): billed per contact found, less with a connected Sales Navigator account
- LinkedIn imports (Sales Navigator companies or contacts, profile engagement): billed per imported row; an import through the org's own connected seat costs nothing but is bound by that seat's daily export quota, which the import's guide states
- Find leads (`find_leads_companies`, `find_leads_people`): billed per record created or updated; the preview is free
- CRM sync, formulas and Send to Table: free

## Preset Tools

Presets let you save a working action configuration and reuse it across tables.

### Read-Only
| Tool | Purpose |
|------|---------|
| `list_presets` | List saved action presets for an action key |

### Mutations (Low Risk)
| Tool | Risk | Notes |
|------|------|-------|
| `create_preset` | Low | Save an action config as a reusable preset |
| `update_preset` | Low | Update preset name, description, or config |
| `delete_preset` | Low | Remove a preset (cannot delete public presets) |

## Template Tools

Workspace templates let you save a workflow structure and clone it for new campaigns.

### Read-Only
| Tool | Purpose |
|------|---------|
| `list_workspace_templates` | See saved workspace templates |

### Mutations (Low Risk)
| Tool | Risk | Notes |
|------|------|-------|
| `mark_workspace_as_template` | Low | Marks an existing workspace as a template |
| `unmark_workspace_as_template` | Low | Removes template marking (workspace preserved) |
| `clone_workspace_template` | Low | Creates a new workspace from a template (structure only, no row data) |

## Execution Control Tools

| Tool | Notes |
|------|-------|
| `cancel_run` | Stops an in-progress run. Never on a healthy source import that is still processing: imports take 10 to 30+ minutes, and a paid import cannot be canceled while it processes |
| `wait_for_run` | Polls until completion (read-only, max 2 min timeout) |
