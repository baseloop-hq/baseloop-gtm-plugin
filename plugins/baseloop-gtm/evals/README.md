# Evals for the baseloop-gtm plugin

Run from the repo root:

    claude plugin eval plugins/baseloop-gtm --ablation none --no-publish --trust-plugin

- The cases check what the agent plans or says. No case builds anything.
- `mocks/baseloop/` holds stored answers for 11 read-only tools, captured from a demo org on 2026-11-28, with names and ids replaced. Write tools have no mock, so the agent cannot call them.
- `list_actions` returns the shortened preview the product gives an outside agent for that org today.
- 1 value is changed on purpose: the price of `waterfall_email_enrichment` is 3 credits, so case c1 can tell a price read from the product from a number typed into a skill.
