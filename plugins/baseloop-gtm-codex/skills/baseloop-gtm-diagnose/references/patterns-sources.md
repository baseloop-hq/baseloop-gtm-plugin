<!-- SYNC SOURCE: docs/reference-sources/patterns-sources.md. Run `bun run references:sync` to refresh. Do not edit directly. -->

# Workflow Patterns: Sources and finding people

Workflow recipes for common Baseloop GTM patterns. Each pattern shows the architecture (tables + field chains), key decisions, and autoRunCondition gating. The other groups are listed in `workflow-patterns.md`, the index.

## Contents

- Pattern 3: Webhook-Sourced Workflow (External System Triggers)
- Pattern 4: Dual Entry Point Workflow
- Pattern 8: LinkedIn Ad Engagement → Workflow
- Webhook as Universal Data Ingestion
- Per-Person Per-Segment Sourcing Tables
- People-Finding Strategy: LinkedIn vs AI Web Search
- Also read, from other groups

**Runtime rule:** Action keys in these recipes are examples from workflows that existed when the pattern was written. Before using any action, call `list_actions` to choose the current backend action and `get_action_schema` to read its live `aiDescription`. If the backend action guide conflicts with a recipe, the backend guide wins.

**Nested-data note:** Patterns below that reference nested action data assume you follow the Nested Data Rule from the build skill: run the source action on 1 row, inspect `fullValue` with `get_row_details`, then reference the value with an inline path (`{{field_name.path.to.value}}`) or create an extraction field with a verified path — deliverable values the user should see get extraction columns, step-to-step wiring goes inline. Never use example paths below without confirming them against actual action output.

---

## Pattern 3: Webhook-Sourced Workflow (External System Triggers)

**Goal:** External system (e.g., LinkedIn follower events) pushes data via webhook → enrich → qualify → find people → sync to HubSpot.

### Architecture

```
Qualified Accounts (webhook) → Qualified Contacts
         ↕ blocklist
         ↕ HubSpot lookup/create
```

**Table 1: Qualified Accounts** (source: webhook)
| # | Field | Action | autoRunCondition | Purpose |
|---|---|---|---|---|
| 1 | Webhook | webhook | — | External system pushes company data |
| 2 | Blocklist Lookup | `lookup_single_record` | always | Check against blocklist |
| 3 | LinkedIn Enrichment | `enrich_company` | blocklist `isNotFound` | Company page with every office (`locations`), which the office count needs; for size, industry and HQ alone, Find company profile (`waterfall_company_enrichment`) |
| 4 | Office Count | `custom_ai_agent` | LinkedIn enrichment `notNull` | Count offices |
| 5 | Qualification Status | `custom_ai_agent` | LinkedIn enrichment `notNull` | Movement analysis |
| 6 | Segment Classification | `custom_ai_agent` | LinkedIn enrichment `notNull` | Classify segment |
| 7 | ICP Check | `custom_ai_agent` | all enrichment `notNull` | Final ICP decision |
| 8 | HubSpot Lookup | `hubspot_lookup_object` | ICP = Qualified | Check if company exists |
| 9 | HubSpot Create | `hubspot_create_object` | lookup `isNotFound` | Create company with every property the update writes |
| 10 | HubSpot Update | `hubspot_update_object` | lookup `isFound` | Update found companies with data |
| 11 | Find People | `li_find_people_at_company` | ICP = Qualified | Find contacts |
| 12 | HubSpot Engagement | `hubspot_create_engagement` | Note Needed = yes | Audit note |

### Key Decisions
- **Webhook source**: No import action needed. External system POSTs data to the table's webhook URL. `autoRunOnNewRow` handles the rest.
- **Blocklist as early gate**: Lookup against existing customer/churn data runs before enrichment when the domain or account key is available.
- **Bidirectional HubSpot sync**: Read existing records. Create missing ones with the enrichment data and update only the records the lookup found: create and update are the two branches of one lookup, never a sequence.

### Guards
- **Brands, not domains**: Event text names brands. Resolve the company with a research step that outputs a domain and a confidence score, gate automation on a threshold the user confirms (for example 0.8), and route the rest to a review table.
- **Dedupe on the event id**: Switch on `set_auto_dedupe` on the signal or event id column, keep `oldest`. Get approval first, naming the table, the column and how many rows would go: dedupe deletions are permanent.
- **Ask where prospects live**: The CRM, a master table, or both. Match against each before creating anything.
- **Name the loop before writing back**: Before writing any flag back to a system that posts to this webhook, name what the sender watches and what stops it, or the table loops. A status only moves forward.

---

## Pattern 4: Dual Entry Point Workflow

**Goal:** Multiple data sources (HubSpot import + third-party data CSV) feed into the same downstream workflow for trigger event research and lead finding.

### Architecture

```
0. Enrichment | CRM Source      ──┬→ 1. Trigger Events
0. Enrichment | External Source ──┤
                                   └→ 2. Lead Finder → 3. All Leads
```

**Tables 0a + 0b: Enrichment** (two source tables, same field structure)
Both send on to one shared Enrichment table, which runs the enrichment stack once, then **dual Send to Table** routes to two downstream tables simultaneously.

**Table 1: Trigger Events** (`autoRunOnNewRow: true`)
- AI research: office/funding expansions, hiring intel (web search enabled)
- AI summaries of research findings
- HubSpot engagement notes with research results

**Table 2: Lead Finder** (`autoRunOnNewRow: true`)
- 7x `li_find_people_at_company` (same multi-persona pattern)
- Results flow to All Leads

### Key Decisions
- **Parallel entry points**: Same workflow processes companies from different sources. Each source gets its own small import table so sources can run on different schedules; enrichment runs once downstream.
- **Dual routing**: One enrichment table routes to BOTH trigger events AND lead finder simultaneously. Two Send to Table fields on the same table.
- **Match verification**: AI agents compare HubSpot company names against LinkedIn names and verify domain matches. Catches data quality issues early.

---

## Pattern 8: LinkedIn Ad Engagement → Workflow

**Goal:** LinkedIn ad engagement data (from an ad analytics platform) triggers enrichment of engaged companies. Separately, verify which target accounts are already engaging with ads.

### Architecture

```
Ad Engagement Source (high-volume webhook) → Send to Table → Enrich & Qualify → downstream workflow
Target Account Check → lookup_single_record against Ad Engagement Source (reverse lookup)
```

**Ad Engagement Source** (webhook, high volume)
| # | Field | Action | autoRunCondition | Purpose |
|---|---|---|---|---|
| 1 | Webhook | webhook | — | Receives: Company Name, LinkedIn URL, Engagement Level |
| 2 | Send to Table | `send_to_table` | always | Route engaged companies to enrichment |

**Target Account Check** (reverse lookup table)
| # | Field | Action | autoRunCondition | Purpose |
|---|---|---|---|---|
| — | Input | import/manual | — | Target companies with ad metrics (impressions, clicks, conversions) |
| 1 | Lookup Ad Engagement | `lookup_single_record` | always | Check if company appears in ad engagement data |

### Key Decisions
- **Ad engagement as signal source**: Companies engaging with LinkedIn ads get funneled into the standard enrichment workflow. Ad engagement = intent signal.
- **Reverse lookup for account coverage**: Given a list of target accounts, use `lookup_single_record` against the ad engagement table to answer: "which of our target accounts are already engaging with our ads?" This validates ad targeting.
- **High-volume webhook ingestion**: Thousands of rows via webhook, no processing on the source table — just route to enrichment where the standard stack runs.

---

### Webhook as Universal Data Ingestion
Every external system integration uses webhooks: ad analytics platforms (engagement data), follower tracking tools (intent events), phone providers (new numbers), dialer platforms (call data), LinkedIn exports. The pattern is always:
1. Webhook field receives the data
2. `autoRunOnNewRow: true` triggers processing
3. Action fields cascade automatically

This is the preferred pattern over polling or manual imports for any real-time data source. Before writing anything back to a system that posts to the webhook, name the sender, what it watches and what stops it (Pattern 3, Guards).

---

### Per-Person Per-Segment Sourcing Tables
Instead of one monolithic contacts import, create separate tables per country × vertical × team member. Name them explicitly: "{name} - Segment A - Country 1", "{name} - Segment B - Country 1", "Batch#2 - Country 2 - Segment C". Benefits:
- Multiple team members can import simultaneously without conflicts
- Each table = one Sales Nav saved search (clear ownership)
- Campaign iterations get prefixed (Batch#2 = second round)
- All tables share identical schema — templatizable
- Each one sends on to one shared table, where enrichment, dedupe and CRM sync run once. Never repeat the paid chain in every sourcing table

---

### People-Finding Strategy: LinkedIn vs AI Web Search
Choose the right people-finding approach based on the target audience. **Do not default to building both** — ask about the audience first.

**Option A: LinkedIn only** (`li_find_people_at_company`)
- Best for: tech companies, enterprise SaaS, B2B professionals, large companies with strong LinkedIn presence
- Cost: lower per-contact credit cost
- Pros: Structured data (title, company, headline), reliable for LinkedIn-active industries
- Use this when the user says "find decision-makers", "find founders" at tech/enterprise/B2B companies

**Option B: AI web search only** (`custom_ai_agent` with `enableWebSearch: true` + `outputFormat: "jsonSchema"`)
- Best for: small businesses, non-tech industries (agriculture, construction, local services), regions with low LinkedIn adoption, or when the user explicitly prefers web search
- Cost: higher variable credit cost, depending on model and web search depth
- Pros: Searches company websites, team pages, Crunchbase, press releases — finds people LinkedIn misses
- Use this when the user's audience isn't on LinkedIn, or when they explicitly ask for web-based people finding
- JSON Schema: array of contacts with `full_name`, `first_name`, `last_name`, `title`, `email`, `linkedin_url`
- Route the array into the contacts table via Send to Table `send_for_each_item` (Find People writes its own rows and needs no send)

**Option C: Both with fallback** (LinkedIn first, AI web search for misses)
- Best for: mixed audiences where some companies are LinkedIn-active and others aren't
- How: `li_find_people_at_company` runs first and writes its found contacts directly into its `destinationListId` table. The `custom_ai_agent` fallback is gated on Find People `isNotFound` OR `hasError` (a provider error never sets not found), and its array goes into the same table via Send to Table `send_for_each_item`. Never add Send to Table after Find People.
- Both paths land in the **same destination table**, so downstream workflow (enrichment, CRM sync, outreach) is identical regardless of how the contact was found. Found contacts already carry the LinkedIn URL, headline and role: no "find LinkedIn profile" step.
- Cost: lower per-contact cost for LinkedIn hits plus higher variable cost for web-search misses

**Decision signal:** If the user describes their target as "SMBs", "local businesses", "non-tech", or mentions a region with low LinkedIn adoption → default to Option B. If they describe "enterprise", "SaaS", "tech companies" → default to Option A. If unclear or mixed, suggest Option C and explain the tradeoff.

---

## Also read, from other groups

The file is in this skill's references.

| Pattern or strategy | File | Why |
|---|---|---|
| Design Guards | `patterns-outreach.md` | the whole piece matters here too |
| Pattern 1: HubSpot Import -> Full ICP Qualification -> Lead Finding -> CRM Sync | `patterns-qualification.md` | it holds a block on this area |
