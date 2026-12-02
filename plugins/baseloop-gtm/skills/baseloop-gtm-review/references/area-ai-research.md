<!-- SYNC SOURCE: docs/reference-sources/area-ai-research.md. Run `bun run references:sync` to refresh. Do not edit directly. -->

# AI research know-how

AI steps answer what no database holds, and they cost the most per row. This file holds the rules for gathering and judging in separate steps, and for not re-running what already ran.
Read it for a direct question or a small change about an AI step, before planning, creating, running or fixing an AI step, and when a review finding needs the rule behind it.

Which models an action offers and what each costs come from the product: `resolve_action_options` with `field` set to the model field the action's schema names (on `parallel_research` it is a tier, `processor`, not a model) and `creditCost` in `get_action_schema`.

## Rules

- **Layered qualification**: don't qualify in one step. Use a multi-stage funnel: dedup (website validation) → qualification (business model, competitor detection, CRM detection) → segment split (SaaS vs Service) → deep enrichment (intelligence, funding, hiring, traffic). Each stage should improve the next decision; avoid skipping deep enrichment when it materially improves the selected outcome.

### Research goes to parallel_research, judgment to custom_ai_agent

Default open-ended, multi-source, cited research (ICP fit, funding, hiring, account briefs) to `parallel_research`, which takes typed `outputFields`. `custom_ai_agent` judges evidence the row already has (score, classify, extract, write); use it with web search for research only when the user names it, the answer is an array Send to Table fans out, or a specific model is required. With `enableWebSearch: true`, `custom_ai_agent` takes no system prompt and no examples: gather with web search in one column, then judge with web search off and the profile in the system prompt in the next. AI work is always an action column, never a plain primitive field.

### AI actions are non-deterministic

Custom AI Agent fields produce different results each run. Never re-run upstream AI fields to fix a downstream config issue. Ask: "Which field's *configuration* changed?" Re-run only that one.
