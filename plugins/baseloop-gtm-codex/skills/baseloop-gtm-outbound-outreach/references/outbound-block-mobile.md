<!-- SYNC SOURCE: docs/reference-sources/outbound-block-mobile.md. Run `bun run references:sync` to refresh. Do not edit directly. -->

# Outbound block: mobile numbers

The mobile and the call list: who is worth a call, the paid lookup and the list the team calls from. Read when the channel includes phone. It builds on the block "the list".

**The mobile and the call list.** Phone alone plans no block "the sequence": its Do not contact row (a formula on the CRM's own words plus `lookup_single_record` on the events table, one word per channel) is built here, on the people table, in front of these rows, with a phone word:

| Field | Action | Gate | Cost | Purpose |
|---|---|---|---|---|
| Phone eligible | formula on tier, seniority, persona | | free | the yes or no a person reads before the spend |
| Timezone and callable | `custom_ai_agent` on location, then a formula against the team's calling hours | Phone eligible AND Result = Listed or Logged AND not Do not contact (phone) | paid per row, free on the org's own key | Disqualified stops the spend; the hours are asked when this step is built |
| Mobile | `waterfall_phone_enrichment` | Phone eligible AND Callable AND CRM mobile empty AND first AND last AND company; AND Merged email not empty only when the user picked that limit | paid on success, free on the org's own key | this is where the money goes, so the eligibility gate stands in front of it. First name, last name and company name are the action's required inputs. No email goes in; the LinkedIn URL does where the row has one, and finds more |
| Call list | a view the dialler's own import reads, or the sequencer's calls campaign | Mobile found AND Result = Listed or Logged AND not Blocked AND Account state = Cold AND not Do not contact (phone) AND Campaign open (a feed) | free | a phone number is not a reason to call somebody. No dialler has a native action: it is loaded from a view in the tool's import shape that the team loads |

Where email is planned too, the mobile is still looked up for every person who passes the gate, with or without an email found: for the phone rows, Result = No email counts as Listed. The plan proposes the cheaper way in 1 line, as a choice: "Cheaper: mobile numbers only for people with a work email found, because you pay per number found. Tell me if you want that." Only on that answer does Merged email enter the gate.

A mobile the row or the CRM already holds counts only when it reads as a mobile: a switchboard or toll-free number is read out by content. The action takes the company name, never a domain. With a CRM log, the found mobile goes to the contact's mobile property (`mobilephone` in HubSpot; confirm with `resolve_action_options`), never the phone property, with `hubspot_update_object` and `ignoreBlanks` on.

Point the suppression check at a list that holds every do-not-contact word, not one that fills only on bounce or unsubscribe. Never run a guard before its inputs exist.
