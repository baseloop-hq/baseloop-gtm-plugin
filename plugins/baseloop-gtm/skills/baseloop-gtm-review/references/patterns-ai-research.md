<!-- SYNC SOURCE: docs/reference-sources/patterns-ai-research.md. Run `bun run references:sync` to refresh. Do not edit directly. -->

# Workflow Patterns: AI and research

Workflow recipes for common Baseloop GTM patterns. Each pattern shows the architecture (tables + field chains), key decisions, and autoRunCondition gating. The other groups are listed in `workflow-patterns.md`, the index.

**Runtime rule:** Action keys in these recipes are examples from workflows that existed when the pattern was written. Before using any action, call `list_actions` to choose the current backend action and `get_action_schema` to read its live `aiDescription`. If the backend action guide conflicts with a recipe, the backend guide wins.

**Nested-data note:** Patterns below that reference nested action data assume you follow the Nested Data Rule from the build skill: run the source action on 1 row, inspect `fullValue` with `get_row_details`, then reference the value with an inline path (`{{field_name.path.to.value}}`) or create an extraction field with a verified path — deliverable values the user should see get extraction columns, step-to-step wiring goes inline. Never use example paths below without confirming them against actual action output.

---

### Research Columns: Gather, Then Judge
Default open-ended, multi-source, cited research (ICP fit, funding, hiring, account briefs) to `parallel_research`, which takes typed `outputFields`. `custom_ai_agent` judges evidence the row already has (score, classify, extract, write). Use `custom_ai_agent` with web search for research only when the user names it, the answer is an array Send to Table fans out, or a specific model is required. With `enableWebSearch: true`, `custom_ai_agent` takes no system prompt and no examples: gather with web search in one column, judge with web search off and the profile in the system prompt in the next.

---

## Also read, from other groups

The file is in this skill's references.

| Pattern or strategy | File | Why |
|---|---|---|
| Pattern 13: Multi-Stage Company Qualification Funnel | `patterns-qualification.md` | it holds a block on this area |
| Pattern 15: AI-Powered Outreach Content Generation | `patterns-outreach.md` | it holds a block on this area |
