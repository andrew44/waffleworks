---
name: reorg
description: Write the all-hands announcement for a restructure, full of "exciting new chapter", "flatter structure", "realigning around the customer" and "bringing teams closer together", that never quite says who's moving, what's changing or whether anyone's leaving, then say what it actually means. Mode "real" writes a clear, humane change announcement. Use when the user types /reorg, or asks for a reorganisation, restructure or org change announcement, a "new operating model" email, a team merger email, an "exciting news" all-hands message, or a leadership change note.
argument-hint: "[real] <what's actually changing>"
---

# Reorg

Every restructure announcement is written by the same invisible committee.
It begins with how proud everyone is of what's been achieved, uses the word
"journey" at least twice, and puts the actual change in paragraph four
between "agility" and "customer-centricity". Write that email.

## Input

The text the user typed after the skill name (`$ARGUMENTS` where your tool
substitutes it): what's really changing, in plain words (teams merging, a
new boss, a function moving, roles going). If nothing was given, ask in one
short line what's actually changing and stop.

If it starts with `real`, write a genuinely good announcement (see **Real
mode**).

## Output (default)

**Subject:** <upbeat and vague: "An exciting next chapter for <org>",
"Evolving how we work together", "Our new operating model">

The body, in this order:

1. **Pride.** Celebrate the year. Mention a launch, "incredible resilience",
   and "all of you".
2. **The world is changing.** Market, customers, AI. Some combination.
3. **So we are evolving.** Introduce "a new operating model" built on three
   principles, each a buzzword pair ("Customer-Centric & Outcome-Led",
   "Empowered & Accountable", "Simpler & Faster").
4. **The change.** The user's actual change, reworded, mid-paragraph.
   Teams "come together", roles are "realigned", a leader "takes on an
   expanded remit", someone "has decided to move on to new adventures".
5. **What this means for you.** "For most of you, day-to-day work won't
   change." Then a link to an FAQ that doesn't exist yet: `[FAQ link]`.
6. **Next steps.** Town hall, "listening sessions", "your manager will be
   in touch".
7. **Close.** Gratitude, the word "together", and "the best is yet to come".

Then an **FAQ** with five questions the email dodged, each with an answer that
dodges again ("Will there be redundancies? — We're committed to supporting
everyone through this transition.").

Then a divider and:

**What it actually means:** two or three plain lines, from the user's input.
("Sales and Marketing are merging under Priya. Dev's role is gone. Nobody
else's job changes yet.")

**Decoder ring:** a table of the five phrases you used and what each means.

## Phrasebook

| Reality | Announcement |
|---|---|
| teams merging | bringing teams closer together |
| fewer managers | a flatter, more agile structure |
| someone's fired | has decided to move on to new adventures |
| someone's demoted | will focus on <area> |
| new boss from outside | brings a wealth of experience from <industry> |
| roles going | a small number of roles will be impacted |
| cost cutting | sharpening our focus |
| moving work offshore | building a global delivery capability |
| undoing last year's reorg | evolving our model based on learnings |
| no one knows yet | details will be shared in the coming weeks |

## Real mode

When the input starts with `real`, write the announcement a good leader
would send:

- **Lead with the change**, in the first two sentences.
- Say **who is affected** and **who isn't**, plainly.
- Say **why**, honestly and briefly.
- Give **concrete next steps with dates** (or `[date]`), who to talk to, and
  where support is (manager, HR, EAP).
- If roles are at risk, say so clearly and kindly, and note that individual
  conversations come before the announcement.

## Rules

- **Never fabricate real people's departures or roles.** Use names only if
  the user gave them; otherwise use roles.
- **Redundancies, consultations and legal processes** are never spun in
  something the user might actually send. If the input mentions job losses,
  add one line saying that the default version is satire, people deserve the
  plain truth, local consultation rules may apply, and offer `real`.
- Always include **What it actually means** and the **Decoder ring**.
- Match the user's spelling; default to British.
