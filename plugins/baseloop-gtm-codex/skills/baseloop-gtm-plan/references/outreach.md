<!-- SYNC SOURCE: docs/reference-sources/outreach.md. Run `bun run references:sync` to refresh. Do not edit directly. -->

# Outreach: who sends what

Baseloop is one tool for lead lists, enrichment and LinkedIn outreach. This file says which tool sends on which channel, and what the agent may and may not do around a send. The action's own guide (`get_action_schema` on the action) holds the configuration detail and wins over anything written here.

## The channel rule

| Channel | Default | When the team says they use their own tool |
|---|---|---|
| LinkedIn | Baseloop's own LinkedIn sequence: a Send to sequence column (action `linkedin_outreach`) enrols each row in a sequence that goes out from the team's connected LinkedIn accounts | That tool's own action, found with the `outreach.enroll` capability (HeyReach for example), with the same gates |
| Email | The team's connected email sequencer, found with the `outreach.enroll` capability (lemlist, Instantly or Smartlead for example). Baseloop does not send email | The tool they name |
| Phone | The dialler, loaded from a view or a calls campaign. Baseloop does not call | The tool they name |

Some outreach tools have an action that only creates a lead or a contact and enrols it in nothing (`outreach.lead.upsert`, `outreach.contact.create`): with those the handoff is the contact plus a view the team enrols from, and the plan says so.

LinkedIn inside Baseloop always comes first. Plan another LinkedIn tool only when the user says they run LinkedIn outreach there and want to keep it. When no LinkedIn sender is switched on yet, that is a setup step to name, never a reason to route LinkedIn somewhere else.

Never say that Baseloop does not send outreach. It sends LinkedIn outreach. It does not send email, make calls or book meetings: those run in the team's other tools.

## Before planning a send

1. `get_connected_platforms`: which email sequencer and CRM are connected.
2. `list_outreach_senders`: which LinkedIn accounts are switched on for outreach, their limits and how many the plan allows. When none is switched on, say so: only the account's owner or an admin switches one on, in the app under Outreach > Senders.
3. `list_outreach_sequences`: the sequences that already exist. A sequence belongs to the organization, not to a table, and several tables can feed one.
4. `get_action_schema` on `linkedin_outreach` before proposing or configuring the column, including plan-only requests. Read its guide in full: it covers steps, splits, variables, handoffs and what a rerun does.

LinkedIn outreach is unavailable to an organization only when `get_action_schema` on `linkedin_outreach` answers with an error or with `canAccess: false` (then `minimumPlan` names the plan it needs), or when the outreach tools themselves do not exist. An action missing from a shortened `list_actions` response (`_truncated: true` with a `preview`) proves nothing. When it really is unavailable, say so and offer the team's own tool.

## Building the LinkedIn leg

- **Each row needs a LinkedIn profile URL** (linkedin.com/in/...). A row with a Sales Navigator lead URL or a company URL only is skipped, so resolve the profile URL first.
- **The sequence holds the steps and the texts.** Read existing ones with `get_outreach_sequence`, or create one with `create_outreach_sequence` and shape it with `update_outreach_sequence`: connection request, message, profile view and the other step types the guide lists, with waits and optional splits. Texts use variables such as `{{opener}}`, never table columns. The connection request goes without a note by default; write a note only when the user asks for one. How to write the texts: `messages.md`, which the outbound skill and the build skill hold, read when the texts are drafted.
- **Per-person text is a column first.** Write the opener or the line in its own column (a `custom_ai_agent` column for example), then map that column to the sequence's variable in the Send to sequence column. The person reads the draft cells before anything goes out. Map every variable the texts or the split conditions use, or no row starts.
- **Show the Preview** (`preview_outreach_sequence`): each step's text rendered for sample rows, its length against the note limit, and whether each row would start.
- **One person, one active sequence.** A row whose person is already in a sequence is skipped with the reason, and a person on the do-not-contact list is skipped at launch.
- **A sequence with rows in it keeps its structure.** Texts, waits and a skip can still change and a step can be inserted, but a step cannot be removed, moved, reordered or changed in type, and a split cannot be added or changed. To stop a step, skip it; for another structure, duplicate the sequence and change the copy.

## Starting a send is a person's decision

- A new sequence is off and sends nothing. Rows wait at its start until a person switches it on in the app (Outreach > Sequences). No tool switches a sequence on.
- Create and configure the Send to sequence column, and show the Preview. Never run that column, never switch on its auto-run, never give it a schedule: once the sequence is on, running the column sends real connection requests and messages from a person's LinkedIn account.
- The same holds for another tool's add-to-campaign action: adding a person to a live campaign is the last free step before a message goes out, so it carries every gate a send would, and the full run waits for the user's approval of real sample rows.
- Stopping is the agent's to do when asked: `pause_outreach` pauses a sequence, one table's feed or a sender. `add_outreach_do_not_contact` puts a person on the do-not-contact list. Only a member resumes or takes someone off the list.

## After the send

- The table cell only says Added, Skipped or Updated. A lead's progress (invited, connected, replied) is on the Outreach page and in `explain_outreach_row`, never in the cell: do not build formulas on it.
- To hand leads on, use the sequence's own handoffs, which send a lead to a table when it accepts or when it replies, or a Send to table step. People who did not accept reach an email pass through a Withdraw request step followed by a Send to table step on the not-accepted path.
- A fix to a row reaches a lead already in the sequence only through a rerun with `updateExisting` on or `refresh_outreach_leads`, and only after the person said the change should reach leads already in the sequence.
