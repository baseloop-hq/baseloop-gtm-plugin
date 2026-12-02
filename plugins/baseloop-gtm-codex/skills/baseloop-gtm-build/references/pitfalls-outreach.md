<!-- SYNC SOURCE: docs/reference-sources/pitfalls-outreach.md. Run `bun run references:sync` to refresh. Do not edit directly. -->

# Common Pitfalls: Outreach and replies

Known failure modes when building Baseloop workflows. Each entry: symptom, cause, fix. The other areas are listed in `pitfalls.md`, the index.

**For runtime error diagnosis** (field failed, unexpected output, data not flowing), see `error-patterns.md` in this skill's references where it has one, or use the `baseloop-gtm-diagnose` skill.

---

## No email verification before routing

**Symptom:** Outreach campaigns have high bounce rates. Email campaigns include freemail addresses or invalid emails.

**Cause:** Workflow routes leads to outreach without checking email quality first.

**Fix:** Emails found by `waterfall_email_enrichment` are already verified: it stops at the first provider that returns a verified address. For emails that arrive from elsewhere (an import, a webhook), Baseloop has no verification action, so a `baseloop_send_http_request` field calling the user's email verification API is the route, with the user's consent, because its key is stored in the field (see "Credentials stored in an HTTP request field"). Check the response for freemail, quality, and validity. Gate outreach routing on email quality being acceptable. Write a "NOTE: Bad Email" HubSpot engagement note for failed verifications so sales reps know.

---

## Slack notifications for all outreach reply types

**Symptom:** Slack channel flooded with notifications for bounces, OOO auto-replies, and other non-actionable events. Team ignores the channel.

**Cause:** Slack notification field runs on all webhook events without filtering by event type and reply category.

**Fix:** Gate Slack notifications with one `and` condition: the event is a reply (for example `event_type = EMAIL_REPLY`) and the reply category is neither a bounce nor an out-of-office. Reply category codes differ per outreach platform: read them from that platform's action schema or webhook payload instead of hardcoding them. Process OOO replies separately with the current AI/web-research action from `list_actions` to extract backup contacts. Only notify Slack for replies that need human attention.

---

## Missing two-hop CRM lookup for outreach reply context

**Symptom:** Slack notification for an outreach reply shows the email but no company name, LinkedIn URL, or HubSpot link. Sales reps can't act on the notification without manually looking up the contact.

**Cause:** Only did a HubSpot contact lookup but didn't chain a company lookup using the associated company ID.

**Fix:** After the contact lookup (by email), add a second `hubspot_lookup_object` field that looks up the company by the `associatedcompanyid` extracted from the first lookup. Gate the second lookup on the first being `isFound`. This gives you company name, domain, and other company-level context for rich Slack notifications.

---

## Hardcoded campaign routing with many fields

**Symptom:** Workflow has 8+ separate outreach enrollment fields with complex autoRunCondition gating for each language × persona combination. Maintenance nightmare when adding new dimensions.

**Cause:** Created one enrollment action per campaign instead of computing the campaign dynamically.

**Fix:** Use a formula chain to compute routing dimensions and combine them into a campaign ID:
1. Formula: infer language from email domain (`.it` → IT, else → EN)
2. Formula: classify job title into clusters (a short keyword list; a long or fuzzy title list goes to a gated `custom_ai_agent` instead, see "Formula used for open-ended semantic classification")
3. Formula: map Language × Cluster → campaign ID (lookup table in formula logic)
4. One add-to-campaign field with a per-row campaign: `campaignId: "{{campaign_id_formula}}"` with `campaignId__dynamic: true`. The lemlist, Instantly, HeyReach and Smartlead add-to-campaign actions all take it; use `baseloop_send_http_request` only for a platform with no built-in action.

This replaces N enrollment fields with 3 formulas + 1 enrollment field. Add new dimensions by adding formulas, not fields.

---

## Junk replies polluting classification workflow

**Symptom:** Reply classification produces nonsensical categories. Positive reply counts are inflated. Sales reps get Slack alerts for non-replies.

**Cause:** Outreach platform webhooks include "untracked replies" — system-generated junk like DMARC aggregate reports, Jira auto-responses, mailing list digests, and bounce notifications that look like email replies but aren't.

**Fix:** Add a dedicated "Is Real Reply" AI agent field that runs only on `UNTRACKED_REPLIES` event type. Classify as "Pass" (human-authored, including OOO) vs "Junk" (system-generated). Gate the full reply classification workflow on this returning "Pass".

---

## Not feeding classification back to outreach platform

**Symptom:** Outreach platform keeps sending follow-up emails to leads that already replied negatively or are out of office. Double-messaging damages sender reputation.

**Cause:** Reply classification happens in Baseloop but the outreach platform doesn't know about it. The platform continues the sequence because its lead category wasn't updated.

**Fix:** After reply classification, write the category back to the outreach platform and pause the sequence. No built-in action updates a lead's category, so this is a `baseloop_send_http_request` field that POSTs to the platform's API, set up with the user's consent because its key is stored in the field. Use a formula to map category names to the API's numeric IDs. Gate on reply classification being complete.

---

## Same email copy regardless of CRM usage

**Symptom:** Email mentions "connect your CRM" to a prospect who specifically uses HubSpot. Generic phrasing reduces reply rates when personalization is available.

**Cause:** AI-generated email copy uses the same value proposition text for all leads, ignoring known CRM usage data from technology-stack detection.

**Fix:** Don't put the value proposition in the AI prompt. Instead, have the AI generate the personalized parts (opener, question, greeting) and use a formula to assemble the final email with conditional text: "connect {their CRM}" when Using CRM is known, "connect your CRM" otherwise. Formula-controlled precision for the value proposition, AI-controlled personalization for everything else.

---

## Also read, from other topics

These pitfalls sit in another topic's file and matter here too. The file is in this skill's references.

| Pitfall | File |
|---|---|
| A note, task or campaign add created twice cannot be undone | `pitfalls-crm.md` |
| Credentials stored in an HTTP request field | `pitfalls-rules.md` |
| Formula used for open-ended semantic classification | `pitfalls-tables.md` |
| Sentinel words pass every not-empty gate | `pitfalls-tables.md` |
