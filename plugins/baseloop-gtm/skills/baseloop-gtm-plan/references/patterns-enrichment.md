<!-- SYNC SOURCE: docs/reference-sources/patterns-enrichment.md. Run `bun run references:sync` to refresh. Do not edit directly. -->

# Workflow Patterns: Enrichment

Workflow recipes for common Baseloop GTM patterns. Each pattern shows the architecture (tables + field chains), key decisions, and autoRunCondition gating. The other groups are listed in `workflow-patterns.md`, the index.

**Runtime rule:** Action keys in these recipes are examples from workflows that existed when the pattern was written. Before using any action, call `list_actions` to choose the current backend action and `get_action_schema` to read its live `aiDescription`. If the backend action guide conflicts with a recipe, the backend guide wins.

**Nested-data note:** Patterns below that reference nested action data assume you follow the Nested Data Rule from the build skill: run the source action on 1 row, inspect `fullValue` with `get_row_details`, then reference the value with an inline path (`{{field_name.path.to.value}}`) or create an extraction field with a verified path — deliverable values the user should see get extraction columns, step-to-step wiring goes inline. Never use example paths below without confirming them against actual action output.

---

### Standard Enrichment Stack
An example of the shape (slug, enrichment, AI extraction, formula gates), not the standard:
1. Formula: LinkedIn slug extraction
2. Find company profile (`waterfall_company_enrichment`): staff, HQ, description; `enrich_company` on the LinkedIn page only for every office
3. HTTP Request: Employee distribution data
4. AI Agent: Country employee counts (extract from distribution)
5. AI Agent: Office location counter (count per country)
6. AI Agent: Employee movements/qualification status
7. AI Agent: Segment classification
8. Formulas: Staff qualification (against the threshold), country count, ICP check (all pass)

Company enrichment defaults to Find company profile (`waterfall_company_enrichment`), with `baseloopStep` left on. It works from a domain, a company LinkedIn URL or both, and returns name, domain, LinkedIn page, industry, employee count and range, type, year founded, description and the headquarters, never every office. Office or country criteria read `enrich_company`'s `locations` (office addresses with `country`), from the LinkedIn page; an empty or missing list reads as unknown, not zero. Use a third-party HTTP request (step 3) only when the user brings that API.

---

## Also read, from other groups

The file is in this skill's references.

| Pattern or strategy | File | Why |
|---|---|---|
| Pattern 1: HubSpot Import -> Full ICP Qualification -> Lead Finding -> CRM Sync | `patterns-qualification.md` | it holds a block on this area |
| Blocklist/Exclusion Tables | `patterns-crm.md` | the whole piece matters here too |
| Pattern 6: Shared Blocklist with Multi-Source Feeding | `patterns-crm.md` | the whole piece matters here too |
| Pattern 7: Content Magnet with Email Verification + Job Change Detection | `patterns-inbound.md` | it holds a block on this area |
