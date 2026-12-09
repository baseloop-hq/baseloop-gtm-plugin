<!-- SYNC SOURCE: docs/reference-sources/prospecting-chain-crm.md. Run `bun run references:sync` to refresh. Do not edit directly. -->

# The CRM chain: contacts come from the CRM

Chain C of Person and company enrichment: contacts imported from the CRM, checked against their account before anything is spent, refreshed, judged on their real history and written back. The Person and company enrichment skill uses it after the answers, when the contacts come from the CRM. Its email step, the mobile and the extra facts are chain A's: the people chain, the file `chain-people.md` of this skill. How each step bills is in the core, under "The three chains". Depth 2 writes back to the CRM the contacts came from: it is planned when the request asks to work, follow up or revive them, and runs after sample approval. A request that only asks which contacts they are gets the table.

## Chain C. Contacts come from the CRM

The recipes "CRM leads never touched", "leads that engaged" and "leads sales worked". One table, one path. Read the portal's own values back to the user before designing the account test (`resolve_action_options` on the lifecycle stage and owner properties), because lifecycle stages are custom per portal and both owners and custom stages arrive as numeric ids.

**Depth 1, decide whether to spend, then refresh.** The account read and the status word come before every paid step. Placed at the far right of the table instead, where they gate nothing, the build pays on every row.

| Field | Action | Gate | Cost | Purpose |
|---|---|---|---|---|
| The CRM import | `hubspot_contacts_criteria_import`, or the Salesforce or Dynamics 365 criteria import `list_actions` names, contact fields only, with a record limit | | free | name, email, title, LinkedIn URL, record id, associated company id, and the engagement and last-contact fields this recipe reads. HubSpot criteria imports stop at 10,000 records, and more matches with no record limit fail the import |
| Account record | `hubspot_lookup_object` on the associated company id | id not empty | free | account data lives on the account, never on the contact's copy of it |
| The account columns | data extraction fields on that lookup | | free | name, domain, stage, open deals, last contacted (`notes_last_contacted`), owner |
| Account status | formula | | free | Not checked, Leave alone, Cold. The team's own test, with the portal's raw stage ids in it, against a date passed per row and never a today computed once |
| Person LinkedIn URL | formula | | free | the CRM's public `/in/` URL; a company page counts as empty, and so does a Sales Navigator URL, which the profile action reads as no URL |
| LinkedIn profile refresh | `waterfall_contact_enrichment` (Find person profile), `refreshProfile` on, every input the row has mapped: `linkedinUrl`, `email`, the name parts, `companyName` | Account status = Cold AND (Person LinkedIn URL not empty OR email not empty OR first AND last AND company) | paid on a find, plus each profile read | step 1, and the first paid step, behind the account gate: it bills nothing where it finds nobody. `refreshProfile` reads the live LinkedIn profile, which is what makes the position current. Fallback after two identical failures on valid rows: `custom_ai_agent` with web search for the current position |
| Public profile URL | `custom_ai_agent`, web search on, from name, company and the Sales Navigator URL | Account status = Cold AND (LinkedIn profile refresh is not found OR has an error) | paid per row | the fallback, only on a miss: the person's public `/in/` profile URL, empty when nothing is found. A missed cell is a success with an empty value, and a skipped cell is empty too, so the gate reads `isNotFound` OR `hasError`, never an empty cell |
| Refresh from the found URL | a second `waterfall_contact_enrichment` field, `refreshProfile` on, only `linkedinUrl` mapped, on the resolver's URL | a helper formula: the resolver's URL is a public `/in/` URL | paid on a find, plus the profile read | the profile step again, only on rows where the agent found a URL. A second field, never a re-run of the first: the first holds paid results and its gate was answered when it ran |
| Merged profile URL | formula | | free | the CRM's public URL, else the URL a refresh returned, else the resolver's |
| Position check | formula | | free | reads the refresh that found the person, the first, else the second. It compares against the account record's name, never the contact's own company field, which is blank on most CRM rows and a blank compares as a match. When the two disagree, both values go on the row and the row says so |
| Work email check, then the email | formula, then `waterfall_email_enrichment` from chain A | Cold AND still there AND the address on record is dead or missing | free on the org's own key, else paid per deliverable address | |
| Notes history, Email history | `hubspot_get_engagements`, one `engagementType` per column | Account status = Cold | free | the artefact, not the counter |
| Last touch | formula | | free | count, type, date, months ago and owner, in one line |
| The judge | `custom_ai_agent`, web search off | Position = Still there AND Cold | paid per row | three outputs: the verdict, what happened in the person's own wording with a date, and the single deciding piece of evidence. It reads the real bodies |
| Next step | formula | | free | account first, then position, then the verdict |
| Result | formula | | free | Done, No email, Left company, Account in play, Do not contact, Pending |

A hard no gets its own word, Do not contact, and its own route: the record is marked and no task is created. Collapsing it into the same word and the same task as a lead with no history is a compliance problem, not a data-quality one.

**Depth 2, write back.** Title to write and Profile URL to write, each empty unless the value actually changed. One update by record id with `ignoreBlanks` on. One task (`hubspot_create_engagement`, `engagementType` `tasks`) with a computed owner (`hubspot_owner_id`) and a computed due date (`hs_timestamp`), the specifics in the task body where the rep reads them, gated on an Already logged helper that reads the record's existing engagements so a re-run writes nothing twice. A note never prints an empty value: branch on whether the value exists, because a wrong sentence on a live record cannot be edited from the table.

**Depth 3, the mover leg.** Leavers stop at the flag in depth 1, with the new employer and the new title on the row. Finding the new employer's record, creating it, associating it and handling an address another record already holds is six steps and three write variants where the still-there row has one. Ask before the plan, and plan it in a child table on yes. Built inline instead, it piles update variants and engagement creates into one table until it creates more engagements than it has rows.

Depths for the mobile and the extra facts are chain A's, gated on Cold and still there.

Why chain C works: a row that stops at the account check pays nothing, which is the whole value of putting it first. CRM contacts change employer often, which is why the refresh runs before the email. Reading the real history, not the counters, is what flips a row from a cold re-introduction to a genuine re-open, and that flip is the recipe's reason to exist. Even a cutoff of a few months can match much of a portal, so the cutoff is the budget and it is agreed before the import runs.
