# Baseloop GTM

Build lead lists, enrich them and set up LinkedIn outreach in Baseloop, by describing the workflow to your agent. Nothing sends until you approve. The plugin connects [Baseloop](https://baseloop.io) and adds 9 skills that design, build, review and fix the workflow for you.

## Example

```
> Find Heads of Sales at B2B SaaS companies in Germany and the Netherlands,
  get work email and mobile, then add them to my LinkedIn sequence.

⏺ Plan (Baseloop GTM)
  1 table · Find People → Waterfall Email → Waterfall Phone → Send to sequence

⏺ create_table "Heads of Sales · Europe"
  500 people imported

⏺ run_field Waterfall Email, Waterfall Phone · first 1 row, then first 10
  Lena Hartwig   Head of Sales   North Cargo    lena@northcargo.example     +49 157 ••• ••29
  Maja Solberg   VP Sales        Harbor Labs    maja@harborlabs.example     +46 70 ••• ••93
  ... 8 more · 9 of 10 emails found

  490 rows left. Here is the credit estimate for the full run. Run it?

⏺ Send to sequence "Heads of Sales · connect" · preview on 3 rows
  The column is set up. Switch the sequence on in Baseloop when the texts are right.
```

Your agent plans the workflow, builds it one step at a time and checks each step on 1 row, then 10, before it asks you to approve the full run. It sets up LinkedIn outreach and never starts it: you switch the sequence on.

## Install

```
/plugin install baseloop-gtm --marketplace baseloop-hq/baseloop-gtm-plugin
```

Then run `/mcp`, pick **baseloop** and sign in. In the Claude apps and Cowork, connect Baseloop as a connector when asked. You need a Baseloop account with a workspace: start one at [baseloop.io](https://baseloop.io).

Start with `/baseloop-gtm` and say what you want to build.

## Skills

| Skill | What it does |
|---|---|
| `/baseloop-gtm` | Start here. Answers questions about Baseloop and picks the right skill for your request. |
| `/baseloop-gtm-plan` | Designs a workflow from a goal: which tables, which steps, in what order. Changes nothing. |
| `/baseloop-gtm-build` | Builds the workflow step by step and verifies each step before the next. |
| `/baseloop-gtm-diagnose` | Finds why a column errors or data stops flowing, fixes it and checks the fix. |
| `/baseloop-gtm-review` | Audits an existing workflow for known pitfalls, wasted credits and data-quality risks. Changes nothing. |

Your agent loads the other 4 by itself when a task needs them:

| Skills | What they hold |
|---|---|
| `baseloop-gtm-outbound-outreach`, `baseloop-gtm-person-and-company-enrichment`, `baseloop-gtm-inbound-enrichment`, `baseloop-gtm-score-and-route` | The 4 standard use cases. Each says what it needs from you, what it reads, what it writes and what it never does. |

The know-how for each part of Baseloop (sources, enrichment, outreach, CRM, AI research, tables) lives in files the 5 skills above read when a step needs it.

## Credits and approvals

Enrichment and other paid steps spend your Baseloop credits. The skills test on 1 row and then 10 before anything larger, and a full run starts only after you approve it with the row count and a credit estimate in front of you. Deleting existing data always asks first. LinkedIn outreach is sent from the LinkedIn accounts you connect, and only after you switch a sequence on in Baseloop.

## What it runs, sends and stores

- **Connects to Baseloop.** The plugin declares one remote MCP server, `https://api-v2.baseloop.io/v1/mcp`. You sign in with your Baseloop account; the plugin ships no keys and stores none.
- **Runs the Baseloop CLI if you have it.** The plugin bundles no scripts, hooks or binaries. If you installed the `baseloop` CLI yourself, the skills run its commands (`baseloop doctor`, `baseloop tools ...`) in place of the MCP server. The CLI talks to the same Baseloop API. Without the CLI, everything goes through the MCP server.
- **Sends data only to Baseloop.** The skills call no other service. Baseloop then passes data to the enrichment providers, CRMs and sequencers you connected, for the steps you asked for.
- **Handles personal data.** Workflows read and store names, work emails, phone numbers and CRM records in your Baseloop workspace. Tables, columns and rows your agent creates stay there until you delete them or close the account. Baseloop does not receive your conversation, only the tool calls your agent makes.
- **Writes one local file, only on request.** If you ask the agent to save a workflow learning, it writes a Markdown note under `docs/solutions/` in your current project.

## Business contact data: sources, lawful use and opt-out

Workflows can process names, business emails, phone numbers and professional profiles.

- **Sources.** Depending on the action and configuration, results come through Baseloop enrichment services, third-party enrichment providers, LinkedIn-related sources, and customer-connected CRMs or imported files. Freshness and verification depend on the action and its settings. The privacy policy describes data processing and retention.
- **Lawful use.** For customer-controlled workspace data, Baseloop generally acts as a processor or service provider under the applicable customer agreement and data processing addendum. The customer is the data controller and must establish an appropriate lawful basis, which may include legitimate interests under GDPR Article 6(1)(f) where its conditions are met. Customers must also meet the messaging rules that apply to their use. Availability of a contact does not by itself authorize outreach. The [privacy policy](https://baseloop.io/privacy-policy) explains Baseloop's processing and rights procedures.
- **Rights and opt-out requests.** Contact **dpo@baseloop.io**, the address in the published privacy policy, to request access, correction or deletion, or to object to processing. For a customer's campaign, also use its unsubscribe or opt-out channel. These are requests handled under the policy, not a promise of automatic deletion or global suppression.

### Outreach safeguards

- Each organization has a do-not-contact list. A person on it is never contacted again from that organization's LinkedIn accounts: their sequence stops and a pending connection request is withdrawn.
- The skills check do-not-contact and suppression information before campaign enrolment and treat a request to stop as an opt-out, not as a later follow-up.
- Email is sent through the customer's connected sequencer, whose unsubscribe and suppression controls also apply.
- The agent may configure a LinkedIn sequence and show sample messages, but a person enables and starts sending in Baseloop.

## More

The same skills install in Codex and Gemini CLI: see the [repository README](https://github.com/baseloop-hq/baseloop-gtm-plugin#readme).

[Website](https://baseloop.io) · [Docs](https://docs.baseloop.io) · [Help](https://help.baseloop.io) · [Privacy policy](https://baseloop.io/privacy-policy) · [Terms of service](https://baseloop.io/terms-of-service) · [License](https://github.com/baseloop-hq/baseloop-gtm-plugin/blob/main/LICENSE)
