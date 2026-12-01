<!-- SYNC SOURCE: docs/reference-sources/patterns-qualification.md. Run `bun run references:sync` to refresh. Do not edit directly. -->

# Workflow Patterns: Qualification, scoring and CRM sync

Workflow recipes for common Baseloop GTM patterns. Each pattern shows the architecture (tables + field chains), key decisions, and autoRunCondition gating. The other groups are listed in `workflow-patterns.md`, the index.

## Contents

- Pattern 1: HubSpot Import -> Full ICP Qualification -> Lead Finding -> CRM Sync
- Pattern 13: Multi-Stage Company Qualification Funnel
- Also read, from other groups

**Runtime rule:** Action keys in these recipes are examples from workflows that existed when the pattern was written. Before using any action, call `list_actions` to choose the current backend action and `get_action_schema` to read its live `aiDescription`. If the backend action guide conflicts with a recipe, the backend guide wins.

**Nested-data note:** Patterns below that reference nested action data assume you follow the Nested Data Rule from the build skill: run the source action on 1 row, inspect `fullValue` with `get_row_details`, then reference the value with an inline path (`{{field_name.path.to.value}}`) or create an extraction field with a verified path — deliverable values the user should see get extraction columns, step-to-step wiring goes inline. Never use example paths below without confirming them against actual action output.

---

## Pattern 1: HubSpot Import -> Full ICP Qualification -> Lead Finding -> CRM Sync

**Goal:** Import companies from HubSpot, enrich with LinkedIn company data from an external provider, qualify against ICP criteria (staff count, office count, employee distribution), find decision-makers, sync back to HubSpot with full audit trail.

### Architecture

```
HubSpot Import → Enrich & Qualify → Qualified Companies → All Leads
                                                            ├→ Email Campaign
                                                            ├→ Li+Phone
                                                            └→ Only LI
```

**Table 1: HubSpot Import** (source)
| # | Field | Action | autoRunCondition | Purpose |
|---|---|---|---|---|
| 1 | Source | `hubspot_companies_list_import` | none | Import from a HubSpot list (static or dynamic) |
| 2 | Send to Enrichment | `send_to_table` | always | Route to enrichment table |

**Table 2: Enrich & Qualify** (many fields)
| # | Field | Action | autoRunCondition | Purpose |
|---|---|---|---|---|
| 1 | LinkedIn Slug | formula | — | Extract slug from LinkedIn URL |
| 2 | LinkedIn Enrichment | `baseloop_send_http_request` | slug `notNull` | LinkedIn company data (staff, HQ, offices, description) |
| 3 | Employee Distribution | `baseloop_send_http_request` | LinkedIn enrichment `notNull` | Employee distribution by country |
| 4 | Country Employee Counts | `custom_ai_agent` | distribution `notNull` | Extract country list from distribution data |
| 5 | Office Location Counter | `custom_ai_agent` | LinkedIn enrichment `notNull` | Count offices per country |
| 6 | Employee Movements | `custom_ai_agent` | distribution `notNull` | Headcount movement analysis |
| 7 | Segment Classification | `custom_ai_agent` | LinkedIn enrichment `notNull` | Classify company segment |
| 8 | Staff Qualification | formula | — | ≥200 employees = Qualified |
| 9 | Country Count | formula | — | Count countries (EU-27 = 1) |
| 10 | Country Qualification | formula | — | >1 country = Qualified |
| 11 | ICP Check | formula | — | All 3 quals pass = Qualified |
| 12 | HubSpot Update | `hubspot_update_object` | ICP Check `notNull` | Push enrichment back to HubSpot |
| 13 | HubSpot Engagement | `hubspot_create_engagement` | Note Needed = yes | Create note with ICP summary |
| 14 | Send to Qualified | `send_to_table` | ICP Check = "Qualified" | Route qualified companies |

**Table 3: Qualified Companies** (`autoRunOnNewRow: true`)
| # | Field | Action | autoRunCondition | Purpose |
|---|---|---|---|---|
| 1 | Research: Trigger Events | `custom_ai_agent` | always | Office expansions, funding (web search) |
| 2 | Research: Hiring Intel | `custom_ai_agent` | always | Hiring patterns, remote/local |
| 3-9 | Find People (7x) | `li_find_people_at_company` | research `notNull` | Multiple persona searches (see below) |

Open research like rows 1 and 2 goes to `parallel_research` by default (see "Research Columns: Gather, Then Judge").

**Multi-persona Find People** — 7 different searches per company:
- Champions: IT Manager, IT Ops Manager, IT Infrastructure Manager
- Budget holders: Rapid-Growth Startups, Tech Scale-Ups, Mid-Sized Companies, Large Companies

Each search targets different roles/seniority based on the company segment. All seven write their contacts straight into the All Leads table through their `destinationListId`. Never add Send to Table after Find People: it duplicates the contacts.

**Table 4: All Leads** (`autoRunOnNewRow: true`)
| # | Field | Action | autoRunCondition | Purpose |
|---|---|---|---|---|
| 1 | Lookup Parent Company | `lookup_single_record` | always | Pull company data (AE, HubSpot ID, trigger events) |
| 2 | HubSpot Lookup | `hubspot_lookup_object` | always | Check if contact exists in HubSpot |
| 3 | Email Enrichment | `waterfall_email_enrichment` | always | Find work email |
| 4 | Phone Enrichment | `waterfall_phone_enrichment` | always | Find phone number |
| 5 | Timezone | `custom_ai_agent` | location `notNull` | Determine IANA timezone |
| 6 | LI Description Summary | `custom_ai_agent` | always | Summarize LinkedIn description |
| 7 | Email Check | formula | — | Domain match verification |
| 8 | Contact Summary (HTML) | formula | — | HTML note for HubSpot |
| 9 | Cold Call Summary | formula | — | Text summary for sales reps |
| 10 | HubSpot Create | `hubspot_create_object` | lookup `isNotFound` AND email `notNull` | Create contact with every property the update writes |
| 11 | HubSpot Update | `hubspot_update_object` | lookup `isFound` | Update found contacts with enrichment |
| 12 | HubSpot Engagement | `hubspot_create_engagement` | Note Needed = yes | Contact summary note |
| 13 | Email Campaign | `send_to_table` | email `notNull` | Route to email outreach |
| 14 | Li+Phone | `send_to_table` | phone `notNull` AND email `null` | Route to LinkedIn + phone |
| 15 | Only LI | `send_to_table` | email `null` AND phone `null` | Route to LinkedIn only |

The LinkedIn tables do not end at the route: each gets a Send to sequence column (`linkedin_outreach`) that enrols its rows in a LinkedIn sequence in Baseloop, created and configured by the agent and switched on by a person (outreach.md). Another LinkedIn tool takes its place only when the team says they run LinkedIn there.

### Key Decisions
- **Enrichment stack (an example)**: LinkedIn slug formula → external enrichment HTTP request → employee distribution HTTP request → AI agents for structured extraction → formula gates. Company enrichment defaults to Find company profile (`waterfall_company_enrichment`) (see "Standard Enrichment Stack" under Cross-Cutting Strategies).
- **Formula-based ICP gates**: Three cheap formula checks combine into one ICP Check before expensive AI research. The thresholds here (staff ≥200, country count >1, office count >1) are an example: ask the user for theirs.
- **Multi-persona findPeople**: 7 different search queries per company targeting different buyer roles. Each company segment gets different budget-holder searches.
- **Lookup back to parent**: Leads table uses `lookup_single_record` to pull company data (AE assignment, HubSpot ID, trigger events) from the qualified companies table.
- **Triple campaign routing**: Leads sorted into 3 outreach channels based on available contact info.
- **HubSpot audit trail**: Engagement notes created at every stage — qualified, disqualified (with reason), research findings.
- **`autoRunOnNewRow: true`** on downstream tables: When Send to Table or Find People creates rows, all fields cascade automatically.

---

## Pattern 13: Multi-Stage Company Qualification Funnel

**Goal:** Take raw LinkedIn imports from multiple sourcing tables, dedup and validate websites, qualify companies (business model, competitor detection, CRM usage), split into segments, then deep-enrich only qualified companies with intelligence, funding, hiring signals, and traffic data.

### Architecture

```
Multiple LinkedIn import tables (region and company-size partitioned)
  → Qualification RAW Leads (dedup aggregation)
    → Companies Dedup (AI website validation)
      → Companies Qualification (business model, technology stack, competitor)
        ├→ FIT SaaS/Platform Companies
        ├→ FIT Service Companies
        ├→ Potential Partners: Consultants
        └→ Potential Partners: RevOps Agencies
            ↓
    SaaS/Service Campaign workspace:
      Companies: Master List (intelligence, funding, hiring, traffic, competitor)
        → People: Master List (persona classification)
          ├→ Outbound (AI email sequence + outreach platform)
          ├→ CRM Enrichment (same chain for existing CRM contacts)
          └→ Inbound/PLG (traffic-qualified leads)
```

**Table 1: Companies Dedup** (`autoRunOnNewRow: true`)
| # | Field | Action | autoRunCondition | Purpose |
|---|---|---|---|---|
| 1 | Company Website Finder | `custom_ai_agent` | website null OR contains bit.ly/linktr/hubs.ly | Resolve shortened URLs, find missing websites |
| 2 | Merged Company Website | formula | — | Prioritize found website over LinkedIn-provided one |
| 3 | Send to Table | `send_to_table` | always | Route to qualification |

**Table 2: Companies Qualification** (`autoRunOnNewRow: true`)
| # | Field | Action | autoRunCondition | Purpose |
|---|---|---|---|---|
| 1 | Company Status | `custom_ai_agent` | always | Validate website is live, get basic info |
| 2 | Company HQ Region | `custom_ai_agent` | always | Classify HQ region |
| 3 | Research Business Model | `custom_ai_agent` | always | Classify: SaaS/Platform/Service/Agency |
| 4 | Research Company Type | `custom_ai_agent` | always | Classify company type |
| 5 | Competitor Research | `custom_ai_agent` | always | Check for competitor usage |
| 6 | Technology stack detection | current technology-stack action from `list_actions` | always | Detect technology stack |
| 7 | CRM Detection | `custom_ai_agent` | technology stack result `isFound` | Extract CRM from tech stack: HubSpot/Salesforce/Unknown |
| 8 | SaaS/Platform | `send_to_table` | business model = "SaaS" or "Platform" | Route to FIT SaaS |
| 9 | Service | `send_to_table` | business model = "Service" | Route to FIT Service |
| 10 | RevOps Agency | `send_to_table` | company type = "Agency" | Route to Partners |

**Table 3: Companies Master List** (many fields)
| # | Field | Action | autoRunCondition | Purpose |
|---|---|---|---|---|
| 1 | ❌ Exclusion | `lookup_multiple_records` | always | Check against HubSpot exclusion list |
| 2 | Lookup Object | `hubspot_lookup_object` | always | Get CRM lifecycle stage, campaign status |
| 3 | Company Intelligence | `custom_ai_agent` (web search) | always | Extract: company overview, target market, personas, prospecting signals |
| 4 | Go-To-Market Motion | `custom_ai_agent` (web search) | always | Classify: PLG/SLG/Hybrid |
| 5 | Funding Stage | `custom_ai_agent` (web search) | always | Stage/Amount/Date |
| 6 | Hiring Signals | `custom_ai_agent` (web search) | always | Find careers page URL, empty when none |
| 7 | Extract GTM Roles | `custom_ai_agent` (web search) | careers URL `notNull` | List open GTM roles + job URLs |
| 8 | Competitor Check: Open Jobs | `custom_ai_agent` (web search) | Hiring GTM = true | Check job descriptions for competitor mentions |
| 9 | Competitor Check: Leads | `custom_ai_agent` | lookup result `notNull` | Scan employee profiles for competitor signals |
| 10 | Competitor Usage Status | formula | — | Merge both competitor signals |
| 11 | Domain Traffic | `baseloop_send_http_request` | always | Traffic estimation API |
| 12 | Traffic Level | formula | — | ≥50K = "Qualified for Inbound" |
| 13 | HubSpot Create | `hubspot_create_object` | lookup `isNotFound` | Create with every property the update writes |
| 14 | HubSpot Update | `hubspot_update_object` | lookup `isFound` | Update the record the lookup found |
| 15 | Company HS ID | formula | none | For downstream tables: lookup ID, else created ID. The update reads the lookup ID and is never gated on this |

The research rows (3 to 8) go to `parallel_research` by default; the classification rows read its output with web search off (see "Research Columns: Gather, Then Judge").

### Key Decisions
- **Website validation before everything**: Shortened URLs (bit.ly, linktr.ee) and missing websites break all downstream enrichment. Fix once at the dedup stage.
- **Technology-stack evidence for CRM detection**: Technology-stack detection is more reliable than AI guessing from the website. The AI agent classifies the detected stack output.
- **Triple-signal competitor detection**: Employee profiles + job postings + formula merge. Two independent AI research paths catch different signals (existing usage vs planned adoption via hiring).
- **Traffic as channel routing signal**: Domain traffic determines whether leads go to Outbound (low traffic) or Inbound/PLG (high traffic). Free formula check gates an entire channel.
- **Intelligence done once at company level**: Company Intelligence, GTM Motion, Funding, Hiring — all done on the Companies Master List. Downstream contact tables pull all these fields via `lookup_single_record`. Never duplicate company research per contact.
- **Segment split creates parallel workspaces**: SaaS and Service companies get identical workflow structures but separate workspaces. Each workspace has: Companies Master List → People Master List → Outbound/CRM Enrichment/Inbound/SL Leads.
- **Partner identification as routing outcome**: Qualification doesn't just split SaaS/Service — it also routes consultants and agencies to a separate Partners workspace.

---

## Also read, from other groups

The file is in this skill's references.

| Pattern or strategy | File | Why |
|---|---|---|
| Pattern 3: Webhook-Sourced Workflow (External System Triggers) | `patterns-sources.md` | the whole piece matters here too |
| Pattern 5: External Scoring Data -> Enrichment -> HubSpot | `patterns-crm.md` | the whole piece matters here too |
