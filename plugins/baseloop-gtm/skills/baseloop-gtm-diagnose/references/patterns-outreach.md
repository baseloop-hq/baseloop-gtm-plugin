<!-- SYNC SOURCE: docs/reference-sources/patterns-outreach.md. Run `bun run references:sync` to refresh. Do not edit directly. -->

# Workflow Patterns: Outreach, routing and replies

Workflow recipes for common Baseloop GTM patterns. Each pattern shows the architecture (tables + field chains), key decisions, and autoRunCondition gating. The other groups are listed in `workflow-patterns.md`, the index.

## Contents

- Design Guards
- Dynamic URL Construction via Formula
- OOO Auto-Reply Mining
- Outreach Reply Slack Notification Filtering
- Pattern 11: Outreach Reply Processing Workflow (Outreach Platform → HubSpot → Slack)
- Pattern 12: Multi-Dimensional Campaign Routing via Formula Chain
- Pattern 15: AI-Powered Outreach Content Generation
- Domain Match with Bounce Detection
- Dialer → Outreach Platform Feedback Loop
- Real Reply Detection for Untracked Replies
- Outreach Platform Category Update via API
- Also read, from other groups

**Runtime rule:** Action keys in these recipes are examples from workflows that existed when the pattern was written. Before using any action, call `list_actions` to choose the current backend action and `get_action_schema` to read its live `aiDescription`. If the backend action guide conflicts with a recipe, the backend guide wins.

**Nested-data note:** Patterns below that reference nested action data assume you follow the Nested Data Rule from the build skill: run the source action on 1 row, inspect `fullValue` with `get_row_details`, then reference the value with an inline path (`{{field_name.path.to.value}}`) or create an extraction field with a verified path — deliverable values the user should see get extraction columns, step-to-step wiring goes inline. Never use example paths below without confirming them against actual action output.

---

### Design Guards
- Personas inferred from a website are hypotheses for scoring, not a license to source or enroll every one: get the user's approval before Find People or a campaign step runs on them.
- Outbound copy at scale starts from a campaign brief and real example emails the user supplies. Never invent the examples.

---

### Dynamic URL Construction via Formula
An outreach platform with a built-in add-to-campaign action needs no URL: pass the formula's campaign id per row (`campaignId__dynamic: true`, Pattern 12). When routing to an external API with no built-in action that has multiple endpoints (e.g., different outreach campaign IDs), compute the endpoint path via formulas instead of creating N separate HTTP request fields. The formula result becomes part of the URL: `https://api.example.com/campaigns/{{formula_computed_id}}/leads`. One action field handles all routing permutations.

---

### OOO Auto-Reply Mining
Use the current AI/web-research action returned by `list_actions` to parse Out-of-Office replies and extract backup/alternative contact email addresses. Gate on the outreach platform's OOO reply category. Prompt pattern: "Extract the email address of the alternative/backup contact person. Output ONLY the email address, or an empty value if none is found." A "NONE" answer passes every `notNull` gate. This converts dead-end OOO responses into new lead opportunities.

---

### Outreach Reply Slack Notification Filtering
When processing outreach replies via webhook, filter Slack notifications to exclude noise:
- Exclude bounces
- Exclude OOO auto-replies
- Only notify for meaningful replies that need human review
The numeric reply categories differ per outreach platform: read the bounce and OOO values from the platform's schema or a real webhook payload, never hardcode them (the 4 and 6 in Pattern 11 are one platform's). Use separate action fields for OOO mining (gated on the OOO category) vs Slack notifications (gated on not bounce AND not OOO).

---

## Pattern 11: Outreach Reply Processing Workflow (Outreach Platform → HubSpot → Slack)

**Goal:** Process all outreach email events from an outreach platform via webhook. Update HubSpot with sentiment, create engagement notes, notify Slack for meaningful replies, and mine OOO replies for backup contacts.

### Architecture

```
Outreach Platform (webhook: all events)
  │
  ├─[EMAIL_REPLY] → HubSpot Lookup (contact by email)
  │                    → HubSpot Lookup (company by associated ID)
  │                    → HubSpot Update (outbound_sentiment)
  │                    → HubSpot Engagement (email timeline note)
  │
  ├─[EMAIL_REPLY + OOO] → AI/web-research action from list_actions (extract backup contact email)
  │
  ├─[EMAIL_REPLY + not bounce/OOO] → Slack notification (rich blocks)
  │
  └─ Send to Table → replies archive
```

**Outreach Replies Table** (webhook, high volume)
| # | Field | Action | autoRunCondition | Purpose |
|---|---|---|---|---|
| 1 | Webhook | webhook | — | Receives all outreach event fields |
| 2 | SM - Lead Category ID | formula | — | Map category name → numeric ID |
| 3 | Lookup Object | `hubspot_lookup_object` | event_type = EMAIL_REPLY | Contact lookup by email |
| 4 | Lookup Company | `hubspot_lookup_object` | Lookup Object `isFound` + EMAIL_REPLY | Company lookup by associated company ID (two-hop) |
| 5 | Update Object | `hubspot_update_object` | Lookup Object `isFound` | Set outbound_sentiment on contact |
| 6 | Create Engagement | `hubspot_create_engagement` | Update Object `isFound` | Email timeline as engagement note |
| 7 | OOO backup-contact research | current AI/web-research action from `list_actions` | reply_category = 6 + EMAIL_REPLY | Extract backup contact from OOO |
| 8 | Send Slack Message | `slack_send_message_to_channel` | EMAIL_REPLY + category != 4 + != 6 | Slack notification with fields |
| 9 | Send to Table | `send_to_table` | always | Archive to downstream table |

### Key Decisions
- **Webhook receives ALL events**: Sent emails, replies, bounces, OOO — all event types land in one table. Run conditions branch the processing by event type and reply category.
- **Two-hop HubSpot lookup**: Contact by email → extract associated company ID → Company by ID. Gets company name for Slack notification context.
- **Sequential gating**: Create Engagement gates on Update Object success (not just Lookup). This ensures HubSpot is updated before the audit trail note is created.
- **OOO mining**: AI/web research parses OOO auto-replies to extract backup contact email. Separate from the main reply flow — gated on reply_category = 6 specifically.
- **Filtered Slack**: Excludes bounces (4) and OOO (6) from Slack notifications. Only meaningful replies that need human attention trigger alerts.
- **Slack through the connected action**: `slack_send_message_to_channel` with the reply text as the message and `fields` for name, email, LinkedIn, company, campaign and HubSpot URL. A webhook URL typed into `baseloop_send_http_request` is stored in the field config and returned by `get_table_schema` to everyone who can read the table, so use it only with the user's consent.
- **A hard no is its own outcome**: "Remove me" never merges with a soft no ("not now"). It sets a do-not-contact flag, and that flag gates every add, send and enrolment on every channel and in every table that can reach the person.

---

## Pattern 12: Multi-Dimensional Campaign Routing via Formula Chain

**Goal:** Route HubSpot contacts to the correct outreach campaign based on two dimensions: language (inferred from email domain) and job title cluster (inferred from title keywords). 8 possible campaigns from 2 dimensions.

> **Note:** Per-row campaign routing does not need an HTTP request. The lemlist, Instantly, HeyReach and Smartlead add-to-campaign actions all take a per-row campaign: `campaignId: "{{category_mapping_code}}"` with `campaignId__dynamic: true`. Use `baseloop_send_http_request` in place of row 6 below only for a platform with no built-in action. `reply_create_contact` creates the contact and enrolls it in nothing. HeyReach needs first name, last name and LinkedIn URL, never an email. For LinkedIn, Baseloop's own Send to sequence column (`linkedin_outreach`) comes before any of these: plan an outside LinkedIn tool only when the team says they run LinkedIn there (outreach.md).

### Architecture

```
Input: HubSpot Company Record ID
  → HubSpot Lookup (company by ID)
  → HubSpot Lookup (contacts by associated company ID)
    → extracts: Email, Job Title, First Name
  → Language Code formula (email domain → IT/EN)
  → Job Title Cluster formula (title → 4 clusters)
  → Category Mapping Code formula (Language × Cluster → campaign ID)
  → Add to Campaign (the platform's add-to-campaign action, campaign ID per row)
```

**HubSpot Enrollment Table** (high-volume table)
| # | Field | Action | autoRunCondition | Purpose |
|---|---|---|---|---|
| 1 | company-object-search | `hubspot_lookup_object` | always | Verify company exists in HubSpot |
| 2 | contact-object-search | `hubspot_lookup_object` | always | Find contact by associated company ID, extract email + title |
| 3 | Language Code | formula | — | Email domain .it → "IT", else → "EN" |
| 4 | Job Title Cluster | formula | — | Classify into 4 clusters by keyword matching |
| 5 | Category Mapping Code | formula | — | Language × Cluster → outreach campaign ID |
| 6 | Add to Campaign | the platform's add-to-campaign action (for example `lemlist_add_to_campaign`) | always | `campaignId: "{{category_mapping_code}}"` with `campaignId__dynamic: true` |

**The Job Title Clusters:**
Create a small set of persona clusters from title keywords, such as executive, technical, operational, and legal/risk functions. Keep the cluster labels explicit enough for campaign mapping, but generic enough to reuse across campaigns.

**The Routing Matrix:**
| Language | Cluster | Campaign ID |
|---|---|---|
| Language A | Cluster A | {campaign_A} |
| Language A | Cluster B | {campaign_B} |
| Language B | Cluster A | {campaign_C} |
| Language B | Cluster B | {campaign_D} |

### Key Decisions
- **Formula chain replaces N routing fields**: a few formulas plus one add-to-campaign field replace many separate outreach enrollment fields with complex gating.
- **Campaign per row**: The campaign ID is computed by formulas and passed per row in `campaignId` with `campaignId__dynamic: true`. The rest of the add field stays the same for all campaigns. Only on a platform with no built-in action does the ID go in an HTTP request's URL path ("Dynamic URL Construction via Formula").
- **Language inferred from email domain**: map country-code domains to locale-specific campaigns, with a default language fallback for everything else.
- **Contact lookup by associated company ID**: The table starts with company Record IDs, then finds the contact at that company. This is the reverse of the typical flow (usually starts with contacts).
- **Extensible dimensions**: Add a third dimension (e.g., company size) by adding one more formula to the chain. The mapping formula grows but the add-to-campaign field stays the same.

---

## Pattern 15: AI-Powered Outreach Content Generation

> **Advanced pattern.** Most Baseloop users focus on enrichment → qualification → routing, with email copy written in the outreach platform. This pattern goes further and uses Baseloop's AI agents to **generate the outreach content itself**. Consider this when you need hyper-personalized email sequences that vary per prospect based on company intelligence, CRM detection, or language. If the outreach platform's built-in personalization (merge fields, conditional blocks) is sufficient, stick with the standard routing patterns (Pattern 12 here; the others are listed in `workflow-patterns.md`). For a LinkedIn sequence in Baseloop the same idea is simpler: write each per-person line in its own column and map it to a sequence variable in the Send to sequence column (outreach.md).

**Goal:** Use Baseloop as the **content generation engine** for outreach campaigns. AI agents write personalized multi-email sequences using company intelligence, CRM detection, and language classification. Formulas assemble final emails with conditional value propositions. The composed content is enrolled into an outreach platform once the user said yes to the full run. The sequence is 3 or 4 emails including the close, more only when the user asks.

### Architecture

```
Companies Master List (intelligence, CRM detection, competitor status)
  → Send to Table → People/Contacts table
    → lookup_single_record (pull company context fields)
    → Language Classification AI
    → lookup_multiple_records (SDR/BDR team match)
    → Email #1 AI (few-shot examples, conditional logic)
    → Email #2 AI
    → Email #3 AI (the close in a 3-email sequence)
    → Email #4 AI (only in a 4-email sequence: the close)
    → Full Email #1 formula (conditional CRM text, sign-off only when the user's example has one)
    → Full Email #2-4 formulas
    → Domain Match formula (3-way: Match / No Match / Bad Email)
    → Merged Email formula (CRM email vs enriched email)
    → Outreach enrollment
```

**Contacts/Outbound Table** (many fields)
| # | Field | Action | autoRunCondition | Purpose |
|---|---|---|---|---|
| 1 | Lookup Company | `lookup_single_record` | always | Pull: company intelligence, personas, GTM motion, CRM detection, competitor status, HubSpot ID, funding stage |
| 2 | Language | `custom_ai_agent` | always | Classify language from LinkedIn languages + location fallback |
| 3 | SDR/BDR Lookup | `lookup_multiple_records` | always | Check if a rep already covers this company |
| 4 | Email #1 | `custom_ai_agent` | lookup `notNull` | Generate personalized cold email using intelligence + persona context |
| 5 | Email #2 | `custom_ai_agent` | Email #1 `notNull` | Follow-up email (different angle) |
| 6 | Email #3 | `custom_ai_agent` | Email #2 `notNull` | Third touch, the close in a 3-email sequence |
| 7 | Email #4 | `custom_ai_agent` | Email #3 `notNull` | Only in a 4-email sequence: the close |
| 8 | Full Email #1 | formula | none | Assemble: opener + conditional CRM line + body, plus a sign-off only when the user's example has one |
| 9 | Full Email #2-4 | formula (one per email) | none | Same assembly pattern for each email |
| 10 | Domain Match | formula | none | Three-way check: Match / No Match / Bad Email |
| 11 | Merged Email | formula | none | Pick CRM email (if match) else enriched email |
| 12 | Enroll in Campaign | outreach action or `baseloop_send_http_request` | Full Email #1 `notNull` | Send composed emails to outreach platform, after the user's yes to the full run |

### Email AI Agent Configuration

The wording rules for these emails (proof, subject, length, the ask, the signature) are in `messages.md` (held by the build skill and the outbound skill). Each email AI field uses a detailed system prompt with:
- **Name cleaning**: Strip emojis, titles (Prof., Dr.), prefixes. Use first name only.
- **Opener construction**: Reference the prospect's role + company intelligence. Never generic.
- **Conditional rep line**: If the SDR/BDR lookup found a rep, a formula adds the rep's name in a fixed line the user wrote. The prompt never writes a claim about who the rep works with. If no rep, omit entirely.
- **Locale-specific sign-off**: only when the user's example puts the sign-off in the body; otherwise the sequencer adds the signature. Then the sign-off follows the language (French "Cordialement", Italian "Cordiali saluti", English "Best").
- **3+ complete few-shot examples**: Full input → full output, taken from real emails the user supplies. Put them in `custom_ai_agent`'s `examples` property (`input-N` / `output-N` pairs, merge tags stripped), not pasted into the prompt. This is the single most important element for consistent format.
- **Web search off**: With `enableWebSearch: true`, `custom_ai_agent` takes no system prompt and no examples, so every email field runs with web search off and reads research gathered in earlier columns.
- **Model selection**: use a stronger writing model for nuanced first-touch copy and a faster model for simpler follow-ups.

### Formula-Assembled Final Email

The AI generates the personalized parts, but a formula controls the value proposition:

```
// Pseudo-logic for Full Email #1 assembly:
opener_from_ai
+ "\n\n"
+ (using_crm === "HubSpot" ? "connect HubSpot" : "connect your CRM")
+ " to " + value_proposition_from_ai
+ "\n\n" + closing_question_from_ai
+ (example_has_sign_off ? "\n\n" + locale_sign_off : "")
```

This gives you **precision control over the value prop** (deterministic, testable) while AI handles **personalization** (opener, question, tone). If the CRM detection changes, only the formula needs updating, with no AI re-runs.

### Key Decisions
- **Company intelligence is the fuel**: The quality of AI-generated emails depends entirely on the intelligence gathered at the company level (ICP research, GTM motion, competitor status, funding). Do this once on the Companies Master List and propagate via lookup.
- **One AI field per email**: Don't try to generate the whole sequence in one AI call. Separate fields let you re-run individual emails, use different models per email, and gate each on the previous (sequential dependency).
- **Formulas for conditional text, AI for personalization**: Never ask the AI to handle conditional value propositions, because it is non-deterministic. Use formulas for the parts that must be precise (CRM mention, pricing tier), AI for the parts that should vary (opener, question, angle).
- **Language classification drives everything**: Language determines the tone, the sign-off where the body carries one, and which campaign to enroll in. Classify once, use everywhere.
- **SDR/BDR team awareness**: Cross-table lookup against a team table lets a fixed line name the rep who already covers the company.
- **Domain match before sending**: The three-way domain check (Match/No Match/Bad Email) ensures you're sending to the right email. Bad emails get filtered out before outreach enrollment.

---

### Domain Match with Bounce Detection
Use a formula that performs three checks in one:
1. Extract domain from CRM email
2. Compare to company website domain (accept regional variants like `.fr` vs `.com`)
3. Check outbound sentiment for "Bounced" → output "Bad Email"

Three-way result (Match / No Match / Bad Email) gates which email to use. Pair with a "Merged Email" formula that picks the CRM email if domain matches, otherwise falls back to the enriched email.

---

### Dialer → Outreach Platform Feedback Loop
When a dialer platform pushes call outcomes via webhook:
1. Formula classifies disposition as Interested / Not Interested
2. Two `baseloop_send_http_request` fields POST to the outreach platform API — one for interested, one for not interested — each gated on the formula result
3. This closes the loop: cold call outcomes automatically update the email sequence platform

---

### Real Reply Detection for Untracked Replies
Outreach platforms may forward "untracked replies" — emails that arrived but weren't matched to a tracked thread. Before running reply classification, add a dedicated AI agent that runs only on `UNTRACKED_REPLIES` event type. It distinguishes:
- **Pass**: Human-authored content (OOO messages, actual replies, "no longer at company")
- **Junk**: System-generated noise (DMARC reports, Jira auto-responses, mailing list digests, bounce notifications)

Gate the full reply classification workflow on this agent returning "Pass".

---

### Outreach Platform Category Update via API
See "Not feeding classification back to outreach platform" in `pitfalls-outreach.md` (held by the start, build, review and diagnose skills). After reply classification, write the category back to the outreach platform and pause the sequence.

---

## Also read, from other groups

The file is in this skill's references.

| Pattern or strategy | File | Why |
|---|---|---|
| Pattern 1: HubSpot Import -> Full ICP Qualification -> Lead Finding -> CRM Sync | `patterns-qualification.md` | it holds a block on this area |
| Recency Gating | `patterns-crm.md` | the whole piece matters here too |
