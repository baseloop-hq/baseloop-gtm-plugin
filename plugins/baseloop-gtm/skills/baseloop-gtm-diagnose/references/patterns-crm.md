<!-- SYNC SOURCE: docs/reference-sources/patterns-crm.md. Run `bun run references:sync` to refresh. Do not edit directly. -->

# Workflow Patterns: CRM

Workflow recipes for common Baseloop GTM patterns. Each pattern shows the architecture (tables + field chains), key decisions, and autoRunCondition gating. The other groups are listed in `workflow-patterns.md`, the index.

## Contents

- Pattern 5: External Scoring Data -> Enrichment -> HubSpot
- HubSpot Engagement Notes as Audit Trail
- Blocklist/Exclusion Tables
- Pattern 6: Shared Blocklist with Multi-Source Feeding
- Dual-Domain HubSpot Lookup
- Recency Gating
- Pattern 14: Job Change Detection Workflow
- Also read, from other groups

**Runtime rule:** Action keys in these recipes are examples from workflows that existed when the pattern was written. Before using any action, call `list_actions` to choose the current backend action and `get_action_schema` to read its live `aiDescription`. If the backend action guide conflicts with a recipe, the backend guide wins.

**Nested-data note:** Patterns below that reference nested action data assume you follow the Nested Data Rule from the build skill: run the source action on 1 row, inspect `fullValue` with `get_row_details`, then reference the value with an inline path (`{{field_name.path.to.value}}`) or create an extraction field with a verified path — deliverable values the user should see get extraction columns, step-to-step wiring goes inline. Never use example paths below without confirming them against actual action output.

---

## Pattern 5: External Scoring Data -> Enrichment -> HubSpot

**Goal:** Take pre-scored company data from an external source (e.g., data provider with propensity scores), enrich with LinkedIn data, and sync to HubSpot.

### Architecture

```
Company Enrichment → Find People → All Leads
```

**Table 1: Company Enrichment** (`autoRunOnNewRow: true`)
| # | Field | Action | autoRunCondition | Purpose |
|---|---|---|---|---|
| — | Input | import/webhook | — | Pre-computed scores (account_tier, combined_score, growth_score) |
| 1 | HubSpot Lookup | `hubspot_lookup_object` | always | Check if company exists |
| 2 | Enrichment stack | ... | ... | External enrichment + AI agents + formula gates |
| 3 | HubSpot Create | `hubspot_create_object` | lookup `isNotFound` AND enrichment done | Create with every property the update writes |
| 4 | HubSpot Update | `hubspot_update_object` | lookup `isFound` AND enrichment done | Update found companies with enrichment + scores |
| 5 | HubSpot Engagement | `hubspot_create_engagement` | Note Needed = yes | ICP summary note |
| 6 | Send to Find People | `send_to_table` | ICP = Qualified | Route qualified companies |

### Key Decisions
- **External scores as input**: The table receives pre-computed scores (for example a tier and a fit score). These augment the enrichment stack.
- **Lookup first, write once**: the lookup runs before enrichment; the create (lookup `isNotFound`) and the update (lookup `isFound`) both run after it, so each record is written once.
- **Workspace cloning as templates**: This exact structure gets cloned for each new campaign. Create the template once, clone for each batch.

---

### HubSpot Engagement Notes as Audit Trail
See "Not writing engagement notes for disqualification reasons" in `pitfalls-crm.md` (held by the start, build, review and diagnose skills): one note per record per outcome, with the reason in its body.

A note, task or record created twice cannot be undone from the table. Gate each note create on a key the destination or a history table already holds (a property the same run writes, a `lookup_single_record` into a delivered table), never on "always". In the patterns here that gate is **Note Needed**: a formula that is `yes` when the row's outcome differs from the outcome the CRM record last noted (a property the same run writes, read back by the HubSpot lookup). Run conditions compare a column with a fixed value, so the comparison lives in the formula. With `autoUpdateDependents` on, any change to a column the note reads re-runs it with skip-filled-cells off and posts again. The same holds for campaign adds: keep the sequencer's duplicate checks on. Events go in a dated note, states in a property.

---

### Blocklist/Exclusion Tables
See "No blocklist check before enrichment" in `pitfalls-enrichment.md` (held by the start, build, review and diagnose skills): one blocklist table, read with `lookup_single_record` before any enrichment.

---

## Pattern 6: Shared Blocklist with Multi-Source Feeding

**Goal:** Maintain a single exclusion registry (closed-won + churned accounts) that multiple workflows reference before enrichment.

### Architecture

```
HubSpot Import (Closed Won)  ──┐
HubSpot Import (Churned)     ──┼── Send to Table ──→ Master CRM Blocklist
HubSpot Import (New Batch)   ──┘         ↑ lookup_single_record FROM:
                                          ├─ Workflow A: Qualification
                                          ├─ Workflow B: Account Qualification
                                          ├─ Workflow C: Qualified Accounts
                                          └─ Workflow D: Company Enrichment
```

**Source Tables** (multiple HubSpot import tables, `autoRunOnNewRow: true`)
| # | Field | Action | autoRunCondition | Purpose |
|---|---|---|---|---|
| 1 | Source | `hubspot_companies_list_import` | — | Import from specific HubSpot list |
| 2 | Send to Blocklist | `send_to_table` | always | Route to master blocklist |

**Master CRM Blocklist** (destination)
| # | Field | Action | autoRunCondition | Purpose |
|---|---|---|---|---|
| — | Input | receives from Send to Table | — | domain, name, owner, industry, LinkedIn URL |
| 1 | External Sync | `baseloop_send_http_request` | always | Optional: sync blocklist to external systems |

### Key Decisions
- **Multi-source feeding**: Each HubSpot deal stage (closed-won, churned, etc.) gets its own import table, all feeding the same master blocklist. New exclusion criteria = new import table.
- **Cross-workspace reference**: The blocklist lives in its own workspace. Other workspaces reference it via `lookup_single_record` by domain. The blocklist is never modified by consuming workflows.
- **Early exclusion gate**: `lookup_single_record` runs before enrichment when the matching key is available. Gate downstream enrichment on blocklist lookup being `isNotFound`.

---

### Dual-Domain HubSpot Lookup
See "Domain mismatch between input and enrichment result" in `pitfalls-crm.md` (held by the start, build, review and diagnose skills): two lookups, one Effective ID, exactly one create, one update and one note.

---

### Recency Gating
Before re-enriching or re-contacting recently worked accounts, gate on when the account was last contacted:
- Input: HubSpot's `notes_last_contacted` from the lookup (confirm the property with `resolve_action_options`).
- What counts as an account to leave alone (customer, open deal, which stages, contacted within how long) is the user's call; 30 days is an example.
- A formula comparing to today recomputes only when a cell it reads is rewritten or a HubSpot import refreshes the row, so on a recurring table that no import refreshes it goes stale. Compare against a date the cycle rewrites, or use `isDatePreset` (for example `last30Days`) in a run condition, which is evaluated when the step dispatches. `isDatePreset` matches dates inside the window and has no negated form, so it gates the step for recently contacted rows, not the step for the rest.

---

## Pattern 14: Job Change Detection Workflow

**Goal:** Import contacts from a HubSpot list, check if they still work at the same company, and route them based on employment status: still employed (update CRM), changed jobs (enrich new company, create in CRM), or unemployed.

### Architecture

```
HubSpot Contact Import
  → Enrich Contact (get current employer from LinkedIn)
  → Formula: Employment Status (Active if employers not empty)
  → AI: Still at current company? (match employer to HubSpot company)
  → If NO: AI extracts new company URL + job title
    → Enrich New Company
    → HubSpot Lookup (misses go to a companies table that creates each company once)
    → Look the company id back up, then Update Contact in HubSpot
  → Route to 3 destinations:
    ├→ Still at company (+ updated this month)
    ├→ New company started
    └→ Unemployed
```

**Check Job Changes Table** (many fields)
| # | Field | Action | autoRunCondition | Purpose |
|---|---|---|---|---|
| 1 | HubSpot Contacts | `hubspot_contacts_list_import` | — | Import contacts with company name, email, LinkedIn URL |
| 2 | Enriched Status > 1mo | formula | — | Check if last enriched date is current month |
| 3 | Enrich Contact | `waterfall_contact_enrichment` (Find person profile), `refreshProfile` on | always | Get the current title and company from the live LinkedIn profile |
| 4 | Employment Status | formula | — | "Active" if current employers not empty, else "Disqualified" |
| 5 | Still at current company? | `custom_ai_agent` | Employment Status = "Active" | Match current employer to HubSpot company name |
| 6 | New Company Started | `custom_ai_agent` | match result = "No" | Extract new company LinkedIn URL + job title |
| 7 | Enrich Company | `waterfall_company_enrichment` (Find company profile) | new company URL `notNull` | Get new company details |
| 7a | Resolve Company Domain | `custom_ai_agent` | email `notNull` AND the company domain is `null` | AI web search to find company domain when enrichment didn't return it. Skip if the domain is already populated. |
| 8 | Lookup Object | `hubspot_lookup_object` | company domain `notNull` (from enrichment or AI) | Look up company by domain in CRM |
| 9 | Send to New Companies | `send_to_table` | lookup `isNotFound` | Route to a companies table (auto-dedupe on domain, keep oldest) whose `hubspot_create_object` creates each company once with name, domain, industry |
| 9a | Company Lookup Back | `hubspot_lookup_object` | lookup `isNotFound`, `autoRunEnabled: false` | Look up the new company by domain. No run condition waits on another table: run it with `custom_range` on the routed rows once the companies table's create has finished, or schedule it with a run condition on company ID `null` |
| 9b | Company HubSpot ID | formula | none | Effective ID: first lookup if found, else the lookup back |
| 10 | Update Contact | `hubspot_update_object` | company ID `notNull` | Update contact with `associateWithObject: true`, `associatedObjectType: "companies"`, `associatedObjectHubspotId` from consolidated company ID |
| 11 | NEW Email | `waterfall_email_enrichment` | new company `notNull` | Get new email at new company |
| 12 | Still working | `send_to_table` | match = "Yes" | Route to "still employed" table |
| 13 | Updated this month | `send_to_table` | match = "No" | Route to "changed jobs" table |
| 14 | Unemployed | `send_to_table` | Employment Status = "Disqualified" | Route to "unemployed" table |

### Key Decisions
- **AI for company name matching**: Company names differ between HubSpot and LinkedIn (abbreviations, legal suffixes). An AI agent fuzzy-matches instead of exact string comparison. Use a formula to normalize before comparing: lowercase, remove dots, strip common legal suffixes (Inc, LLC, Ltd, GmbH, Corp, etc.), and trim whitespace. Watch for false positives with domain-style names and names containing taglines or symbols.
- **Conditional AI extraction**: Only extract new company details if the person changed jobs (match = "No"). Don't waste credits on people still at the same company.
- **Three routing destinations**: Each employment status gets its own destination table for different follow-up workflows (re-engage, new company pitch, pause).
- **Email re-enrichment at new company**: If someone changed jobs, their old email is likely invalid. Run waterfall email enrichment to get their new work email.
- **Create the Company object by default**: writing a contact's company as flat text is a supported HubSpot write, but the default creates the Company object and associates the contact, because that preserves the relationship graph and reporting. When the user asks for the text property, write it with a contact update by the contact's own record id, not gated on a company id. The company-id gate in this example belongs only to the object path. Create it once from a companies table, never in this contacts table: a HubSpot company create never dedupes, so three contacts at one new company would create three companies.
- **Domain resolution fallback**: the enrichment may return no company domain (`companyDomain` from Find person profile, `domain` from Find company profile; `companyWebsite` on an existing `enrich_contact` column). When this happens, an AI agent with web search resolves the domain before the HubSpot company lookup. Gate this step so it only runs when needed.
- **Consolidated company ID**: The contact update needs a single company HubSpot ID regardless of whether the company was found by the first lookup or created in the companies table. One Effective ID formula merges the first lookup and the lookup back.

---

## Also read, from other groups

The file is in this skill's references.

| Pattern or strategy | File | Why |
|---|---|---|
| Pattern 1: HubSpot Import -> Full ICP Qualification -> Lead Finding -> CRM Sync | `patterns-qualification.md` | it holds a block on this area |
| Pattern 7: Content Magnet with Email Verification + Job Change Detection | `patterns-inbound.md` | it holds a block on this area |
| Pattern 9: Call Data Analysis + Phone Number Workflow | `patterns-more.md` | it holds a block on this area |
