# Baseloop GTM Plugin Development

Contributor notes for `plugins/baseloop-gtm/`. Paths below are relative to that folder unless they start with `plugins/`. This file lives outside the plugin folder, which ships no `AGENTS.md` or `CLAUDE.md`; `tests/plugin-folder.test.ts` holds that rule.

## Structure

### Skills
Each canonical skill is a directory under `skills/` with `SKILL.md` and its own `references/` (and optionally `assets/`). No cross-skill reference paths: every skill is self-contained. `../baseloop-gtm-codex/skills/` is a generated runtime mirror for Codex native plugin discovery; do not edit it directly. Run `bun run references:sync` after canonical skill/reference edits so the mirror stays in sync and excludes Claude-only skills.

Codex installs from the sibling `plugins/baseloop-gtm-codex/`, not the plugin folder. It lives outside this folder because the Claude plugin directory rejects a nested `.mcp.json`. Keep the Codex manifest at `plugins/baseloop-gtm-codex/.codex-plugin/plugin.json` and point the Codex marketplace source at `./plugins/baseloop-gtm-codex`; otherwise Codex will also discover the plugin folder's Claude-compatible `skills/` tree and show duplicate, double-prefixed skills.

The plugin has 9 skills in 3 layers:

- **Layer 1, facts the product answers live.** `platform-discovery.md` and the start skill's paragraph "Facts come from the product". A price, a limit, an action or a model is never written into a file: the skill asks the product.
- **Layer 2, know-how.** 6 area files (`area-sources.md`, `area-enrichment.md`, `area-outreach.md`, `area-crm.md`, `area-ai-research.md`, `area-tables.md`), the `pitfalls-*.md` and `patterns-*.md` files, and the shared rules `rules-plan.md`, `rules-build.md`, `rules-delivery.md`. They live in the 5 core skills only. No use-case skill holds a copy.
- **Layer 3, use cases.** 4 skills, 1 per standard use case. Each holds its core (`use-case-<x>.md`, the file every request of that use case reads), its recipes and its blocks. It loads the plan skill for the method and the build skill to build.

The 5 core skills:

- `skills/baseloop-gtm/SKILL.md`: the start skill (`name: baseloop-gtm`). What Baseloop is, the transport choice, the routing to the other 8, the rules that always hold. It answers a direct question or a small change in 1 area itself, from that area's know-how file. It is the only skill with the full Interaction Method block; the other 8 hold a short pointer to it (the sync injects both).
- `skills/baseloop-gtm-plan/SKILL.md`: workflow design (read-only by instruction). `question-round.md` is the 1 home of the rules for the question round.
- `skills/baseloop-gtm-build/SKILL.md`: workflow execution, with inline diagnosis.
- `skills/baseloop-gtm-review/SKILL.md`: workflow audit (read-only by instruction). The 22 checks are in `review-checklist.md`.
- `skills/baseloop-gtm-diagnose/SKILL.md`: debugging in 3 phases (investigate, diagnose, fix).

The 4 use-case skills: `baseloop-gtm-outbound-outreach`, `baseloop-gtm-person-and-company-enrichment`, `baseloop-gtm-inbound-enrichment`, `baseloop-gtm-score-and-route`.

Rules for whoever edits a skill:

- Every file in a skill's `references/` is named in that skill's `SKILL.md`, as a link or by its file name, in a table with the moment it is read. A reference file holds no markdown link to another `.md` file and never tells the agent to open a file of another skill.
- A reference file over 100 lines or over 10,000 characters starts with `## Contents`.
- Each `SKILL.md` stays under 5,000 tokens on invoke (`claude plugin details`), which is about 14,500 characters.
- In each use-case `SKILL.md`, "What it needs from the user" is a short form of the topic table in that skill's core. Whoever changes a rank or a topic changes both.
- A rule has 1 home. The start skill's lines under "Rules that always hold" state a rule without its mechanics; the home is the file named there.

### Manifests
- `.claude-plugin/plugin.json`: Claude Code plugin manifest with `mcpServers.baseloop`. Listing fields for the Claude plugin directory (`displayName`, links, keywords, icon) live here.
- `../baseloop-gtm-codex/.codex-plugin/plugin.json`: Codex plugin manifest with the `interface` block for native install.
- `../baseloop-gtm-codex/.mcp.json`: Codex MCP server config referenced by the Codex manifest.

The Codex package is also what the OpenAI plugin directory (ChatGPT and Codex) takes, as a ZIP built with `bun run package:zip:openai`. Its listing fields live in the Codex manifest's `interface` block, the review test cases and release notes under `extensions.com.openai`, and the OAuth declaration in `.mcp.json`. `tests/openai-package.test.ts` holds the directory's limits (30-character short description, 128-character prompts, five positive and three negative cases). Reviewer credentials go in the OpenAI portal, never in the package.

The OpenAI ZIP excludes the outbound skill entirely. `scripts/package/openai.ts` generates a restricted package with eight skills, an explicit scope notice in each entry point, no routes to the omitted skill, and listing text that describes the restriction. Repository-based Codex and Claude installs retain the full nine-skill package. Local validation does not establish directory policy approval; the resulting ZIP still requires submission review.

Behavioral cases live in their own repository, outside both installed packages. Clone it to `~/.baseloop-gtm/evals` so every worktree shares one checkout, or point `BASELOOP_GTM_EVALS_DIR` at it. Run `bun run eval --case b1-linkedin-native --ablation none --runs 3 --trust-plugin`. The wrapper stages a temporary plugin with the cases because Claude's eval command discovers cases below the plugin root. Results go to `results/` in the evals checkout; the temporary plugin is removed when the command ends.

`README.md` in the plugin folder is shown to users in the Claude plugin directory listing. Keep it written for someone installing the plugin; contributor notes belong in this file.

Shared reference content (37 files: the area files, the rules files, the pitfalls and patterns files, `transport.md`, `platform-discovery.md` and more) has 1 source in `docs/reference-sources/` and is copied into each consuming skill by the sync. See `docs/reference-sources/README.md` at the repo root.

## Runtime vs Authoring Context

**This file and the repo-root `AGENTS.md` are authoring context — they do not ship with the installed plugin.** Skills are packaged and installed into end-user environments where they run against *the user's* CLAUDE.md/AGENTS.md, not this repo's.

Consequences:
- Behavioral rules that govern skill runtime behavior must live inside the skill itself — in `SKILL.md` or files under its `references/`.
- When two or more skills share a behavioral principle, duplicate the guidance into each skill (via the sync mechanism in `docs/reference-sources/`).
- Rules in this file only shape how contributors edit the plugin.

## Updating

When modifying:
1. **Never hand-bump versions.** Release-please owns versions across `.claude-plugin/plugin.json`, `plugins/baseloop-gtm-codex/.codex-plugin/plugin.json`, `marketplace.json`, and `package.json`.
2. Keep each `SKILL.md` focused on the decision framework. Move long-form detail to `references/`.
3. When editing a shared reference (any file whose copy starts with the `SYNC SOURCE` line), edit `docs/reference-sources/<name>.md` first, then run `bun run references:sync`.
4. Verify frontmatter fields match the plugin spec.
5. Test skills by invoking them: `/baseloop-gtm`, `/baseloop-gtm-plan`, `/baseloop-gtm-build`, `/baseloop-gtm-review`, `/baseloop-gtm-diagnose`.

## MCP Server

The Baseloop MCP server is bundled with this plugin via the `mcpServers` entry in `plugin.json` (key: `baseloop`). Users authenticate through the plugin's connector flow (OAuth).

**Tool naming:** MCP tool prefixes are runtime-generated (UUID-based in Cowork, name-based in CLI) and cannot be hardcoded. Skills reference MCP tools by their short names (e.g., `list_tables`, `create_field`) in prompt body text. Read-only vs. mutation boundaries are enforced through prompt instructions, not tool permissions.

## Content Philosophy

Every line in a skill should change Claude's behavior when building workflows. If it wouldn't cause Claude to make a different decision, cut it.

Reference files provide depth on demand. SKILL.md provides the decision framework.
