<!-- SYNC SOURCE: docs/reference-sources/cost-reporting.md. Run `bun run references:sync` to refresh. Do not edit directly. -->

# Plugin cost reporting

## When to Raise Cost With the User

Check prices and the balance before every paid step, without making it a topic. Raise cost in three cases only:

1. **The user asks.** Answer the question asked: a request for a run's cost is not a request for the whole balance.
2. **The work is large.** When the planned run would use 10% or more of the credits available (`availableCredits` in `get_credit_balance`), give the estimate and ask before it runs. Judge the whole intended run, not each batch. Approval holds for that scope and that estimate: ask again only when either grows.
3. **A real limit is in the way.** Not enough credits, an own-key allowance nearly used (`ownKeyRuns`), an action the plan does not include (`canAccess`, `minimumPlan`). Name the limit and the next step.

The approval before a full run stays, whatever the cost: the user sees the 10-row results first. Under the 10% line, 1 sentence with the estimate is enough: no cost section and no price list.

Only quote numbers a tool returned for the planned configuration. A price that is missing, null or incomplete is unknown, never zero and never free: say that the cost cannot be estimated yet and that the 1-row test will show it. Never multiply a per-row price by a row count unless you know how many rows will actually run the step.


## Example Estimate Format

Use examples like this for user-facing plans:

```text
Illustrative first-row estimate: 1 company
- Source import: creditCostHint free
- Company enrichment: creditCostHint paid
- Qualification formula: free
- AI fallback: creditCostHint variable, gated on missing domain

Illustrative batch estimate: 10 companies (only where approved)
- Expected paid runs: 10 enrichment runs
- Expected variable runs: only rows missing domain after enrichment

Illustrative full-scope estimate: 1,000 companies (only where approved)
- Estimate from the approved sample's observed pass rate and fallback rate
- Requires approval before execution
```

Avoid static action credit lists in the plugin. If a user needs current costs, rely on backend metadata, action guides, and observed rung behavior.


## Recurring work

For scheduled work in this plugin, state the cost per fire and obtain approval before switching it on. Before enabling Auto-update dependents, explain its credit consequence.
