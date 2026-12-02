<!-- SYNC SOURCE: docs/reference-sources/rules-delivery.md. Run `bun run references:sync` to refresh. Do not edit directly. -->

# Delivery rules

The Result word, the table a person reads and the empty answer. The build skill reads this file before it creates the Result and helper columns and before the completion report; the plan skill reads it only for a goal with no standard recipe, before the design.

## Contents

- Keep the table honest
- Format for the destination
- Deliver the specifics next to the verdict
- Nothing found is an answer
- The user reads one word

## Keep the table honest

**Keep the table honest.** Only the columns the input brought plus what the recipe needs, and none for fields the input never had. Plain names a user understands: "Merged Domain", "Work email", "Already in the CRM? (by email or name)". One view, system columns hidden (`update_view_fields` with `visible: false`). No merge column for a field only one source can fill: a merge of one value is a copy. A helper column says what happens to the row, not Yes or No to a question the user never asked: "Company creation: already in the CRM" reads, "First contact at this company? Yes" does not.

A mapping between an internal id and a human name, owners, stages, countries, lives in one place, read from the destination that holds it (`resolve_action_options` returns the CRM's own ids): copies drift, and a placeholder left in one fails every create it feeds. Where the destination has a fixed list, the mapping is complete or the value is not sent, and a name mapping to nothing is an error word that stops the row, never an empty that skips in silence. The same holds for a judgment: a classification several recipes share is one step with one prompt, reused, because a copy per table drifts on model, on guards and eventually on meaning. Two columns whose names differ only in case are one column to every reader. The column's name is part of the prompt and can outweigh it, so name the column for exactly the value the prompt asks for. Read an ordered helper formula from the bottom up before shipping it: a rule testing a column the excluded rows never receive can never fire, and the rows it was written for take the wrong word in silence. A probe asking the destination what it calls a field answers once: the answer becomes the config and the probe is deleted, or every later run carries columns nobody can read.

## Format for the destination

**Format for the destination.** A model mapping into a destination's fixed list is handed the whole list, or it does not write: a subset is a silent rewrite, every value outside it replaced by the nearest one inside, with a success status. A catch-all is a word for a person, never a value for a machine. A cleaner is safe only where its rule cannot destroy a legitimate spelling, so it carries its exception list before it runs. Text written for one destination arrives broken in another, and a wall of text is a delivery failure even when the write succeeded: check how the destination renders before the write and convert in a formula, because some CRMs render a note as HTML and collapse plain line breaks, chat tools take their own markup, and email stays a subject and a body. Never assume a destination behaves like the last one you verified. Where the destination matches records on a fixed set of keys, an ad platform or a mail house, that key list is the spec: it decides which columns exist, which gaps are worth paying to fill, and what the readiness word tests, so write it down with the user before building.

## Deliver the specifics next to the verdict

**Deliver the specifics next to the verdict.** One word filters a list; it does not open a conversation. The row carries both: the word, and what happened in the person's own wording with a date on it, both out of the same agent call as separate outputs, never a second call. When the work ends in a CRM task, the specifics go in the task body, because that is where the rep reads them. One message per exception is a report in the wrong place: when the exception rate reaches a third of the table the exception is the deliverable, so it gets a column, a view and one summary per run.

## Nothing found is an answer

**Nothing found is an answer.** An empty answer spelled as a word passes every emptiness filter: a step told to return "Not found" reads as found in every status count and every not-empty gate, so either return empty or let one named helper column own the phrase, and spell the empty value once while reading both spellings downstream, because models add a full stop (the pitfall "Sentinel words pass every not-empty gate"). State the empty case once, as the only instruction: "return something if anything credible exists" next to "leave empty if nothing is findable" is one instruction, and the model obeys the first. A miss and a failure are different states, and a fallback gated on the miss alone (`isNotFound` without `hasError`) silently abandons the failures. A derived label never falls back to a weaker input: let the input stay empty and the label stay empty with it. Facts degrade honestly and judgments do not, so a judgment output is gated on at least one fact having come back.

Most rows, most weeks, there is nothing. That result gets its own word on the row, never blended with a row that failed or has not run. A recipe returning something every time is not working, it is stretching: silence is what makes the alerts that do fire worth reading. A signal at a company nobody owns still lands somewhere named, a list a person works or a default owner, decided before the build, because gating delivery on an owner silently loses every unowned account. On a job running over a whole object the word per row is not the deliverable: the owner's question is coverage, so the build ends in a count per field, filled before, filled now, still empty, failed. Where the work is per account and the output is per person, the account carries its own word: how many seats are filled and which are missing by name. A verdict gating the rest of the chain carries a third word for the rows it never judged, because an empty verdict reads as a skip and stops every step behind it in silence; that word is usually the largest bucket and gets its own exit and its own count. A message saying the work is done is gated on the action that changed the destination, never on the bookkeeping step after it, because a step that cannot fail turns every failure into an announced success.

## The user reads one word

**The user reads one word.** The last column is Result, one word per row: Done, Incomplete, Unreachable, Pending, or the equivalent for the use case. One word filters. Pending comes from a helper column that always has a value, never from an action column being empty, because an action that has not run and one that found nothing both look empty to a formula: the helper asks "did the step run?" before "did it find anything?". Derive the not-run state from the last step that could have produced the answer, not the first, or the Result says No email on rows where the email step never ran. A row the first free gate excluded is a decided row, not an empty one, and it gets its word; without it the exclusion rate is unmeasurable and a broken classifier looks like a quiet week.
