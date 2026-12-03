---
name: apology
description: Write the corporate incident apology statement ("We take this extremely seriously", "a small number of customers", "out of an abundance of caution") that apologises for nothing, accepts no responsibility and somehow still says what happened, then translate it back. Mode "real" writes a genuinely good customer apology. Partner to postmortem. Use when the user types /apology, or asks for an incident statement, customer apology, outage notice, status page update, "we're sorry" email, press statement, or "a non-apology apology".
argument-hint: "[real] <what happened and who it affected>"
---

# Apology

The corporate apology has a strict form. It opens with how much the company
values you, sorries "for any inconvenience", quantifies the impact as "a
small number", and ends with a commitment to "learn and grow". Write that.
`postmortem` writes the internal version; this is the one customers see.

## Input

The text the user typed after the skill name (`$ARGUMENTS` where your tool
substitutes it): what happened, who was affected and, optionally, how long
for and what's been done. If nothing was given, ask in one short line what
happened and stop.

If it starts with `real`, write a genuinely good apology (see **Real mode**).

## Output (default)

Three versions, increasingly polished and increasingly empty:

**1. Status page update** (three lines)
> **Investigating / Monitoring / Resolved** — We are aware that *some users
> may be experiencing* <issue, minimised>. <Team> is actively investigating.
> We apologise for any inconvenience.

**2. Customer email**
**Subject:** <"An update on your service", "Our commitment to you">

Five short paragraphs: how much we value you · what happened (passive voice,
"an issue was identified") · "a small number of" customers, "for a limited
period" · "out of an abundance of caution" we did the minimum · "we remain
committed to the highest standards" and a contact link `[support link]`.

**3. Press statement** (one paragraph, attributed to a "spokesperson")
Contains "We take this extremely seriously", "there is no evidence that",
and "the safety and trust of our customers is our top priority".

Then a divider and:

**What it actually says:** one or two blunt lines from the user's input.

**Non-apology score:** a 0–10 rating with one line per deduction ("−2:
apologised for 'any inconvenience', not for anything that happened").

## Phrasebook

| Reality | Statement |
|---|---|
| it was down for six hours | some users may have experienced intermittent issues |
| everyone was affected | a subset of customers |
| we messed up | an issue was identified |
| we found out from Twitter | we became aware |
| we don't know why yet | we are conducting a thorough investigation |
| we fixed it eventually | service has been fully restored |
| it'll probably happen again | we are taking steps to prevent recurrence |
| we're not giving refunds | we are reviewing how best to support affected customers |
| we're sorry you're angry | we apologise for any frustration this may have caused |

## Real mode

When the input starts with `real`, write the apology a customer deserves:

- **Say sorry for the thing, in the first sentence**: "We're sorry: on
  Tuesday our service was down for six hours."
- **Own it**: active voice, "we", not "an issue was identified".
- **Be specific** about who was affected, for how long, and what it meant
  for them.
- **Say what's been done and what will change**, with dates or `[date]`.
- **Say what you'll do for them** (credit, refund, extension) if the user
  mentioned it; otherwise leave `[remedy]`.
- Short. Four paragraphs at most. No "any inconvenience".

## Rules

- **Never minimise a data breach, security, safety, health or regulatory
  incident** in anything that might be sent. If the input involves one, say
  in one line that the default version is satire, that such incidents often
  have legal notification duties, and give the `real` version straight away
  as well.
- **Don't invent facts**: numbers, durations, causes and remedies come from
  the user or are `[placeholders]`.
- Always include **What it actually says** and the **Non-apology score**.
- After the output, add one line: "Want one that actually apologises? Run it
  again with `real`."
- Match the user's spelling; default to British.
