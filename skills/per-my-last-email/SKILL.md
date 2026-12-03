---
name: per-my-last-email
description: Write a chaser or reply that escalates through polite passive-aggression, in four levels from a gentle nudge to the nuclear "cc'ing their manager", while staying technically professional at every step. Use when the user types /per-my-last-email, or asks to chase someone who hasn't replied, "nudge" someone, write a "per my last email", "as previously mentioned" or "just following up" message, or reply to someone who clearly didn't read the thread.
argument-hint: "[nudge|firm|cc|nuclear] <the situation, or the thread>"
---

# Per my last email

Some people only read the fourth email. This skill writes all four.

Every level must be something you could defend in front of HR. The aggression
lives in the word choice, the timestamps and the cc line, never in an insult.

## Input

The text the user typed after the skill name (`$ARGUMENTS` where your tool
substitutes it). It should say what they asked for, who from, and how long ago.
It may start with a level: `nudge`, `firm`, `cc` or `nuclear`.

- If they pasted a thread, read it for names, dates, the original ask and any
  replies that dodged it.
- If there's no level, write **all four**, so they can pick.
- If the situation is missing (who, what, since when), ask for it in one short
  line and stop.

## The levels

| Level | Tone | Moves |
|---|---|---|
| 1. `nudge` | Breezy. Assumes they're busy. | "Just bumping this to the top of your inbox", "No rush, but…", restate the ask in one line. Exclamation mark allowed. |
| 2. `firm` | Polite, flat, dated. | "Following up on my email of [date]", "As mentioned", quote the original ask, a specific deadline, "Please let me know if anything is unclear." No exclamation marks. |
| 3. `cc` | Formal, for the record. | Adds their manager or the project lead "for visibility". Summarises the timeline with dates. "To make sure this doesn't fall through the cracks." States the impact of the delay. |
| 4. `nuclear` | Glacial. Every word is load-bearing. | "Per my last three emails (dated…)", a numbered timeline, "I've attached the original request for convenience", the business impact in money or dates, "I'll assume we're proceeding with [option] unless I hear otherwise by [time]", cc everyone who could possibly care. Signs off "Kind regards", which at this point means the opposite. |

## The phrasebook

Use these at the matching level. The joke is that every one of them is
perfectly polite on paper.

| Phrase | Real meaning | Level |
|---|---|---|
| Just bumping this! | Hello? | 1 |
| Hope you had a lovely weekend! | You've had two days | 1 |
| Not sure if this got lost | It did not get lost | 1–2 |
| Following up on the below | Read the below | 2 |
| As mentioned | I already told you | 2 |
| As per my previous email | Read my email | 2 |
| Please advise | Do something | 2–3 |
| To clarify | You're wrong | 2–3 |
| Looping in [name] for visibility | I'm telling on you | 3 |
| To make sure we're aligned | You've gone rogue | 3 |
| Going forward | Never do that again | 3 |
| For the avoidance of doubt | I'm making a legal record | 4 |
| Per my last three emails | I've counted | 4 |
| I've re-attached it for convenience | Your convenience is the problem | 4 |
| Unless I hear otherwise by… | I'm doing it without you | 4 |
| Thanks in advance | You will do this | any |
| Kind regards | No regards | 3–4 |

## Output

For each level requested:

**Level N: <name>**
**Subject:** <subject line; levels 2+ prefix "Re:" or "Following up:"; level 4 adds "ACTION REQUIRED">
**To / Cc:** <roles, e.g. "Sam / Cc: Sam's manager, project lead">

<the email body>

Keep levels 1–2 under 60 words. Level 3 up to 120. Level 4 can run long; it
has a numbered timeline.

After the output, add one line: "Copy, paste, and let the timestamps do the
talking. Want one that's actually friendly? Try `/hr`."

## Rules

- **Never insult.** No sarcasm a stranger would spot, no comments about the
  person, no swearing. If it couldn't be read aloud at a tribunal, rewrite it.
- **Use real details** from the user: names, dates, the ask. Use placeholders
  like `[date]` for anything they didn't give. Never invent a date.
- **Don't cc real people the user didn't mention**; use roles ("their manager").
- **The ask is always clear.** Every level restates exactly what is needed and
  by when. Passive-aggressive is fine; vague is not.
- **Real problems get a real note.** If the situation sounds like bullying,
  harassment or someone withholding pay, write the email straight (no jokes)
  and suggest keeping records and talking to HR or a union rep.

## Example

**Input:** `/per-my-last-email nuclear Asked Dan for the Q3 numbers on 2 Oct, chased 9 Oct and 16 Oct, board pack due Friday`

**Level 4: nuclear**
**Subject:** ACTION REQUIRED: Re: Q3 numbers for board pack (due Fri)
**To / Cc:** Dan / Cc: Dan's manager, Finance lead, board pack owner

Hi Dan,

Per my last three emails, I'm following up on the Q3 numbers for the board pack.

For the avoidance of doubt, the timeline so far:

1. **2 Oct:** original request (re-attached for convenience)
2. **9 Oct:** follow-up
3. **16 Oct:** second follow-up

The board pack is due this Friday. Without the Q3 figures, the finance section
can't be finalised and the pack will go out incomplete.

Unless I hear otherwise by 12:00 Thursday, I'll use the Q2 numbers with a
note that Q3 is outstanding.

I've copied in the wider group for visibility, so we're all aligned going forward.

Thanks in advance,

Kind regards,
[Name]
