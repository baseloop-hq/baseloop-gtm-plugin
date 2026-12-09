<!-- SYNC SOURCE: docs/reference-sources/outbound-recipe-from-people.md. Run `bun run references:sync` to refresh. Do not edit directly. -->

Recipe: from a list of people
Use case: Outbound
When to use: the user has a list of people, and the accounts do not exist.
Continues in: the first rows of `chain-people.md` depth 1 (up to the job title), then the block "the list" from its Persona row, then the blocks the answers name.

The list is people. The accounts do not exist yet. This inverts the usual order, and it needs two steps the other recipes do not have. First, pick the right current employer out of several: with a disqualification list and a tiered priority order this is a `custom_ai_agent` prompt, not a formula, and everything downstream points at whatever it returns. Second, dedupe the company before creating it, because the accounts table is a by-product here and cannot be trusted as an account list for anything priced per account.

After those two, the people table takes from `chain-people.md` depth 1 the rows before "Already in the CRM (first check)": the input, the profile, its fallback (the repair and the second profile), the merged names, company and domain, the job title. Then the block "the list" from its Persona row: the CRM check, the email, Deliverability and Result are that block's, so the paid email step is planned once, behind the account check, and only where email is planned. Depths 2 to 4 of `chain-people.md` are not used here: the blocks replace them. A list the user asked to contact in full ("email them") keeps everyone who passes Leave out, Blocked and Do not contact, unless the user asked to filter. Persona then only marks the row for the user to read, and 3 places change: Result never reads Not persona, and Work email and Phone eligible drop their persona clause (Clean names reads Result). The identity key is the profile URL, which is also the CRM lookup key and the dedupe key.

The account screen runs before the person is spent on. The company dedupe is the "Several sources only" idiom of the block "the list": the lookup, the send gated on not found, auto-dedupe beside it. A column reading "Probably" on every row is a question nobody asked.
