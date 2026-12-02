# Baseloop GTM Plugin

A plugin for [Baseloop](https://baseloop.io), one tool for lead lists, enrichment and LinkedIn outreach. Build GTM workflows (lead lists, enrichment, qualification, CRM sync, LinkedIn outreach) through conversation in Claude Code, Codex, or Gemini CLI. Nothing sends until you approve.

**Includes 9 skills, instructions for the Baseloop CLI, and MCP compatibility.**

## Install

### Claude Code

In Claude Desktop (Cowork tab):

1. **Customize** → **Browse plugins** → **Personal** → **+** → **Add marketplace by URL**
2. Paste: `https://github.com/baseloop-hq/baseloop-gtm-plugin`
3. **Sync**, then install **baseloop-gtm**.

In the Claude Code CLI:

```bash
claude plugin marketplace add baseloop-hq/baseloop-gtm-plugin
claude plugin install baseloop-gtm
```

After install, run `/baseloop-gtm` to let the plugin choose planning, building, review, diagnosis, or setup guidance.

### Codex

The repository includes native marketplace metadata for Codex plugin discovery. Codex installs from the Codex-only package root at `plugins/baseloop-gtm-codex` so it sees one skill tree, not the Claude-compatible `skills/` directory next to it.
The MCP server auto-registers from the plugin's `.mcp.json` and remains the deployable default until the Baseloop CLI is available. When the `baseloop` CLI is installed and its tool bridge is healthy, skills prefer CLI calls.

```bash
# 1. Register the marketplace.
codex plugin marketplace add baseloop-hq/baseloop-gtm-plugin

# 2. Install via the Codex TUI.
codex
# inside Codex: /plugins -> find Baseloop GTM -> Install -> restart codex
```

After install, start from the Baseloop GTM skill. Codex may display the plugin namespace separately, so the root command appears as `/baseloop-gtm:baseloop-gtm`; the 5 skills you call by name are `baseloop-gtm`, `baseloop-gtm-plan`, `baseloop-gtm-build`, `baseloop-gtm-review`, and `baseloop-gtm-diagnose`.

### Gemini CLI

Gemini has no native plugin spec; everything flows through the converter:

```bash
git clone https://github.com/baseloop-hq/baseloop-gtm-plugin.git
cd baseloop-gtm-plugin
bun install
bun run src/index.ts install --to gemini
```

This writes:
- Skills to `~/.gemini/skills/<skill-name>/`
- MCP server config merged into `~/.gemini/settings.json` (existing config preserved)

If your MCP server config has env-var keys that look like secrets (`API_KEY`, `TOKEN`, etc.), the installer prints a warning so you can review before committing `settings.json` to version control.

### Install both at once

```bash
bun run src/index.ts install --to all
```

Detects which CLIs are installed under `~/.codex` and `~/.gemini`; skips missing targets gracefully.

### Cleanup

The Bun converter records every file it writes in an install manifest. Use `cleanup` to remove a previous install without touching unrelated files:

```bash
bun run src/index.ts cleanup --target codex
bun run src/index.ts cleanup --target gemini

# Preview what would be removed:
bun run src/index.ts cleanup --target codex --dry-run
```

## Skills

| Skill | Purpose |
|---|---|
| `/baseloop-gtm` | Start here: answers questions about Baseloop, picks the right skill and the transport |
| `/baseloop-gtm-plan` | Design a workflow architecture from a goal |
| `/baseloop-gtm-build` | Build a planned workflow step by step |
| `/baseloop-gtm-review` | Audit an existing workflow for pitfalls |
| `/baseloop-gtm-diagnose` | Investigate and fix a failing field |

The agent loads 4 more skills by itself when a task needs them, 1 for each standard use case: outbound outreach, person and company enrichment, inbound enrichment, score and route. The know-how for each part of Baseloop (sources, enrichment, outreach, CRM, AI research, tables) lives in files the skills read when a step needs it.

Claude Code and Gemini show the commands above directly. Codex may present them under the Baseloop GTM plugin namespace.

## Requirements

- A [Baseloop](https://baseloop.io) account with an active workspace.
- For Gemini installs: [Bun](https://bun.sh) (`curl -fsSL https://bun.sh/install | bash`).
- For Claude Code: only the plugin install steps above.

## Local Development

```bash
bun install
bun test                  # contract tests
bun run release:validate  # release-config + metadata + reference-sync drift
bun run references:sync   # apply edits to docs/reference-sources/ across consuming skills
```

See [`AGENTS.md`](./AGENTS.md) for the contributor working agreement.

## License

[Baseloop Source-Available License](./LICENSE)

## Data handling and package scope

The [plugin README](./plugins/baseloop-gtm/README.md#business-contact-data-sources-lawful-use-and-opt-out) describes business-data sources, customer responsibilities and opt-out requests. Baseloop combines enrichment services with third-party providers and customer-connected sources.

Claude and repository-based Codex installations include nine skills. The OpenAI-directory ZIP excludes outbound campaign planning and message drafting and contains eight skills. Directory approval is a separate review from the local package checks.

Behavioral evals live in their own repository. With a checkout of it in place (see `docs/plugin-development.md`), run `bun run eval --case b1-linkedin-native --ablation none --runs 3 --trust-plugin` to exercise the native LinkedIn planning case with mock tools.
