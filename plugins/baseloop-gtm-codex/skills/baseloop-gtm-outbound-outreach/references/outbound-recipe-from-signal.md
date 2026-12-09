<!-- SYNC SOURCE: docs/reference-sources/outbound-recipe-from-signal.md. Run `bun run references:sync` to refresh. Do not edit directly. -->

Recipe: from a post or signal
Use case: Outbound
When to use: the people did something (a post, an event, a signal): they engaged with a post, an ad or a page, or they hired, raised or opened an office.
Continues in: the block "the list", then the blocks the answers name.

This recipe starts from people or companies that already sit in a table with the event and its date. The one source this recipe builds itself is engagement with the team's own posts, because the rows below read it:

- **The engagement table.** `li_import_profile_engagement` (read `isBeta` from `get_action_schema`) as the table's source: one `/in/` or `/company/` profile URL per table, daily, weekly or monthly, capped by `maxEngagements`, paid per engagement row (read `creditCost`). It skips the events it has already imported by their own id (the source cell's `fullValue` holds it as `engagementId`), so the table is an event log, and the key is person plus post plus event type, because a like and a comment on one post are two events for one pair.
- **Relevance is a table.** A short table of the posts the campaign cares about decides the feed by a free lookup. A comment gets the paid read; a like never does.
- **1 page, not 1 post.** The import takes a profile or a page (`profileUrl`: a person or a company), how far back to look (`daysSincePosted`: read its maximum in the schema), the type of engagement (`engagementType`: read its options live, never from memory) and the cap (`maxEngagements`: likes plus comments), never 1 post: every engagement of the chosen type on that page's posts in the window is imported and billed, and the Relevant post row keeps the post the request names. The plan's line: "I import the likes on your page's recent posts, up to {n}, the first 25 as a test. Only people who liked your post go on." ({n}: the cap.) A request that names a post with no link: item 1 of "I need from you" is "The link to the post and to the page that posted it."
- **A row carries no company.** It holds the person's name, profile link and headline, and the post. The customer check of the block "the list" (Account state) reads the company, so the Current company row below runs before it: a paid step, in the plan as "I find each person's current company."
- **1 post or a feed.** A request for 1 post that is already out is a one-time list: no end date, and the End date topic is not asked. A request for everyone who engages from now on is a feed, with the End date topic. The import's schema names no schedule: read its run mode live before the plan says how often it runs.

Any other source (a hire, a funding round, a job posting, a page visit, a CRM flag, a tool posting a webhook) needs a signal monitor.

What changes against the block "the list", and why: the row carries the event, and the event writes the first line. Read every like and comment that person made on that post, pick the latest, and return one type word and a sentence that never quotes the comment. Where the signal is the offer, as it is for a staffing seller reading a job posting, the event is the whole reason to write: qualify on it, write the personal line from it, and never research past it. When the signal is a company, the people step of the block "the list" runs first with the event as context. The repeat key is the event, not a date window: the person plus the post, the company plus the event. Where the feed already carries someone else's verdict, read it or replace it and say which: two judges on one row, disagreeing, with only one of them gating anything, is a decision nobody made.

| Field | Action | Gate | Cost | Purpose |
|---|---|---|---|---|
| The signal | from the engagement table, or the table that already holds the event | | free | who, what, when, the post, the ad or the posting |
| History | `lookup_multiple_records` on the engagement table by the key | | free | every event for the pair |
| Relevant post | `lookup_single_record` on the posts table by the post URL | | free | a post the campaign does not care about stops here |
| Blocked | `lookup_single_record` on the blocklist table by the profile URL | | free | own staff, investors and customers never reach the first paid step |
| Current company | `waterfall_contact_enrichment` ("Find person profile") on the profile link | Relevant post found AND not Blocked | paid per person found, nothing on no result | fills the job title, the company and the profile details of a person already on the row, and finds no email; Account state of the block "the list" reads that company |
| Engagement summary | `custom_ai_agent`, web search off, on the history | History found AND Relevant post found AND not Blocked AND a comment in History | paid per row, free on the org's own key | one type word and one sentence, never the comment verbatim; planned with the Intro line, after the messages round chose a personal line |
| The rest | the block "the list", then the blocks the answers name | | | |
| Intro line | `custom_ai_agent` from fixed patterns keyed on the event type | Enrolled AND summary found | paid per row, free on the org's own key | the block "personal lines" here is often one field |

Where the signal lands on the account and the campaign runs on people, the join back is a lookup on the account key and a column, because the version people build instead is a person copying the signal across by hand.

A CRM note per person (only with a CRM log) needs a key that stops a second one, and every destination takes the same send gates. The merged email carries a validity test, because a provider's error sentence can land in the email column and reach the CRM as the email. The lookup back to a job posting keys on the posting, never on the company page, or a company with several open roles gets one of them at random attached to every person.
