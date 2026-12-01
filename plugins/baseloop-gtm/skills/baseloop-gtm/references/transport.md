<!-- SYNC SOURCE: docs/reference-sources/transport.md. Run `bun run references:sync` to refresh. Do not edit directly. -->

# Baseloop Transport

Use whichever Baseloop transport is available and healthy when the workflow needs live Baseloop data. Prefer the CLI when its readiness probes pass; otherwise use MCP when its tools are available and authenticated.

If a parent or earlier step in the same workflow already used CLI or MCP successfully, keep using that transport for later Baseloop calls. Do not mix CLI and MCP in the same workflow unless the current transport fails and the user approves fallback.

## Contents

- Selection Order
- Organization: the steps that settle which organization
- CLI Invocation
- Tool Catalog And Schema Loading
- MCP Invocation
- Tool Name Stability
- Safety

## Selection Order

1. Prefer CLI when all CLI readiness probes succeed:
   - `command -v baseloop`
   - `baseloop doctor --json` reports usable auth/API access. Do not reject CLI because of advisory checks such as `gtm_skills`, `cli_version`, or missing local agent-skill installs; only failed auth/API access disqualifies CLI.
   - `baseloop tools list --agent` returns a compact JSON tool catalog
   - `baseloop tools call list_organizations --input '{}' --agent` returns JSON. This read-only call needs no organization.
2. Otherwise use MCP when the Baseloop MCP tools are available and authenticated. Probe with the same first call, `list_organizations` with `{}`.
3. If neither transport works, stop and report the setup/authentication steps needed before live Baseloop work can continue.

An `ORG_REQUIRED` error from an org-scoped tool (for example `list_workspaces` with `{}` on a login that reaches several organizations) means the CLI works and the organization is missing. It is never a failed probe and never a reason to fall back to MCP: pass the organization, see "Organization" below.

After selecting, tell the user once, in 1 short line: "using Baseloop CLI" or "using Baseloop MCP".

## Organization

`list_organizations` returns each organization the login reaches, with its name and id, and `currentOrganizationId`, the organization the login is set to. An org-scoped tool takes the organization as `orgId` (`organizationId` is accepted too). On a login that reaches several organizations, an org-scoped call without it answers `ORG_REQUIRED`.

Which organization to use is settled once per session, before the first org-scoped call, by the steps below. Never read, plan or build in an organization the user did not name or choose.

A build in the wrong organization writes real tables there.

1. Call `list_organizations` (the readiness probe). 1 organization: use it, no question, no line.
2. Several, and the user named one, even loosely ("demo org"): match it to 1 name and say it back in 1 line ("Working in DEMO - Baseloop."). When 2 names fit, ask. When none fits, say so in 1 line, list the names and ask.
3. Several, none named: route first, then ask once: "Which organization should I work in?" Asked alone, it goes through the question tool: the first option, recommended, is the login's current one (`currentOrganizationId`). With more than 4, the question lists every name, 3 others are options (the 3 most recently used when the tool returns that, else the first 3 it returns) and the user types any other name. When another plain question is open (the recipe's buyer question), both go in 1 plain message listing every name.
4. After an answer, say the name back in 1 line. Keep it for the session and pass it on every org-scoped call as `orgId` (`organizationId` works too): `list_workspaces` with `{"orgId":"<org-id>"}`.

## CLI Invocation

Use the CLI for former MCP tools through:

```bash
baseloop tools call <tool_name> --input '<json-object>' --agent
```

Use `--agent` for routine workflow calls. It prints raw success data and structured JSON errors, which keeps context smaller than the full CLI envelope. Use `--json` only when you need envelope metadata such as `ok`, `summary`, or `meta`.

Prefer compact CLI commands whenever they can answer the next decision:

| Purpose | Preferred command |
| --- | --- |
| CLI/API/auth health | `baseloop doctor --json` |
| CLI command shape | `baseloop tools --agent --help` |
| Tool discovery | `baseloop tools list --agent` |
| One tool's full input schema/detail | `baseloop tools describe <tool_name> --agent` |
| Tool execution | `baseloop tools call <tool_name> --input '<json-object>' --agent` |

Do not use verbose JSON envelopes or full schema/detail responses when a compact command already has enough information for the next step.

Examples:

```bash
baseloop tools call list_organizations --input '{}' --agent
baseloop tools call list_workspaces --input '{"orgId":"<org-id>"}' --agent
baseloop tools call list_tables --input '{"orgId":"<org-id>","workspaceId":"<workspace-id>"}' --agent
baseloop tools call get_table_schema --input '{"orgId":"<org-id>","tableId":"<table-id>"}' --agent
baseloop tools call run_field --input '{"orgId":"<org-id>","tableId":"<table-id>","fieldId":"<field-id>","runAction":"first_one"}' --agent
```

The catalog (`baseloop tools list --agent`) shows which tools are org-scoped. On a login that reaches several organizations, each of them needs `orgId` in its input, as in the examples.

## Tool Catalog And Schema Loading

Do not load every full tool schema at startup or during transport readiness. Use `baseloop tools list --agent` only as a compact discovery catalog: it lists tool names, descriptions, org scope, and safety metadata such as read-only/destructive status, cost hints, and idempotency. Treat the catalog as summary-only; it is not the source for full input schemas.

The CLI supports detail on demand with `baseloop tools describe <tool_name> --agent`, which fetches one tool's full input schema/detail. `baseloop tools schema <tool_name> --agent` is an alias. Use either command lazily. Never replace the compact catalog with an all-tools full-schema dump.

Fetch a full transport-tool input schema only for the one tool you are about to call, and only when you need it because the tool is unfamiliar, the input object is unclear, the login reaches several organizations and it is unclear whether the tool takes `orgId`, or a structured CLI/MCP error says the input is invalid. If the CLI has no schema-detail command, do not invent one and do not fall back to loading all tools; call known tools with the documented input object and rely on structured errors for missing or invalid arguments.

Keep transport-tool input schemas separate from Baseloop action schemas. `get_action_schema` is the live schema/guide for configuring an action field inside a workflow; call it only after `list_actions` narrows the action candidates and only for the action being configured or compared.

## MCP Invocation

Use the same tool name and input object through the Baseloop MCP tool surface.

Examples:

```text
list_organizations {}
list_workspaces {"orgId":"<org-id>"}
list_tables {"orgId":"<org-id>","workspaceId":"<workspace-id>"}
get_table_schema {"orgId":"<org-id>","tableId":"<table-id>"}
run_field {"orgId":"<org-id>","tableId":"<table-id>","fieldId":"<field-id>","runAction":"first_one"}
```

MCP tool prefixes can be runtime-generated by the host. Do not hardcode prefixed names; refer to Baseloop tools by their short names in instructions.

## Tool Name Stability

Tool names such as `list_tables`, `create_field`, `run_field`, and `wait_for_run` are transport-neutral. The workflow logic should talk about the Baseloop tool name first, then invoke it through the selected transport.

## Safety

- Read-only phases use only read-only tools, regardless of transport.
- Destructive tools require explicit user approval, regardless of transport.
- Paid or high-cost execution follows the Scaling Ladder and cost approval gates.
- Every non-source runnable `run_field` call must include `runAction`. Source import fields are the exception: call them with only `tableId` and `fieldId` so the source import runs through its own table-level import behavior. Formula and data-extraction fields are not runnable; validate formulas with `preview_formula` and by inspecting row values after referenced cells have data.
