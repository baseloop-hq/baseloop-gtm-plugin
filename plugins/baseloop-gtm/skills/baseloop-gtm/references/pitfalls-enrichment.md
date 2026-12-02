<!-- SYNC SOURCE: docs/reference-sources/pitfalls-enrichment.md. Run `bun run references:sync` to refresh. Do not edit directly. -->

# Common Pitfalls: Enrichment

Known failure modes when building Baseloop workflows. Each entry: symptom, cause, fix. The other areas are listed in `pitfalls.md`, the index.

**For runtime error diagnosis** (field failed, unexpected output, data not flowing), see `error-patterns.md` in this skill's references where it has one, or use the `baseloop-gtm-diagnose` skill.

---

## Missing LinkedIn URL blocks entire enrichment chain

**Symptom:** A company enrichment step that reads the LinkedIn page (`enrich_company`, or an HTTP request on the LinkedIn slug) fails or returns empty — the entire qualification chain stalls.

**Cause:** Source data (HubSpot import) doesn't always include LinkedIn company URLs. Without one, a step that needs the page can't run. Find company profile (`waterfall_company_enrichment`) also works from the domain, so map the domain as well when the row has one.

**Fix:** Add a `custom_ai_agent` field as a "LinkedIn URL Finder", behind Find company profile, on the rows where it found nothing or failed. Give it the company name and domain, let it search for the LinkedIn URL. Confirm an AI-found LinkedIn URL or domain before paid steps read it (for example Find company profile, `waterfall_company_enrichment`, on the found URL, then compare its name and domain with the input). Gate subsequent enrichment on a formula that is empty unless the value is well formed (a domain with a dot and a TLD, a `linkedin.com/company/` URL), not on the finder being `notNull`: a "Not found" answer passes `notNull`.

---

## No blocklist check before enrichment

**Symptom:** Companies that are already customers or churned accounts repeat low-value enrichment.

**Cause:** Workflow runs enrichment on every imported company without checking against existing CRM data.

**Fix:** Maintain a "Master CRM Blocklist" table with closed-won + churned companies. Add a `lookup_single_record` field early in the workflow before enrichment when the matching key is available. Gate downstream fields on blocklist lookup being `isNotFound` so the workflow avoids low-value enrichment while preserving the selected audience.

---

## Data quality issues from mismatched company names

**Symptom:** HubSpot company name doesn't match LinkedIn company name. Enrichment data may be for the wrong company.

**Cause:** Company names in HubSpot often differ from LinkedIn (abbreviations, legal suffixes, typos).

**Fix:** Add verification fields:
- Formula: domain match check (compare HubSpot domain vs LinkedIn website domain)
- AI Agent: name match check (compare HubSpot company name vs LinkedIn company name)
Gate downstream processing on matches, or flag mismatches for manual review.

---

## Enriching recently contacted accounts

**Symptom:** Recently contacted accounts repeat enrichment or outreach instead of following the appropriate recency path.

**Cause:** Workflow doesn't check when the account was last touched in HubSpot before enriching.

**Fix:** After the `hubspot_lookup_object` field, read the last-contacted date: HubSpot's property is `notes_last_contacted` (confirm with `resolve_action_options`). What counts as an account to leave alone (customer, open deal, stages, contacted within how long, for example 30 days) is the user's call: ask, then gate downstream enrichment on it. A formula comparing to today recomputes only when a cell it reads is rewritten or a HubSpot import refreshes the row, so on a recurring table that no import refreshes it goes stale. Compare against a date the cycle rewrites, or use `isDatePreset` in a run condition, which is evaluated when the step dispatches. It matches dates inside the window and has no negated form, so it can gate a step for recently contacted rows, not the enrichment of the rest: for that, gate on a formula.

---

## Shortened or missing company website breaks enrichment chain

**Symptom:** AI agents, technology-stack detection, or HTTP requests fail or return data for the wrong company. Website-dependent fields produce garbage.

**Cause:** LinkedIn company profiles often have shortened URLs (bit.ly, linktr.ee, hubs.ly) or no website at all. Downstream actions use this invalid URL and either fail or resolve to the wrong site.

**Fix:** Add a website validation step as the first action after dedup. Use a `custom_ai_agent` with web search that resolves shortened URLs, finds missing websites, and validates the result matches the company name. AutoRunCondition: website is null OR contains bit.ly/linktr/hubs.ly. Use a formula to merge the found website with the original, prioritizing the AI-found one when the original is a shortened link.

---

## Also read, from other areas

These pitfalls sit in another area's file and matter here too. The file is in this skill's references.

| Pitfall | File |
|---|---|
| Domain mismatch between input and enrichment result | `pitfalls-crm.md` |
| No email verification before routing | `pitfalls-outreach.md` |
| Company intelligence not propagated to contact tables | `pitfalls-ai-research.md` |
