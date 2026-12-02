# The question round

How a plan's questions are asked: 1 round, the order, the words, and what is asked in plain chat before it. The plan skill reads this before the first question of any kind, the organization question included. The topics are in the topic table of the use case's core (Q12).

## Q1

**1 round.** Ask from the topic table, in 1 round with the blocking question tool: the first 4 topics, by rank, that the request and the survey left open (each answered moves the next up). A topic with no rank is never asked at plan time.

**The 4 is the tool's limit, not a target.** `AskUserQuestion` takes 4 questions in 1 call, each with 2 to 4 options. Another harness's blocking question tool can take fewer of either: read the limits from its schema, never assume them. Wherever these rules say 4 places or 4 options, use the active tool's limit. Still 1 call: a topic that finds no place ships as its default by Q2, the last by rank first, unless the core says which gives way.

## Q2

The rest get no second round: each ships as its default, in its plan line, or waits where its topic says. The user corrects a default instead of answering another round of questions.

## Q3

**Ask as written.** The header is the text before the colon, the recommended option comes first, and each option is its label: the text in quotes after it is the option's description. You may only drop a question, fill in the {names} from the survey, add a cost read live to a description and drop an option that does not apply, keeping at least 2 and no more than the tool takes. Text you write yourself in a question holds no builder word. No "You decide" option: the user can type another answer, which is followed as typed and read back in the plan in their words. An option applies only when chosen.

A topic with more options than the tool takes (4 in `AskUserQuestion`): leave out the last in the core's order, unless the request points at it: then the one before it goes. The tool's own "Other" still takes the one left out.

## Q4

While 1 of the 4 is open, ask nothing else. An answer from the request is read back in the plan.

## Q5

**Not found is said first.** When no connected account holds a thing the request names (a CRM list, a table, a campaign, a sequence, a post), say so in 1 plain line naming the accounts searched: "I found no {list} called {name} in {accounts}." A name is close when it shares a word with the user's. Close names: the round's first question, "{List}: Which {list} did you mean?", up to 3 names, each with what it holds, then None of these "You send me the exact name or the link." Nothing close: the round waits, it is never skipped. Ask for the exact name or link in the plain message (below). After the answer the survey reads that thing, then the round runs as for any request, on the topics still open.

Still not found after the name was asked once: no third ask. The round runs, and the plan is shown with the missing thing as item 1 of "I need from you" and 1 line that says what was not found. No count and no cost total is invented for it.

## Q6

**More than 1 CRM account connected** (several CRMs, or several accounts of 1). Unless the request names exactly 1, ask which before any line or option names a CRM: the round's first question, behind only "Which {list} did you mean?", taking 1 of the 4 places. "CRM: Which CRM is this for?", 1 option per account, each "I work with {account}.", none recommended unless only 1 holds data that fits the request. The label names the CRM and the account, short enough for the tool: "HubSpot: acme.example" (the CRM alone when it has 1 account), never the account name alone and never its number. The plain message lists them the same way. A core may give the question and the descriptions its own words; the labels stay like this. That round's other questions say "your CRM" where they would name it. A CRM list the request names answers it once found: the account that holds it. Never plan with the first one listed: every plan line that reads or writes the CRM names the chosen account, in the label's words. 1 account: no question.

When "Which {list} did you mean?" is in the round and the name picked decides the CRM account, the CRM choice is not asked: that answer is the choice. The not-found line of Q5 may name the accounts searched.

When the CRM choice, "Which {list} did you mean?" or the reuse question (Q9) takes a place and more topics are open than places are left, the core says which topic gives way; if it says nothing, the last by rank gives way, 1 topic for each place taken, and ships as its default, or waits where its topic says.

## Q7

**A request that names nobody to work on** (no role, list, post or event) gets 1 plain chat question before the round, in these words: "What do you sell, and who usually buys it?" (the plan rules, "Take the request"). A half the request already answered is read back, not asked. A request that names who to work on gets no such question, unless the goal has no standard recipe and a step of the plan judges fit: then it joins the plain message.

**Never 2 stops in a row before the round.** Every question that must be answered before the round goes in 1 plain message, numbered, each choice written out as numbered options: the organization, which job (a goal with no named job), what they sell and who buys, the exact name of a thing not found. The CRM choice joins that message once the survey has run, and never opens one.

The same message carries the plain question a core marks as asked before its round. 1 such question alone is its own stop.

## Q8

**"I need from you": 3 items at most,** only what blocks the build, in the order the core gives. Nothing else is listed there: the step that needs it says in its own plan line that you ask for it when you build that step.

## Q9

When the survey found something to reuse (the plan rules, "Reuse"), that choice is 1 of the 4: the existing table by its name against a new one. Where the core's own source topic already holds the existing table as an option, that option is the reuse choice: do not ask it twice.

A core with no such option: ask "Table: Which table should I use?", Your table {name} "{n} {rows} already in it. I add yours, and its steps run on them." / A new table "I make a new table. {name} stays as it is." The existing table is first and recommended when it holds the same segment as the request; else the new table is. An earlier build of several tables for the same job: the option names the table the recipe's first step would fill.

## Q10

Never ask what the request already says or what a tool call can answer. Skip the round only when nothing is open, or when the user said not to ask: then name the defaults you chose inside the steps of the short plan.

## Q11

**A goal with no standard recipe.** Rank what is still open and ask the top 4, each with its default as the recommended option when it has one: what the user will do with the result, what else would help, whether to qualify, where the output goes, how many rows and how often, and for CRM rows whether to refresh first. Ask about the extended data before planning the AI call: outputs added afterwards mean a second run and double the spend.

## Q12

**The topic table.** Every core holds its topics in 1 table of 5 columns: Rank / Header: ask, as written / Options, recommended first / What it decides (never shown) / Default, and the plan's line.
