<!-- SYNC SOURCE: docs/reference-sources/outbound-block-sequence.md. Run `bun run references:sync` to refresh. Do not edit directly. -->

# Outbound block: the sequence

The handoff to the outreach: the gates in front of every add, the LinkedIn sequence in Baseloop and the add to the email sequencer. Read when the channel includes LinkedIn or email. It builds on the block "the list".

## Contents

- The add is the send, and the key the reply needs
- Hand it to the sequence: the table of steps
- The LinkedIn sequence in Baseloop, and who was added or failed
- LinkedIn first, then email
- Events back from the sequencer

**The add is the send.** The shared rule puts every send gate in front of every add, per channel (the outreach know-how, "Do-not-contact, and the gates in front of every add"). An ungated add on a second channel sends every person in the table, and, with a CRM log, an add looser than the CRM write puts people in a live campaign the CRM does not know about. The full run of an add waits for an explicit yes given after the user saw the real texts on sample rows; a "looks good" on the plan is not that yes. Before an add to a live campaign, say they get the first message at once.

**What this build owes the reply is the key.** The CRM ids (without a CRM log, the row's own key) ride along in the sequencer's custom fields, or the reply table cannot match a reply to the row that produced it.

**Hand it to the sequence: the LinkedIn sequence in Baseloop, or the email sequencer.**

Without a CRM log (the CRM log topic) nothing writes to the CRM: the people table holds the key and the add's status, and a failed add shows in a view there.

The Channel word on the row says which add a person gets. 1 channel planned: every row carries it. LinkedIn and email, the default: every row reads Both, gets the 2 adds, and the waits keep the 2 legs off the same day (`messages.md`, "8. Steps and gaps"). Each person gets 1 channel: Email where Merged email is not empty, else LinkedIn. LinkedIn first, then email: every row reads LinkedIn, and the email leg sits on the not-accepted table (below).

| Field | Action | Gate | Cost | Purpose |
|---|---|---|---|---|
| Do not contact | formula on the CRM's own words plus `lookup_single_record` on the events table, one word per channel | | free | the same person can be blocked on email and open on LinkedIn; tested on a row that carries the word before the build is trusted |
| Warm or cold | formula on the CRM lifecycle, or on the connection state where there is no CRM; a contact the CRM people row brought (the block "the list") is always Warm | | free | decides the campaign, the first line, or who approves |
| Approved | a select column the user fills on the warm rows | Warm or cold = Warm | free | the Known topic's plan line, "Anyone who already knows you waits for your yes.": built for its default and for its option "Some do: I approve those first". A warm row with no yes reads Held |
| Mailbox provider | `baseloop_send_http_request` to a public DNS-over-HTTPS resolver for the MX record of the email domain (no key, so no credential in a field), then a data extraction field and a formula | Merged email not empty | free | Google, Microsoft, gateway, other, empty; a security gateway is a technical suppression and needs its own destination, not a view. Read the split before mailbox pools are bought: on some regional lists one mailbox provider is most of the list, so several campaigns can mean one real pool |
| Clean names | `custom_ai_agent`, web search off, typed outputs `first_name` and `company_name`: the names as a person writes them (no legal form such as NV or BV, no trademark sign, tagline or emoji, normal capitals). A formula only when the user asks | Messages planned (LinkedIn or email) AND Result = Listed or Logged AND a planned channel open in Do not contact: only people who passed every check | read `creditCost`. Over 1,000 people on the list, the plan's cost line names it as its own part and adds: "A formula can clean names for free, less well. Tell me if you want that." | a name never goes into a text raw; both adds read these 2 outputs |
| Add to the email campaign | `lemlist_add_to_campaign`, `instantly_add_to_campaign` or `smartlead_add_to_campaign`, all three reading the campaign id per row (`campaignId: "{{campaign_id}}"` with `campaignId__dynamic: true`), so one add field serves every campaign; the duplicate check left strict (Allow Duplicate Leads Across Campaigns off on lemlist and Smartlead, Skip if in Any Campaign on for Instantly); custom fields: `first_name` and `company_name` from Clean names, contact id and company id where they exist (else the row's own key), campaign name, persona, tier, warm or cold. `reply_create_contact` creates a contact in Reply and enrolls it in nothing, so with Reply the handoff is the contact plus a view the team enrols from, and Result reads Handed over, never Enrolled | Channel = Email or Both AND Result = Logged (Listed where no CRM log is planned) AND not Blocked AND Account state = Cold AND not Do not contact (email) AND Campaign open (a feed) AND, for a warm row, Approved (where that column is built) AND Merged email not empty (an address the CRM or the import carried counts as known; a found one only where Deliverability = deliverable) | free | the shared gates on every add in the table, plus the channel word and the channel's own identifier |
| Add to the LinkedIn sequence | Send to sequence (`linkedin_outreach`): `sequenceId`, `profileUrl`, the lead's own columns (first name and company name pointed at the 2 Clean names outputs) and one `fieldMapping` entry per sequence variable. Created and configured, never run by the agent: no auto-run, no schedule. Where the team keeps LinkedIn in its own tool, that tool's add instead (`heyreach_add_to_campaign`, the same custom fields as the email add) | Channel = LinkedIn or Both AND Result = Listed or Logged (never Logged alone: the CRM log does not hold this add back) AND not Blocked AND Account state = Cold AND not Do not contact (LinkedIn) AND Campaign open (a feed) AND, for a warm row, Approved (where that column is built) AND first AND last AND profile URL | free | a person with no address is still reachable on LinkedIn, so this add never reads Deliverability and needs no email; the 2 adds cannot see each other and, by the Channel word, never overlap. The run condition is on the column for the day a person starts it |
| Add failed | formula on the error of an outside tool's add. Never on the Send to sequence cell: its guide forbids a formula on it | | free | "already in the campaign" is a word, not a retry |
| Status | `hubspot_update_object` on the enrolment record: Added, and the lead or contact id where the tool's full value carries one (lemlist returns one) | CRM log planned AND a helper on the output word of an outside tool's add (Added or Updated; Instantly's Skipped is not an enrolment), refreshed on a re-run | free | the forward-only status ladder (the CRM know-how, "Delivery is recorded where the next run reads it, and a verdict is not a delivery record") starts here; a failed add keeps Add failed and its reason, and a gate on the add's own state would leave a repaired add's status unwritten forever. No helper reads the Send to sequence cell: there the enrolment record keeps its first status, and an accept or a reply reaches a table through the sequence's handoffs (`outreach.md`, "After the send") |
| Task on failure | `hubspot_create_engagement`, a task (`engagementType` `tasks`) on the owner | Add failed AND CRM log planned | free | a person clears the block |
| Result | formula | | free | adds Held. With an outside tool's add it also adds Enrolled and Add failed, and that add then gates on a column holding the list's word (Listed, Logged), never on the Result that reads it. Result reads nothing from the Send to sequence cell: a LinkedIn row keeps its list word |

**The LinkedIn sequence in Baseloop.** Read the action's guide (`get_action_schema` on `linkedin_outreach`) first. `outreach.md`, which the plan skill and the build skill hold, gives the order to build in: the senders, the sequence, its texts (by `messages.md`), the column, the Preview shown to the user. What this block adds:

- Build any split before rows go in, because a sequence with rows takes no new split.
- The start is a person's, in the app. A new sequence is off. The plan and the build report say that the user switches it on under Outreach > Sequences and then starts the column. No tool does either.
- Who was added and who failed is read, never computed in a column, and the build report says where: the Send to sequence cell (Added, Skipped with the reason, or failed), `get_outreach_sequence` (`stageCounts`: the leads per stage, skipped and failed among them), `explain_outreach_row` for 1 row, and the sequence's Leads tab on the Outreach page, which the action's guide names.

On a LinkedIn-first campaign the first message (and a connection note, when the user asked for one) is part of this block, never an optional extra: a sequence with no text sends nothing.

**LinkedIn first, then email.** No email step runs on the people table, only for a person who did not accept. The sequence gets a Withdraw request step, then a Send to table step, on its not-accepted path (`outreach.md`, "After the send"), built before rows go in. It feeds a not-accepted table that holds the email leg, in this order:

| Field | Gate | Purpose |
|---|---|---|
| The person: `lookup_single_record` on the people table by the profile URL | | what the step did not carry: the clean names, the CRM ids and email, Result, Blocked, Account state |
| Do not contact, as above | The person found | read again: time has passed since the LinkedIn add |
| Work email, Deliverability, Merged email, as in the block "the list" | The person found AND CRM email empty AND not Do not contact (email) AND not Blocked AND Account state = Cold | paid only here |
| Add to the email campaign, as above | its gates above without the Channel word, Result read from The person | with a CRM log, the found email is its own update on the contact |

Events back from the sequencer: the reply-processing table (the core, "Where Outbound stops"). The first column on a sequencer events table is a type filter, because a sequencer can post team notifications with no lead.

What the sequencer sent back is an input to the next campaign, not only a record: a bounce logged by the reply classifier is what tells the email step the address on the CRM record is dead. Suppression, account state and consent are facts about the person now, so the add re-reads them on its own row rather than trusting a word another table computed. Where the decision, the suppression word and the eligibility word arrive pasted from outside, they are inputs and not guarantees: each one needs a row carrying its negative value and a gate that reads it. Two seats at one account are two emails about the same company: cap the enrolments per account, or let one seat carry the segment claim; at a small account the second seat is already Held (the block "the list"). One letter means one fact: a bucket covering both no address and the check did not run passes the send test on rows where nothing was decided.
