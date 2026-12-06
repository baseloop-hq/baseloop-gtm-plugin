<!-- SYNC SOURCE: docs/reference-sources/outbound-block-offers.md. Run `bun run references:sync` to refresh. Do not edit directly. -->

# Outbound block: offers

What Outbound can offer on the tools that are connected, and what each offer needs. Read when the user asks for 1 of these offers, or when a block was built and the next offers are named.

| Offer | What it needs |
|---|---|
| Stop the person when they reply, convert or take a call | on Baseloop's LinkedIn sequence a reply ends the row by itself; pausing and blocking: `outreach.md`, which the plan skill and the build skill hold. An outside sequencer has no native pause action: there the stop is the status on the enrolment record moved forward from the events table, and the sequencer's own rule or a person reads it; say so in the plan |
| Log the reply and the status on the enrolment record (the people table row without a CRM log) | the sequencer's webhook into the events table (Pattern 11, as in the core, "Where Outbound stops") |
| Route the campaign by the recipient's mailbox provider | one free DNS call per domain |
| A human approval before the warm rows go | the Approved row of the block "the sequence" and its clause on the add, where the Known answer did not plan them |
| Re-tier the account when a signal lands | a signal monitor on the accounts table (the recipe "from a post or signal") |
| A coverage count per account and per campaign | the finder's own output, free |
| A memory of everyone ever worked, with a re-approach window | one table keyed on the profile URL |
| The gap list back from the LinkedIn leg | on Baseloop's sequence, the not-accepted table of the block "the sequence"; with an outside tool, a named table its campaign writes the unreachable people into. An email pass on the people with no address can make them reachable |
| Gate the email lookup on the LinkedIn accept | the sequence's handoff on accepted into a table where the email step runs (Baseloop's sequence), or the sequencer's connected event (an outside tool): on a LinkedIn-first campaign only the people who accepted are paid for |
| Any sequencer without a native action | a view in the tool's import shape that the team loads; a keyed HTTP endpoint uses an HTTP API account selected on the field, never a raw key in its config |
