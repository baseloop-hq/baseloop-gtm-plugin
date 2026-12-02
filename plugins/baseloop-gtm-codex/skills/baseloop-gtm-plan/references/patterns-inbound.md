<!-- SYNC SOURCE: docs/reference-sources/patterns-inbound.md. Run `bun run references:sync` to refresh. Do not edit directly. -->

# Workflow Patterns: Inbound leads

Workflow recipes for common Baseloop GTM patterns. Each pattern shows the architecture (tables + field chains), key decisions, and autoRunCondition gating. The other groups are listed in `workflow-patterns.md`, the index.

## Contents

- Pattern 2: Content Magnet / Inbound Leads -> Account Qualification
- Pattern 7: Content Magnet with Email Verification + Job Change Detection
- Multi-Content-Asset Attribution

**Runtime rule:** Action keys in these recipes are examples from workflows that existed when the pattern was written. Before using any action, call `list_actions` to choose the current backend action and `get_action_schema` to read its live `aiDescription`. If the backend action guide conflicts with a recipe, the backend guide wins.

**Nested-data note:** Patterns below that reference nested action data assume you follow the Nested Data Rule from the build skill: run the source action on 1 row, inspect `fullValue` with `get_row_details`, then reference the value with an inline path (`{{field_name.path.to.value}}`) or create an extraction field with a verified path — deliverable values the user should see get extraction columns, step-to-step wiring goes inline. Never use example paths below without confirming them against actual action output.

---

## Pattern 2: Content Magnet / Inbound Leads -> Account Qualification

**Goal:** Leads come in from content downloads (reports, webinars). Qualify the account, not just the contact. Create engagement notes explaining why each account was qualified or disqualified.

### Architecture

```
1. ALL LEADS (webhook) → 2. Account Qualification → 3. Enrich Qualified Leads
                                ↕ blocklist check
```

**Table 1: ALL LEADS** (source: webhook from content platform)
| # | Field | Action | autoRunCondition | Purpose |
|---|---|---|---|---|
| — | Input | webhook/import | — | Content type, contact info, email verification results |

Tracks content attribution: `content_type` (report, webinar) and `content_name` (specific asset). Also receives email verification data (`email_freemail`, `email_quality`, `email_result`).

**Table 2: Account Qualification** (`autoRunOnNewRow: true`, many fields)
| # | Field | Action | autoRunCondition | Purpose |
|---|---|---|---|---|
| 1 | LinkedIn URL Finder | `custom_ai_agent` | LI URL missing | Find company LinkedIn URL when missing |
| 2 | LinkedIn Slug | formula | — | Extract slug from found URL |
| 3 | Blocklist Lookup | `lookup_single_record` | always | Check against master blocklist table |
| 4 | LinkedIn Enrichment | `baseloop_send_http_request` | slug `notNull` | LinkedIn company data |
| 5 | Employee Distribution | `baseloop_send_http_request` | LinkedIn enrichment `notNull` | Employee distribution |
| 6 | Employee Location Summary | `custom_ai_agent` | distribution `notNull` | Country extraction |
| 7 | Office Locations Counter | `custom_ai_agent` | LinkedIn enrichment `notNull` | Office count per country |
| 8 | Size Qualification | formula | — | at or above the threshold = Qualified |
| 9 | Country Qualification | formula | — | ≥2 countries = Qualified |
| 10 | Office Qualification | formula | — | ≥2 offices = Qualified |
| 11-16 | Engagement Notes (6x) | `hubspot_create_engagement` | varies | Different note per outcome |
| 17 | Send to Enrichment | `send_to_table` | all quals pass | Route qualified leads |

### Key Decisions
- **AI-powered LinkedIn URL finding**: When HubSpot data doesn't include a LinkedIn URL, an AI agent searches for it before external enrichment can proceed.
- **Blocklist check**: `lookup_single_record` against a "Master CRM Blocklist" table (closed-won + churned accounts). Gates all downstream processing.
- **6 different engagement notes**: size disqualified, country count disqualified, office count disqualified, LinkedIn not found, LinkedIn not accessible, ICP qualified. Full CRM audit trail explaining every decision.
- **Content attribution preserved**: Content type/name flows through the workflow so outreach can reference which asset the lead downloaded.

---

## Pattern 7: Content Magnet with Email Verification + Job Change Detection

**Goal:** Inbound content download leads → verify email quality → qualify account → enrich qualified leads with LinkedIn profile data → detect job changes → update CRM.

### Architecture

```
A. Leads (Report download 1) ──┬── Send to ALL LEADS ──→ 1. ALL LEADS (passive)
B. Leads (Report download 2) ──┘         │
                                            ↓ Send to Account Qualification
                                   2. Account Qualification (6 engagement notes)
                                            │
                                            ↓ Send to Enrichment
                                   3. Enrich Qualified Leads (job change detection)
```

**Content-Specific Source Tables** (one per asset)
| # | Field | Action | autoRunCondition | Purpose |
|---|---|---|---|---|
| 1 | Source | `hubspot_contacts_list_import` | — | Import contacts who downloaded this asset |
| 2 | Lookup Company | `hubspot_lookup_object` | always | Get company domain + additional domains |
| 3 | Email Verification | `baseloop_send_http_request` | always | Email verification (freemail, quality, result) |
| 4 | Content Type | formula | — | Literal: "Report" |
| 5 | Content Name | formula | — | Literal: specific asset name for attribution |
| 6 | LinkedIn URL Finder | `custom_ai_agent` | LI URL missing | AI-powered URL discovery |
| 7 | Send to Account Qual | `send_to_table` | always | Route to qualification |
| 8 | Send to ALL LEADS | `send_to_table` | always | Route to passive aggregation |
| 9 | NOTE: Bad Email | `hubspot_create_engagement` | email_quality = "bad" | CRM note for bad emails |

**Table 3: Enrich Qualified Leads** (`autoRunOnNewRow: true`)
| # | Field | Action | autoRunCondition | Purpose |
|---|---|---|---|---|
| 1 | Lookup Contact | `hubspot_lookup_object` | always | Get current CRM data |
| 2 | Lookup Company | `hubspot_lookup_object` | always | Get company domain, LinkedIn URL |
| 3 | Profile Search | `baseloop_send_http_request` | always | Search for LinkedIn profile URL |
| 4 | Profile Enrichment | `baseloop_send_http_request` | profile URL `notNull` | Enrich LinkedIn profile (positions history) |
| 5 | Latest Job Title | formula | — | Extract most recent title from positions |
| 6 | Latest Company Name | formula | — | Extract current company from positions |
| 7 | Company Name Match | formula | — | Compare old vs new company (true/false/unsure) |
| 8 | Company Change Alert | formula | — | HTML alert when mismatch detected |
| 9 | Target Role Filter | formula | — | Check if title matches target role |
| 10 | Phone | `waterfall_phone_enrichment` | always | Find phone number |
| 11 | Update Object | `hubspot_update_object` | always | Push enriched data to CRM |
| 12 | Create Engagement | `hubspot_create_engagement` | Note Needed = yes | Enrichment summary note |

### Key Decisions
- **Multi-asset funnel merging**: Each content asset (report, webinar) gets its own source table with literal content-source formulas. All merge into a single ALL LEADS table, then flow to centralized account qualification.
- **Email verification gate**: Email verification API via `baseloop_send_http_request` runs before routing. Bad emails get a CRM engagement note. This prevents wasting enrichment credits on invalid contacts.
- **Job change detection**: The enrichment table pulls current LinkedIn profile data, extracts the latest company name, and compares against CRM records. Mismatches trigger a "Company Change Alert" — a signal that the contact may have moved to a new company.
- **Passive aggregation table**: ALL LEADS stores every inbound lead with content attribution but runs no processing. It's a reporting/analytics table.

---

### Multi-Content-Asset Attribution
When multiple content assets feed the same workflow, tag each with:
- "Content Type" formula (literal: "Report", "Webinar", etc.)
- "Content Name" formula (literal: specific asset name)
These flow through Send to Table so outreach can reference which asset the lead engaged with.
