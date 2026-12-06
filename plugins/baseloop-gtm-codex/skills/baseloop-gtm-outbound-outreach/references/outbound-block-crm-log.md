<!-- SYNC SOURCE: docs/reference-sources/outbound-block-crm-log.md. Run `bun run references:sync` to refresh. Do not edit directly. -->

# Outbound block: CRM logging

The second CRM check, the contact writes and the enrolment record. Read only when the user chose to log in the CRM. It builds on the block "the list".

**Log it in the CRM, only when the user chose it (the CRM log topic).** The second check and the writes:

| Field | Action | Gate | Cost | Purpose |
|---|---|---|---|---|
| CRM contact | `hubspot_lookup_object` on four OR groups: the LinkedIn URL; first, last and company; first, last and domain; the merged email | merged email OR LinkedIn URL | free | never name alone, never email alone, and never without the domain clause |
| Write decision | formula naming why | | free | Write, was blank. No, already correct. No, conflicts with existing. The word is what makes a live CRM safe to write to |
| Update contact | `hubspot_update_object` by id, `ignoreBlanks` on, with the association | CRM contact found AND Merged email not empty AND the decision says write AND the account id is present | free | persona and seniority as properties; the company from the accounts table only |
| Create contact | `hubspot_create_object` with the association, carrying every property the update writes | CRM contact not found AND Merged email not empty AND the account id is present | free | the gate carries the account id because a create whose association id is empty still creates the contact, loose, and only skips the association |
| Enrolment key | formula: contact id plus campaign id | | free | the key that stops a second one |
| Already enrolled | `hubspot_lookup_object` on the enrolment object by the key | | free | a re-run finds the record and stops |
| Enrolment record | `hubspot_create_object` on the enrolment custom object, associated to the contact; then `hubspot_update_object` on the created id with the association to the company | not Already enrolled; the second write gated on the created id | free | campaign name, tool, status, date. The create carries one association, so the company is a second write keyed on the created id. Custom objects need HubSpot Enterprise; where the portal has none, a static list plus a dated note on the contact keyed on the campaign |
| Result | formula | | free | adds Logged, Already enrolled |

Where the companies arrived with no CRM id, a company the CRM does not hold is created from the accounts table (`hubspot_create_object`, gated on no CRM match AND, where a fit was judged, Fit (Passed with no research step) AND not Blocked, carrying every property a later update would write), and a formula written at the create keeps its id, because the lookup re-runs later and erases the answer. That id is the account id the contact's association reads.

Where no email is planned on the people table (LinkedIn alone or first, phone, just the list), Create contact and Update contact read the LinkedIn URL in place of Merged email: the person is logged with their profile and no email.

A build that stops here is finished, not abandoned: with no outreach step, the blocks "the list" and "CRM logging" alone produce CRM contacts with a title, a profile URL and an association. What such a build still owes is the enrolment record, because without it nobody can say later which contacts came from which campaign. The reverse is the defect: an add whose CRM create is gated on something the add does not need, a mobile for instance, leaves the CRM with no record of most of the people being emailed.
