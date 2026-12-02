# GTM Use Cases

Read this in Phase 2 of the plan skill when the goal fits none of the 4 standard use cases or more than 1, or states a goal with no named job, and whenever the user asks what Baseloop can do or where to start. It names the four use cases Baseloop is built around and the standard recipe for each, routes a goal to exactly one standard recipe in its use-case skill, and says how to plan the goals that have no standard recipe. The recipe owns its questions, its depths, its tables and its gates. The plan rules, the build rules, the delivery rules and the CRM know-how (`rules-plan.md`, `rules-build.md`, `rules-delivery.md`, `area-crm.md`) own everything every recipe does the same way, and apply to every build this file routes.

## Contents

- A goal with no named job: the 3 jobs to offer
- The four use cases: Person and company enrichment, Outbound, Inbound enrichment, Score and route, the 7 goals with no standard recipe, the 2 with no written recipe
- Before you route: a read-only audit
- The three entry paths: from the CRM data, from the sales motion, from 1 rep's account or deal
- Carry the context into the recipe
- When the user asks what Baseloop can do, and the quick start examples
- Recurring work and schedules

## A goal with no named job

The user states a goal and names no job. Offer the 3 jobs of its row in these words, the first recommended, the way "Offer three, name the rest" below says. With another plain question open (the organization, who usually buys, "Which CRM is this for?" when several accounts are connected), ask all in 1 plain message, numbered, the choices as numbered options.

| The user says | The 3 jobs | Use case and recipe (its skill: "The four use cases") |
|---|---|---|
| "more meetings", "more pipeline", or only "what can you set up?" or "where do I start?" | A cold campaign to new companies / A campaign to people who engaged with your posts / Working the leads already in your CRM that nobody touched | Outbound, "from a description" / Outbound, "from a post or signal" / Person and company enrichment, "CRM leads never touched" |
| "more replies" | A campaign to people who engaged with your posts / Scoring your list so the best fit is reached first / Verified work emails for the list you send to | Outbound, "from a post or signal" / Score and route, "a list in a table" / Person and company enrichment, "a CSV of contacts" |

## The four use cases

Baseloop is one tool for lead lists, enrichment and LinkedIn outreach. Its work falls into four use cases. Each has one standard recipe, the one to start from when the request names the use case and nothing more specific. Each standard recipe also has a skill of its own, named after it (`baseloop-gtm-outbound-outreach`, `baseloop-gtm-person-and-company-enrichment`, `baseloop-gtm-inbound-enrichment`, `baseloop-gtm-score-and-route`), which states what the recipe needs, reads, writes and never does, and names its files. A recipe is never read through this file. The goals listed under "Goals with no standard recipe" have no recipe in this plugin.

### Person and company enrichment

Complete what the team already has: people, companies, a CRM.

| Recipe | The job | Its skill | Recipes |
|---|---|---|---|
| **Person and company enrichment** (standard) | A person or a company, from any source, completed from A to Z: who they are, where they work, a verified work email, a mobile, the company record. Finding more people at a company only when the user asks. Three chains: a list of people comes in, a list of companies comes in, or the contacts come from the CRM | `baseloop-gtm-person-and-company-enrichment` | a CSV of contacts; mobile numbers; LinkedIn URLs; a Sales Navigator search; people at a company list; a web page; CRM leads never touched; leads that engaged; leads sales worked; people saved from the browser |

### Outbound

The team decides who to engage and goes first.

| Recipe | The job | Its skill | Recipes |
|---|---|---|---|
| **Outbound** (standard) | One campaign's slice of accounts and the people to contact there, logged in the CRM, then reached: on LinkedIn through a LinkedIn sequence in Baseloop, on email through the connected email sequencer, with every gate a send carries | `baseloop-gtm-outbound-outreach` | cold, "from a description"; cold, a company list, which starts in the block "the list" with no recipe of its own; warm, "from a post or signal"; cold, "from a list of people" |

### Inbound enrichment

The lead chose the team.

| Recipe | The job | Its skill | Recipes |
|---|---|---|---|
| **Inbound enrichment** (standard) | Each arriving lead identified from its email, qualified with a reason, written with an owner and a task | `baseloop-gtm-inbound-enrichment` | A new or changed CRM record; A webhook from a form, a product or a system; A referral from a partner |

### Score and route

Decide who works which lead, and keep that running.

| Recipe | The job | Its skill | Recipes |
|---|---|---|---|
| **Score and route** (standard) | Leads or accounts that already exist, scored against the ICP with points a person can read, tiered, and sent to the right rep, owner or sequence, once | `baseloop-gtm-score-and-route` | a list in a table; CRM records; on arrival |

### Goals with no standard recipe

These 7 goals sit inside the use cases above and have no standard recipe. When the goal is one of them, tell the user so in 1 line. Then plan it with the plan skill's normal phases from the plan rules, the build rules and the delivery rules, and from the patterns files and the know-how files (`area-*.md`) its entry names. Where 1 of the 4 standard recipes covers a part of the goal, the entry names that recipe or chain and its skill: that skill's SKILL.md says what is read, the core first, then the file of that recipe or chain.

Person and company enrichment:

- **CRM enrichment.** "Many of our companies have no industry or size": fill the fields the CRM leaves empty, on the whole object or a CRM view, on a schedule, writing only where the CRM's own value is empty. One rep's list, once, is Person and company enrichment; the whole CRM, again next month, is this. Plan from `patterns-enrichment.md` and `patterns-crm.md`, with `area-enrichment.md`, `area-crm.md` and `area-tables.md`. Chains A and C of Person and company enrichment (skill `baseloop-gtm-person-and-company-enrichment`) complete a person and refresh a CRM contact.
- **CRM cleanup.** "Reps don't trust the CRM", "we have duplicates": check filled fields for being stale, duplicated, dead or unusable and flag it on the record, never merging or deleting. Filling an empty field is CRM enrichment; checking a filled one is this. Plan from `patterns-crm.md`, with `area-crm.md` and `area-enrichment.md`. Chain C of Person and company enrichment (skill `baseloop-gtm-person-and-company-enrichment`) holds the position check for one list.
- **TAM sourcing.** "Get every company in our market into the CRM": every company in the market once, qualified, tiered, in the CRM with a reason. One campaign's slice plus its people is Outbound; the whole market is this, whatever word the user uses. Plan from `patterns-qualification.md` and `patterns-sources.md`, with `area-sources.md` and `area-crm.md`. Score and route (skill `baseloop-gtm-score-and-route`) holds the score and the tier. The Outbound recipe "from a description" (skill `baseloop-gtm-outbound-outreach`) holds the company search (Find leads, or a Sales Navigator search), the research and the judge for one slice.
- **CRM audit.** "Audit my CRM", "how many contacts are missing emails?": count and rank the gaps in a connected CRM, write nothing to it, and name for each finding the goal that fixes it. Plan it with "1. Data foundations" below, `patterns-crm.md` and `area-crm.md`.

Outbound:

- **ABM.** "Get me the buying committee at these companies": a named account list and several roles at each, existing contacts first, in the CRM and associated to the account. Count the roles per account: 1 or 2 personas at a list of accounts is Outbound when outreach is asked, and the Person and company enrichment recipe "people at a company list" when no outreach is asked; several roles at each named account is ABM. Plan from `patterns-sources.md` and `patterns-crm.md`, with `area-sources.md` and `area-crm.md`. That recipe and chains A and B of Person and company enrichment (skill `baseloop-gtm-person-and-company-enrichment`) find and complete the people at each account.
- **Signals.** "Tell me when a target company hires an SDR": a source watched for change, each event delivered once where the team works. A watch for the whole team is this; a watch on 1 rep's own accounts is Rep assist; a signal that starts a campaign is the Outbound recipe "from a post or signal". Plan from the signal rules in the build rules and `patterns-ai-research.md`, with `area-ai-research.md` and `area-tables.md`. The Outbound recipe "from a post or signal" (skill `baseloop-gtm-outbound-outreach`) holds the post engagement source and takes a signal into a campaign.
- **CRM reactivation.** "Which lost deals are worth a second try?": lost, won and quiet deals triaged from the deal's own notes, logged on the deal with a task on the owner. It starts from the deal record; a cohort of contacts with no deal is 1 of the 3 Person and company enrichment recipes for CRM leads ("CRM leads never touched", "leads that engaged", "leads sales worked"). Plan from `patterns-crm.md` and `patterns-ai-research.md`, with `area-crm.md` and `area-ai-research.md`.

### No written recipe

Account research (custom questions about an account or a person, as fields on the record) and Rep assist (signal alerts, meeting prep, follow-up after a call, reply classification for one rep) have no written recipe: plan them from first principles with the plan skill's normal phases and the plan rules, the build rules and the delivery rules.

## Before you route

**A read-only audit is its own goal.** A request to inspect, count or score a connected CRM without building a fix is the CRM audit, which has no standard recipe. The Data foundations path below plans it, and routes the finding the user picks to the goal that fixes it.

## The three entry paths

A request that already names the job goes straight to its recipe, or to its entry under "Goals with no standard recipe". A broad one starts at the entry path that matches it: the path establishes the scope, then picks the destination.

| Entry path | Where the user starts | What it resolves |
|---|---|---|
| Data foundations | Improve our CRM data | What data exists, what is missing or wrong, which records need work |
| Pipeline generation | Build a workflow for our sales motion | Which working motion needs companies, contacts or signals, and what data would help |
| Rep assistance | Help me with an account or deal | What one rep needs for a particular account, person, meeting or conversation |

Rep assistance is the entry for one rep's own list or account (Person and company enrichment, Account research, Rep assist); not every request through it lands on Rep assist.

The entry paths are doors, not barriers, and they cut across the four use cases. A CRM audit can end in ABM when missing committee roles are the real problem. A campaign whose market is not yet built starts with its own slice, built with the Outbound recipe "from a description". A rep's one-record problem becomes a whole-CRM job only if the user expands the scope.

### 1. Data foundations

Direct entries include auditing a CRM, checking a supplied company or contact list, and checking target-market coverage.

**Establish the scope.** Identify the CRM or list, the object and the segment, and how the team uses those records. Ask which information matters to that work: an email gap and a mobile gap have different priority for a calling team.

**Inspect before proposing a build.** Read what is readable without building: tables already in Baseloop (`get_table_schema`, `list_rows` with filters, `list_row_ids` for a count) and the CRM's properties and enum options (`resolve_action_options`). Counting gaps, quality flags and associations inside the CRM needs its records in a table: that is the CRM audit, a sized import the build skill runs, never a full-object import taken just to look (a deep sweep of the whole object, when the user asks for it, is the one exception). Report the slice, the affected count, whether the number is exact, sampled or a lower bound, and what could not be assessed. A populated field is not necessarily a usable one. Missing data is possible enrichment work, never a promise that the information will be found. Fresh employment checks, deliverability checks and external research are deeper investigations: offer that work and its scope before running them. The inspection enriches no records and changes no CRM values.

| Finding or request | Where it goes |
|---|---|
| Missing company information, contact details, mobiles, or buying role, department or persona, across the CRM; a CRM view to fill on a schedule | CRM enrichment (no standard recipe) |
| A list of people or companies to complete, from a file, a search or a few names | Person and company enrichment (skill `baseloop-gtm-person-and-company-enrichment`) |
| Work a cohort of CRM contacts now: never touched, engaged but no deal, worked but no deal | Person and company enrichment (skill `baseloop-gtm-person-and-company-enrichment`) |
| Stale employment, wrong associations, duplicates, dead contact details, inconsistent values | CRM cleanup (no standard recipe) |
| Define the market, qualify existing companies, find missing target accounts | TAM sourcing (no standard recipe) |
| Target accounts with no buyers or influencers on them | ABM (no standard recipe) |

A CRM scan cannot establish which companies are missing from the market: that needs a target-market definition and an external comparison. Existing accounts that fail the definition are a TAM qualification question, not automatically records to delete.

**Return** a short prioritized list of findings, each with its evidence, the affected segment, the recommended recipe or goal and the smallest useful next depth. Carry the same filter into the follow-up import. If the user picks one finding, carry that segment forward and leave the rest in the report.

### 2. Pipeline generation

Direct entries include building an outbound list, enriching inbound leads, finding buyers at named accounts, tracking company signals, and reviewing deals that went quiet.

**Establish the motion.** Ask which activity the data supports: a campaign, inbound arrivals, a named account list, signal monitoring or existing deals. Identify what already exists, who acts on the output, the destination, and whether the work is one-off, recurring or bounded by a campaign window.

**Assess the starting point.** Inspect the supplied list or source and the identifiers it carries. For a campaign, establish the audience and the window. For inbound, establish what triggers an arrival and where the lead goes. For signals, establish which events or states matter to what the company sells. For reactivation, start from the deal record and its history. The recipe owns the detailed investigation; this path only selects it.

| Request | Where it goes |
|---|---|
| Supply accounts and contacts for an outbound campaign | Outbound (skill `baseloop-gtm-outbound-outreach`) |
| Identify, enrich and route incoming leads | Inbound enrichment (skill `baseloop-gtm-inbound-enrichment`) |
| Complete the buying committee at named target accounts, or prepare the audience for an account campaign | ABM (no standard recipe) |
| Find relevant company changes and deliver them with context | Signals (no standard recipe) |
| Revisit lost, won or quiet open deals, starting from the deal record | CRM reactivation (no standard recipe) |
| Score leads or accounts against the ICP, tier them, and send each to the right rep, owner or sequence | Score and route (skill `baseloop-gtm-score-and-route`) |
| Work a cohort of CRM contacts now: never touched, engaged but no deal, worked but no deal | Person and company enrichment (skill `baseloop-gtm-person-and-company-enrichment`) |
| The market for one campaign is not built yet | Outbound (skill `baseloop-gtm-outbound-outreach`): its recipe "from a description" builds that campaign's slice; the whole market, once, for every campaign, is TAM sourcing (no standard recipe) |

**Return** the workflow to start with, its source and its output, the selected recipe and depth, and any prerequisite that has to be resolved first. Baseloop builds the list, enriches it and can run the LinkedIn outreach itself, once a person has switched the sequence on; email and calls run in the team's other tools (`outreach.md`). A request for more pipeline is not a basis for promising a pipeline result.

### 3. Rep assistance

Direct entries include finding one person's contact details, researching an account, preparing for a meeting, processing a call, and handling a reply.

**Establish the immediate job.** Identify the person, account, deal or conversation, preferably from a supplied record or source link. Ask what the rep needs next and when. Carry forward the company context you already have. A rep preparing for one meeting does not answer questions about the whole CRM or the team's entire market.

**Read the relevant context.** Use the supplied identifiers and the source material the chosen recipe needs: a meeting request can need account history, a call needs the call evidence, a reply needs what the person actually said. A missing transcript or an ambiguous account stays an explicit gap on the row, never a guessed summary.

| Request | Where it goes |
|---|---|
| Find or refresh contact details for one person or a rep's list | Person and company enrichment (skill `baseloop-gtm-person-and-company-enrichment`) |
| Find the right people at a list of companies, with no outreach asked | Person and company enrichment (skill `baseloop-gtm-person-and-company-enrichment`) |
| Put custom company or person research onto records | Account research: no recipe, plan from first principles |
| Prepare for an upcoming meeting | Rep assist: no recipe, plan from first principles |
| Alert a rep to changes at their own accounts | Rep assist: no recipe, plan from first principles |
| Analyse a meeting or a call and log the result | Rep assist: no recipe, plan from first principles |
| Classify a reply and prepare the handoff | Rep assist: no recipe, plan from first principles |
| Systematically review a cohort of existing deals | CRM reactivation (no standard recipe) |

**Return** the immediate output the rep needs and the recipe and depth that produce it. Offer CRM logging, further research or a draft where the recipe supports them. The rep sends any drafted message and owns the sales decision.

## Carry the context into the recipe

The recipe receives the user's actual job, not the category name. Carry:

- What the company sells, who buys, and the targeting or exclusions that apply.
- The source, the CRM connection, record ids, the list or view, and the exact segment filter.
- Findings already established, their scope, and the checks still open.
- The selected recipe and depth, and why they fit.
- The destination, the owner and the conventions the user supplied.
- The agreed volume, recurrence or campaign window, and any spending or write permission already granted.

Ask only what the recipe still needs.

## When the user asks what Baseloop can do

Say first what Baseloop is, in the words of the start skill's "What Baseloop Is": never say Baseloop sends email, and never say it sends no outreach. Then answer with the jobs, not the tool list, unless the user asks which actions exist. A user who hears import, enrich, score and sync still cannot see the work Baseloop is built for. Lead with the four use cases and their standard recipes, name the goals with no standard recipe, and offer three jobs from the four standard recipes. If the user asked about one area only, cover that area and skip the rest.

**Offer three, name the rest.** Pick at most three offers for this user: what their message pointed at, what their tables already hold (`list_tables`), what their connected integrations allow (`get_connected_platforms`). For a goal with no named job, the three are its row in "A goal with no named job" above. Put them in one single-select question (the Interaction Method), each option self-contained: the job, the records and the outcome. Name the remaining jobs in one prose line so nothing is hidden. Never offer a route through an integration that is not connected without saying it needs setup first. Account research and Rep assist are never among the three and never promised as a guided recipe: when a user describes one, say it has no written recipe and plan it from first principles. A goal with no standard recipe is never among the three either: name it in the prose line as having no standard recipe, and when the user picks it anyway, say so in 1 line and plan it as its entry says.

A question about price, credits, plans or limits is answered from the product, never from this file: `get_action_schema` for an action's price and plan, `get_credit_balance` for the balance and the plan (platform-discovery.md, "Facts the Product Answers").

When the user picks one, or describes a job of their own, route it with this file.

### Quick start examples

| The user says | Do |
|---|---|
| "Import my HubSpot companies and enrich them" | Plan it: CRM enrichment, no standard recipe, as its entry under "Goals with no standard recipe" says |
| "Find decision makers at my target companies" | Plan it: ABM (no standard recipe) when the companies are a named target-account list and the goal is a person per role; the Person and company enrichment recipe "people at a company list" (skill `baseloop-gtm-person-and-company-enrichment`) for 1 or 2 roles at a company list with no outreach asked; Outbound when outreach is asked |
| "Check my workflow for issues before I scale up" | `baseloop-gtm-review`, read-only, on the named workspace |
| "Audit my CRM" | Plan it: the CRM audit, no standard recipe, with the Data foundations path above |
| "My enrichment field is failing" | `baseloop-gtm-diagnose` on that field |
| "What actions are available?" | `list_actions` for the live list, then `get_action_schema` for any action worth configuring |
| "What integrations do I have?" | `get_connected_platforms` |

## Recurring work and schedules

**Scheduling is native first.** A source import on a schedule refreshes its table on its own, a scheduled CRM view or criteria import keeps a segment current, and a webhook covers anything an outside system can push. Name one of those before anything else, and reach for an outside scheduler only when the user asks for one or the native options cannot do the job.
