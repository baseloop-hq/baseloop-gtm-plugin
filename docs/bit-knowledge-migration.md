# Shared GTM knowledge for Bit

## Ownership

Author portable workflow knowledge in `docs/reference-sources/`. `registry.json` declares plugin consumers; `bit-export.json` declares the explicit Bit library. A file can be exported to Bit without becoming a public plugin route. The six `recipe-*.md` files preserve written Bit workflows that have no focused plugin entry. They do not activate account research or rep assist.

Plugin question topics remain in `use-case-*-questions.md` beside each entry skill. Cost presentation lives in `cost-reporting.md`. Transport, saved-context assumptions, question tools and the one-then-ten ladder are not exported. Bit supplies its own question cards, saved profile, plan tools, runtime sample cap and cost presentation.

The table below is the migration ownership map for the app's 31 original Markdown files. Existing virtual paths and catalogue IDs remain stable. Local adapters point to the shared owner; removing a body requires checking its existing regression assertions against the imported content and its adapter together.

| Existing Bit file under `skills/` | Owner after adoption |
|---|---|
| `build/SKILL.md` | Bit: host entry, UI, tooling or runtime policy; delegate portable decisions to shared area and recipe references |
| `crm-audit/SKILL.md` | Bit: host entry, UI, tooling or runtime policy; delegate portable decisions to shared area and recipe references |
| `diagnose/SKILL.md` | Bit: host entry, UI, tooling or runtime policy; delegate portable decisions to shared area and recipe references |
| `engineering/SKILL.md` | Bit: host entry, UI, tooling or runtime policy; delegate portable decisions to shared area and recipe references |
| `help/SKILL.md` | Bit: host entry, UI, tooling or runtime policy; delegate portable decisions to shared area and recipe references |
| `navigate/SKILL.md` | Bit: host entry, UI, tooling or runtime policy; delegate portable decisions to shared area and recipe references |
| `plan/SKILL.md` | Bit: host entry, UI, tooling or runtime policy; delegate portable decisions to shared area and recipe references |
| `references/action-catalog.md` | Bit: host entry, UI, tooling or runtime policy; delegate portable decisions to shared area and recipe references |
| `references/cost-estimation.md` | Shared `cost-estimation.md`; Bit keeps any reporting or catalog-shape differences |
| `references/error-patterns.md` | Shared `error-patterns.md`; Bit keeps any reporting or catalog-shape differences |
| `references/pitfalls.md` | Shared `pitfalls.md`; Bit keeps any reporting or catalog-shape differences |
| `references/platform-discovery.md` | Shared `platform-discovery.md`; Bit keeps any reporting or catalog-shape differences |
| `references/scaling-ladder.md` | Bit: host entry, UI, tooling or runtime policy; delegate portable decisions to shared area and recipe references |
| `references/tool-classifications.md` | Bit: host entry, UI, tooling or runtime policy; delegate portable decisions to shared area and recipe references |
| `references/workflow-patterns.md` | Shared `workflow-patterns.md`; Bit keeps any reporting or catalog-shape differences |
| `review/SKILL.md` | Bit: host entry, UI, tooling or runtime policy; delegate portable decisions to shared area and recipe references |
| `setup/SKILL.md` | Bit: host entry, UI, tooling or runtime policy; delegate portable decisions to shared area and recipe references |
| `use-cases/SKILL.md` | Bit: host entry, UI, tooling or runtime policy; delegate portable decisions to shared area and recipe references |
| `use-cases/references/abm.md` | Shared `recipe-abm.md`; Bit keeps intake, cards and suggestions |
| `use-cases/references/account-research.md` | Bit: inactive stub, unchanged |
| `use-cases/references/crm-cleanup.md` | Shared `recipe-crm-cleanup.md`; Bit keeps intake, cards and suggestions |
| `use-cases/references/crm-enrichment.md` | Shared `recipe-crm-enrichment.md`; Bit keeps intake, cards and suggestions |
| `use-cases/references/crm-reactivation.md` | Shared `recipe-crm-reactivation.md`; Bit keeps intake, cards and suggestions |
| `use-cases/references/gtme-rules-crm-and-delivery.md` | Shared `rules-build.md`, `area-crm.md`, `rules-delivery.md`; Bit keeps request intake and plan state |
| `use-cases/references/gtme-rules.md` | Shared `rules-build.md`, `area-crm.md`, `rules-delivery.md`; Bit keeps request intake and plan state |
| `use-cases/references/inbound-enrichment.md` | Shared `use-case-inbound-enrichment.md`; Bit keeps intake, cards and suggestions |
| `use-cases/references/outbound.md` | Shared `use-case-outbound.md`; Bit keeps intake, cards and suggestions |
| `use-cases/references/prospecting.md` | Shared `use-case-prospecting.md`; Bit keeps intake, cards and suggestions |
| `use-cases/references/rep-assist.md` | Bit: inactive stub, unchanged |
| `use-cases/references/signals.md` | Shared `recipe-signals.md`; Bit keeps intake, cards and suggestions |
| `use-cases/references/tam-sourcing.md` | Shared `recipe-tam-sourcing.md`; Bit keeps intake, cards and suggestions |

## Updating

1. Change canonical source files and run `bun run references:sync`, `bun test` and `bun run release:validate`. Export dependencies must be included in the manifest. Keep files readable independently and references relative to the shared library.
2. Review and merge the plugin change. In the app, run `yarn sync-shared-knowledge <plugin-checkout> <full-commit-sha>` from `packages/langgraph`, then `yarn generate-skills-bundle`. The importer reads committed Git objects; dirty working files are ignored.
3. Verify the app's offline lock check, skill and routing tests, types and bounded Bit scenarios. Commit the pin, generated Markdown and bundle together. The app must pin a merged plugin commit before merging, and release its regenerated worker package normally.

A plugin release never changes a running Bit deployment. Revert the app adoption commit to restore its previous pin, content and bundle together. Do not repair generated files by hand.

## Verification ownership

- `tests/bit-knowledge-export.test.ts`: explicit export, closed reference dependencies, absence of host tool calls and all nine written routes.
- Existing plugin reference, skill and packaging tests: canonical copies, self-contained entry skills, Claude/Codex mirrors and OpenAI exclusions.
- App `sharedKnowledgeSource.test.ts`: committed-object import, stable digests, offline drift detection, validation before replacement and retention of local adapters.
- App skills, onboarding, recipe-routing and continuing-turn suites: preserved entry paths, safeguards, routing status and checkpoint refresh. Runtime approval and billing contracts are unchanged.
- Bounded dev conversations: useful table plans, phone requirements, CRM score updates without repeated routing, successful-but-wrong-result diagnosis and multilingual onboarding. Packaging checks alone do not prove these behaviors.
