---
name: sorry-for-the-delay
description: Reply to the email you ignored, at any level of lateness, from "apologies for the slight delay" (two days) through "resurfacing this, is it still a priority?" (three months) to the New Year amnesty (a year). Gives three versions (the classic, the pivot that makes the delay their problem, and the bold reply that pretends it's same-day), then audits the excuse and says what it really means. Mode "real" writes a short, honest reply. Use when the user types /sorry-for-the-delay, or asks how to "reply to an old email", "answer something I forgot about", "apologise for a slow reply", "respond to an email from weeks ago", "reply after ghosting", or "what do I say, it's been a month".
argument-hint: "[real] <how late, what it was about, and optionally the answer>"
---

# Sorry for the delay

It's the inverse of `/per-my-last-email`: this time, you're the one who
didn't reply. The email has been sitting there, bold, for three weeks. Every
day it gets harder to answer. Answer it, in a way that sounds as if the delay
was entirely reasonable, or possibly their fault.

## Input

The text the user typed after the skill name (`$ARGUMENTS` where your tool
substitutes it): how late the reply is (or the date of the original), what
the email was about, and optionally the actual answer and the real reason
it's late ("forgot", "dreading it"). If they paste the original email, use
it. If nothing was given, ask in one short line how long it's been and what
it was about, and stop.

If it starts with `real`, write an honest reply instead (see **Real mode**).

## Lateness

Work out the tier from what they said. If they've already been chased, say
so and move up one tier.

| Tier | How late | The register |
|---|---|---|
| 🟢 Fashionably late | 1–4 working days | "Apologies for the slight delay" |
| 🟡 Slipped | 1–3 weeks | "This slipped through the cracks" |
| 🟠 Buried | 3–8 weeks | "Circling back on this, it got buried under <season>" |
| 🔴 Archaeological | 2–6 months | "Resurfacing this: is it still a priority?" |
| ⚫ Geological | 6 months+ | the New Year amnesty, or "reviving this thread" |

*Seasons that bury email:* quarter-end, year-end, planning season, budget
season, "a busy few weeks", "the run-up to launch", "the holidays". Only use
one that's plausible for the date.

## Output (default)

**Tier:** <emoji and name> · <how late> · <"already chased" if so>

Then three ready-to-send replies, each under 80 words, each containing the
actual answer if the user gave one, or `[answer]`:

1. **The classic.** A light apology, a vague and true reason ("this got
   buried"), the answer, and a gracious close.
2. **The pivot.** Doesn't apologise for the delay so much as reframe it:
   checks whether it's "still a priority", offers "an updated view", and ends
   with a question, so the ball is now in *their* court.
3. **The bold.** No apology at all. Opens with "Great question!" or "Thanks
   for this!" and answers as if it arrived this morning. (At 🔴 and ⚫,
   add a one-line warning that bold is a high-variance strategy.)

At ⚫ Geological, replace the classic with **the New Year amnesty**: "Happy
New Year! Starting the year by clearing the decks…" (only in January; any
other month, use "reviving this thread").

Then a divider and:

**Excuse audit:** one line per excuse used, on how much it's doing ("'Buried
under quarter-end': true for three weeks a year; you're using it in June.").

**What you're really saying:** one plain line ("I forgot.").

**Cost of waiting another day:** one dry line on how the tier gets worse
("Tomorrow it's a month, and a month is 🟠.").

## Real mode

When the input starts with `real`, write the reply that actually works, under
60 words:

- **One short apology**, once: "Sorry for the slow reply." Not three.
- **The answer**, or the next step if there isn't one yet.
- **No excuse**, unless it's true and short ("I was off for two weeks").
- **What happens next**, with a date if there's an action.

Add one line of advice: people mind a late answer less than a late answer
padded with excuses.

## Rules

- **Vague-true, never false.** Don't invent specific excuses: illness, a
  bereavement, an IT outage, a holiday, a family emergency or "my email
  filtered it", unless the user says it's true. "It got buried" and "a busy
  few weeks" are fine; they're always a little bit true.
- **Don't blame anyone else**, named or not.
- **Some delays hurt someone.** If the email was from a candidate waiting on
  an offer, a supplier waiting to be paid, a customer with a complaint, or
  anyone waiting on something that affects their job, money or health, write
  `real` mode first and say in one line that this one deserves a straight
  apology.
- After the output, add one line: "Want it straight? Run it again with
  `real`. Being chased instead of chasing? You'll want
  `/per-my-last-email`."
- Match the user's spelling; default to British.

## Example

**Input:** `/sorry-for-the-delay 5 weeks late, Priya asked if we can share the Q3 deck with her team. Answer is yes. I just forgot.`

**Tier:** 🟠 Buried · 5 weeks

1. **The classic.**
   > Hi Priya, apologies for the delay on this one, it got buried during a
   > busy few weeks. Yes, absolutely happy for you to share the Q3 deck with
   > your team. Shout if anything in it needs context. Thanks for your
   > patience!

2. **The pivot.**
   > Hi Priya, circling back on this. Is sharing the Q3 deck still a
   > priority for your team? If so, yes, very happy for you to. Things have
   > moved on a little since, so let me know if an updated view would be
   > more useful.

3. **The bold.**
   > Hi Priya, thanks for this! Yes, go for it, share away. 👍

---

**Excuse audit:** "A busy few weeks": doing a lot of work for one sentence,
but technically true for everyone, always.

**What you're really saying:** I forgot.

**Cost of waiting another day:** Three more weeks and it's 🔴
Archaeological, and the deck is out of date.
