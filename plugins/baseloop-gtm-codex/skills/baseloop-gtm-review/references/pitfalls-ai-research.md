<!-- SYNC SOURCE: docs/reference-sources/pitfalls-ai-research.md. Run `bun run references:sync` to refresh. Do not edit directly. -->

# Common Pitfalls: AI and research

Known failure modes when building Baseloop workflows. Each entry: symptom, cause, fix. The other areas are listed in `pitfalls.md`, the index.

**For runtime error diagnosis** (field failed, unexpected output, data not flowing), see `error-patterns.md` in this skill's references where it has one, or use the `baseloop-gtm-diagnose` skill.

---

## Web search turns off the system prompt

**Symptom:** A `custom_ai_agent` with web search ignores the seller profile, ICP definition or examples it was given, and its verdicts read generic.

**Cause:** With `enableWebSearch: true`, `custom_ai_agent` takes no system prompt and no examples: a seller profile or examples placed there are dropped.

**Fix:** Gather, then judge. One column with web search collects the evidence; the next, web search off, judges it with the profile in the system prompt. For open-ended, multi-source research, default to `parallel_research`.

---

## Company intelligence not propagated to contact tables

**Symptom:** AI email agents on the Outbound table have no ICP context. Emails are generic because the AI doesn't know what the prospect's company does.

**Cause:** Company research was done on the Companies Master List but not pulled into the contacts table.

**Fix:** On every contact-level table (Outbound, CRM Enrichment, Inbound), add a `lookup_single_record` back to the Companies Master List. Pull the company intelligence fields needed for personalization, such as overview, market, personas, signals, GTM motion, CRM usage, hiring, and traffic. Feed these fields into the AI email prompt so it can write informed, personalized emails.

---

## Custom AI Agent schema rejected at save time

**Symptom:** Saving a `custom_ai_agent` with `outputFormat: "jsonSchema"` fails with `Schema property "properties.required" must be an object describing that field. "required" belongs beside "properties", not inside it.` (or the same message for a nested path such as `properties.rows.items.properties.required`).

**Cause:** `required` or `additionalProperties` sits inside `properties`, where every value must be the schema of one field.

**Fix:** Move `required` and `additionalProperties` beside `properties`, and make every entry under `properties`, at every depth (inside `items` too), a schema object.

---

## Also read, from other areas

These pitfalls sit in another area's file and matter here too. The file is in this skill's references.

| Pitfall | File |
|---|---|
| Re-running AI fields upstream | `pitfalls-tables.md` |
| Sentinel words pass every not-empty gate | `pitfalls-tables.md` |
| Per-candidate slot columns | `pitfalls-tables.md` |
| Formula used for open-ended semantic classification | `pitfalls-tables.md` |
| Same email copy regardless of CRM usage | `pitfalls-outreach.md` |
| Using boolean/number/select types for output fields or extraction fields | `pitfalls-tables.md` |
