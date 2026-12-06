<!-- SYNC SOURCE: docs/reference-sources/workflow-patterns.md. Run `bun run references:sync` to refresh. Do not edit directly. -->

# Workflow Patterns: index

Workflow recipes for common Baseloop GTM patterns, cut by topic. Find the pattern or the strategy by its title, then open the file named beside it. The file is in this skill's references.

**Runtime rule:** Action keys in these recipes are examples from workflows that existed when the pattern was written. Before using any action, call `list_actions` to choose the current backend action and `get_action_schema` to read its live `aiDescription`. If the backend action guide conflicts with a recipe, the backend guide wins.

**Nested-data note:** Patterns below that reference nested action data assume you follow the Nested Data Rule from the build skill: run the source action on 1 row, inspect `fullValue` with `get_row_details`, then reference the value with an inline path (`{{field_name.path.to.value}}`) or create an extraction field with a verified path — deliverable values the user should see get extraction columns, step-to-step wiring goes inline. Never use example paths below without confirming them against actual action output.

## Table of Contents

| # | Pattern | Use When |
|---|---------|----------|
| 1 | HubSpot Import → ICP Qualification → Lead Finding → CRM Sync | Full B2B pipeline from HubSpot source |
| 2 | Content Magnet / Inbound Leads → Account Qualification | Processing inbound leads or sign-ups |
| 3 | Webhook-Sourced Workflow (External System Triggers) | Receiving data from ad platforms, dialers, outreach tools |
| 4 | Dual Entry Point Workflow | Multiple data sources converging into one pipeline |
| 5 | External Scoring Data → Enrichment → HubSpot | Working with third-party scoring/intent data |
| 6 | Shared Blocklist with Multi-Source Feeding | Dedup across multiple workflows |
| 7 | Content Magnet with Email Verification + Job Change | Inbound leads needing email quality + recency checks |
| 8 | LinkedIn Ad Engagement → Workflow | Converting LinkedIn ad engagement into pipeline |
| 9 | Call Data Analysis + Phone Number Workflow | Processing dialer/call platform data |
| 10 | LinkedIn Network Analysis (Bidirectional Lookup) | Warm intro path mapping via mutual connections |
| 11 | Outreach Reply Processing (Outreach → HubSpot → Slack) | Classifying and routing email replies |
| 12 | Multi-Dimensional Campaign Routing via Formulas | Language × persona → dynamic campaign assignment |
| 13 | Multi-Stage Company Qualification Funnel | Layered qualification (dedup → qualify → segment → enrich) |
| 14 | Job Change Detection | Detecting when contacts switch companies |
| 15 | AI-Powered Outreach Content Generation | Per-prospect personalized multi-email sequences |

## Where each pattern and strategy lives

| Pattern or strategy | File | Note |
|---|---|---|
| Pattern 1: HubSpot Import -> Full ICP Qualification -> Lead Finding -> CRM Sync | `patterns-qualification.md` | |
| Pattern 2: Content Magnet / Inbound Leads -> Account Qualification | `patterns-inbound.md` | |
| Pattern 3: Webhook-Sourced Workflow (External System Triggers) | `patterns-sources.md` | Also for: qualification. |
| Pattern 4: Dual Entry Point Workflow | `patterns-sources.md` | |
| Pattern 5: External Scoring Data -> Enrichment -> HubSpot | `patterns-crm.md` | Also for: qualification. |
| Standard Enrichment Stack | `patterns-enrichment.md` | |
| Research Columns: Gather, Then Judge | `patterns-ai-research.md` | |
| Design Guards | `patterns-outreach.md` | Also for: sources. |
| autoRunOnNewRow Strategy | `patterns-tables.md` | |
| autoUpdateDependents Strategy | `patterns-tables.md` | |
| HubSpot Engagement Notes as Audit Trail | `patterns-crm.md` | |
| Blocklist/Exclusion Tables | `patterns-crm.md` | Also for: enrichment. |
| Pattern 6: Shared Blocklist with Multi-Source Feeding | `patterns-crm.md` | Also for: enrichment. |
| Pattern 7: Content Magnet with Email Verification + Job Change Detection | `patterns-inbound.md` | |
| Pattern 8: LinkedIn Ad Engagement → Workflow | `patterns-sources.md` | |
| Pattern 9: Call Data Analysis + Phone Number Workflow | `patterns-more.md` | |
| Pattern 10: LinkedIn Network Analysis (Bidirectional Cross-Table Lookup) | `patterns-more.md` | |
| Template Cloning for Campaign Batches | `patterns-tables.md` | |
| Dual-Domain HubSpot Lookup | `patterns-crm.md` | |
| Recency Gating | `patterns-crm.md` | Also for: tables, outreach. |
| Multi-Content-Asset Attribution | `patterns-inbound.md` | |
| Webhook as Universal Data Ingestion | `patterns-sources.md` | |
| Per-Person Per-Segment Sourcing Tables | `patterns-sources.md` | |
| Dynamic URL Construction via Formula | `patterns-outreach.md` | |
| People-Finding Strategy: LinkedIn vs AI Web Search | `patterns-sources.md` | |
| OOO Auto-Reply Mining | `patterns-outreach.md` | |
| Outreach Reply Slack Notification Filtering | `patterns-outreach.md` | |
| Pattern 11: Outreach Reply Processing Workflow (Outreach Platform → HubSpot → Slack) | `patterns-outreach.md` | |
| Pattern 12: Multi-Dimensional Campaign Routing via Formula Chain | `patterns-outreach.md` | |
| Pattern 13: Multi-Stage Company Qualification Funnel | `patterns-qualification.md` | |
| Pattern 14: Job Change Detection Workflow | `patterns-crm.md` | |
| Pattern 15: AI-Powered Outreach Content Generation | `patterns-outreach.md` | |
| Domain Match with Bounce Detection | `patterns-outreach.md` | |
| Dialer → Outreach Platform Feedback Loop | `patterns-outreach.md` | |
| Real Reply Detection for Untracked Replies | `patterns-outreach.md` | |
| Outreach Platform Category Update via API | `patterns-outreach.md` | |

Read the figure and billing rule from `creditCost` on `get_action_schema`, with the planned `input`. Recipe cost labels describe the shape only and never override live metadata.
