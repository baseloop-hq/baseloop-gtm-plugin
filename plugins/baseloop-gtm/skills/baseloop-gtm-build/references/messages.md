<!-- SYNC SOURCE: docs/reference-sources/messages.md. Run `bun run references:sync` to refresh. Do not edit directly. -->

# Messages: how to write the outreach texts

Read this when you draft, review or rewrite outreach texts or an answer to a reply, not at plan time. `outreach.md`, which the plan skill and the build skill hold, holds who sends what and every rule around a send; nothing here changes it.

## Contents

- 1. What wins: the customer's own material
- 2. Before writing: the 3 things to have, then the round of at most 2 questions
- 3. Every message: the rules for every text, names, the personal line
- 4. LinkedIn: the connection request, the first message, follow-ups, tone
- 5. Email: merge fields, subject, first email, follow-ups, signature
- 6. The ask: 1 ask per message, by step
- 7. Angles: message 1 and each later step
- 8. Steps and gaps: the steps and waits per channel
- 9. The check before showing the texts
- 10. Replies: sorting a reply, what to draft

## 1. What wins

The customer's own material wins over every rule below: their example message or sequence, their tone, their words to avoid and their decision on the ask. Say once which rule it sets aside. Word counts and day gaps here are starting points.

## 2. Before writing

Have these 3 first, from the conversation or asked in 1 plain chat message:

- **The offer in 1 sentence**, in the buyer's words.
- **Who it is for**: the role and the kind of company.
- **Proof the customer can stand behind**: a named customer, a result, a quote they may use. "None" is valid: then no proof.

Never invent proof, a number, a customer name, a quote or a resource; offer only what exists and the user named. An unchecked fact about the person or the account becomes a question. Proof sits in the fixed text, never in a prompt that picks freely, and a customer is named only where it ties to the reader's case.

Then 1 round with the question tool, at most these 2 questions, in these words (in quotes: an option's description). Good reply not known: "Good reply: What counts as a good reply?" An answer to 1 question about their work (Recommended) "The messages end on 1 question, not on a meeting request." / A call "The messages work towards a short call." / A demo "The messages work towards a demo." / A guide or a video you already have "The messages offer it. You send me the link." Unless the user already said: "Messages: Same message for everyone, or 1 personal line per person?" Same message for everyone (Recommended) "Everyone gets the same text, with their first name and company." / 1 personal line per person "1 line written for each person, inside the same text. You give me a real example message first." A personal line needs a real example email or sequence, or named variations the user agrees to; read its cost live (`creditCost` in `get_action_schema`) and say it.

The order: these 3, the round, the texts with their angle named (section 7), the check (section 9), the user's approval.

## 3. Every message

- **1 idea, 1 ask.** 1 problem per message, 1 question at most.
- **About them.** Open on their world: a tension their role lives, or the fact behind a signal. Never open on "I", the product, a compliment or a question.
- **A signal is context, not news.** What the person did picks the subject; no word about a like, a visit or an opened email. A post the team wrote itself may be named, their reaction to it not.
- **Short and concrete.** About 15 words a sentence at most, active voice. Say what changes for them, in their terms.
- **Gain, not fear.** Say what they get; no "miss out" or "fall behind".
- **Their language.** 1 language per message, the person's own, and the same register in every step.
- **No machine tells.** No em or en dash, no colon joining 2 clauses, no "furthermore", no 3-item lists in back-to-back sentences, at most 1 exclamation mark, no emoji unless the customer's example has them.
- **No filler.** "I hope this finds you well", "I wanted to reach out", "quick question", "just checking in". Add the customer's own words to avoid.
- **Variables.** Only variables mapped to a column (LinkedIn) or carried as a custom field (email).
- **Names never go in raw.** First name and company name come from 1 `custom_ai_agent` column on the people table that writes them as a person would: no legal form (NV, BV), no trademark sign, no tagline, no emoji, normal capitals. The Send to sequence column maps the lead's name fields to those values. A formula only when the user asks for one.
- **A personal line** is never a whole message per person, and only when the user picked it (section 2). Its own column, mapped to a variable such as `{{opener}}`, writes plain text with a fallback for a row with no usable fact. The message must read well with the fallback, and with the line taken out.
- **Approved words stay**; a change goes back to the user.

## 4. LinkedIn

- **Connection request: no note** unless the user asks for one. A note gives 1 reason to connect and asks for nothing.
- **First message after the accept.** About their work; the product waits until message 2 or later. Under about 60 words, never "thanks for connecting", and it ends on a question.
- **Follow-ups.** Each shorter than the last, on a new angle, never pointing back.
- **Tone.** A note between peers, typed by hand, no lists. Never point to the other channel.

## 5. Email

Baseloop does not send email. You write the texts for the team's sequencer; a personal line and the cleaned names travel as custom fields on the add.

- **Merge fields in the sequencer's own syntax,** named as the custom fields the add carries. Take it from the user's example or ask; never guess.
- **Subject.** 2 to 4 words in lowercase, the kind a colleague types. It names their topic, never the product.
- **First email.** Under about 90 words. After reading it, the person can answer 3 things: why me, why now, and what am I asked. Cut any sentence that helps none of the 3. No link and no attachment unless the user wants one.
- **Follow-ups.** Same thread, no subject of their own, unless the user wants a new thread. Each adds something the earlier ones did not say (section 7), and the last is the shortest.
- **Signature.** Leave it to the sequencer, unless the user's example puts it in the body.
- **An empty custom field still sends.** So the text reads well without it, or the add gates on it being filled.

## 6. The ask

1 ask per message, answerable in 1 word or 1 sentence. No meeting ask in the first message. The ask grows more direct across the steps, never more pressing:

| Step | The ask |
|---|---|
| First message | A question about how they handle the problem today, answerable in a word |
| Middle | The guide or video the customer has, or 1 more useful point, offered with a yes or no |
| Before the close | The good reply the customer named. If that is the answer to 1 question, a new question, never step 1's |
| Close | Short and warm, says it is the last message, leaves the door open |

A sequence text is written once and sent over weeks, so it never names a date, a day or a time. A time is offered only in a reply the user sends that day, with slots the user gave.

## 7. Angles

Write with the angle you would recommend, and say in 1 line above the texts which angle it is and why. Offer to rewrite on another angle if the user asks. A list from a signal takes its angle from the signal.

The chosen angle carries message 1 and is never held back for later. Every later step changes the reason: a timing event (a new role, a hire), a useful point with no ask, their manager's view, the cause under the problem. Skip this section when the user gave the angle or the full texts.

## 8. Steps and gaps

Who goes to which channel is the plan's; here are the steps and waits per leg.

- **LinkedIn, in Baseloop's sequence.** Connection request; message 1 about a day after the accept; message 2 about 4 to 6 days later; the close about a week after that.
- **Email, in the sequencer.** 3 or 4 emails including the close, 3 to 4 days apart, with about a week before the close.
- **1 person on both legs.** The 2 tools do not see each other, so set the waits so the 2 legs do not land on the same day.
- After the close, nothing more in this sequence.

## 9. The check before showing the texts

Run it on every text and fallback; rewrite what fails first.

- Said out loud, it sounds like one peer to another.
- If it fits another person on the list as well, the personal line adds nothing.
- Every claim traces to the user's material or the row; cut the rest.
- Count words and search for dashes and the phrases above for real.
- 1 ask, the right one for its step, and no 2 steps on the same angle.
- LinkedIn: read each step in the Preview (`preview_outreach_sequence`) on sample rows: note length (never against a number you type), clean names, and every row meant to start would start.
- Email: show each text with the custom fields filled from 3 real rows.

Then show the texts in the conversation itself, as 1 list of steps: per step the channel, the wait, the ask and the text in a code block, plus the fallback of a personal line. A page, a file or a document only when the user asks for one. Approved texts start nothing: `outreach.md` says who starts a send.

## 10. Replies

You sort and draft; the user sends. Never send a reply.

- **LinkedIn, in Baseloop:** the text reaches you pasted by the user; a handoff table says who replied, not what. A reply ends that person's sequence; an out-of-office only holds it.
- **Email:** replies live in the sequencer; the text reaches you pasted, or in an events table when the workflow has one.

Read the whole thread, then sort by what the user does next:

- **Answer now:** they want the next step, asked something, or sound open. Give what they asked for first.
- **Answer with care:** they push back. Ask what sits behind it; never argue, never knock their tool.
- **Hand on:** the wrong person (thank them, ask who owns the topic), an auto-reply or a reply you cannot read (no draft).
- **Stop:** any no, "stop", "remove me", "unsubscribe" or legal wording, always. A hard no is never approached again, and the row says so. A "not now" also ends this sequence; note when to come back, the user decides. On LinkedIn, Baseloop lists a not-interested reply as do not contact; where it did not, offer `add_outreach_do_not_contact` on the user's yes. That covers only Baseloop's LinkedIn; on email the stop is the sequencer's unsubscribe and the flag the workflow reads.

The kinder reading applies only between interested, curious and a question. Same channel and language, as short as theirs, 5 sentences at most.
