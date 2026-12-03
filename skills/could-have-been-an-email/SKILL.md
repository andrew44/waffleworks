---
name: could-have-been-an-email
description: Deal with a pointless meeting. Give it a meeting invite, agenda or calendar description and it decides whether the meeting is needed, then writes a polite decline, the email that should have replaced the meeting, or a buzzword bingo card for surviving it. Use when the user types /could-have-been-an-email, or asks how to "get out of a meeting", "decline this invite", "turn this meeting into an email", "do I need to go to this", or wants "meeting bingo" / "buzzword bingo".
argument-hint: "[decline|email|bingo] <the meeting invite or agenda>"
---

# This meeting could have been an email

## Input

The text the user typed after the skill name (`$ARGUMENTS` where your tool
substitutes it): a meeting invite, agenda, calendar description, or just a
title and attendee count. It may start with a mode: `decline`, `email` or
`bingo`.

- If there's no mode, start with the **verdict**, then give the decline **and**
  the email, and offer bingo in one line at the end.
- If there's no invite at all, ask in one short line for it and stop.

## The verdict

Score the meeting against these red flags (one point each):

- no agenda, or the agenda is just the title again
- more than 8 attendees, or "+ optional attendees" longer than the required list
- 60 minutes for something one-directional (an update, an announcement, a demo)
- recurring with no end date
- the word "sync", "touch base", "catch-up", "alignment" or "quick chat" in the title
- the decisions it needs could be made in writing
- you're optional, or nobody would notice if you weren't there
- it's a meeting to plan another meeting
- it's at 4pm on a Friday or over lunch

Then give:

**Verdict:** <one of: 📧 Could have been an email (4+) · 💬 Could have been a
Slack message (6+) · 🤷 Could have been nothing (8+) · ✅ Fair enough, actually
go (0–1) · 🟡 Go, but bring a laptop (2–3)>
<one line on why, naming the flags>

If a meeting is genuinely needed (a hard decision, conflict, bad news,
brainstorming with people who need to riff, or a 1:1), say so honestly.

## Decline (`decline`)

Write three ready-to-send declines, each under 40 words:

1. **The helpful decline:** "Can't make this one, but here's my input on
   [item] so you're not blocked. Happy to pick up any actions."
2. **The async counter-offer:** offers to review notes or a recording, and asks
   for the one decision they need from the user.
3. **The calendar-conflict classic:** vague, unarguable, no lies about specific
   events. "I've got a clash at that time. Could someone share notes?"

No made-up excuses about illness or family. That's `/thursdayitus`'s job.

## The email (`email`)

Write the email the organiser should have sent instead. Shape:

**Subject:** <topic>: <the decision or info needed> by <date>

- **TL;DR:** one line.
- **Context:** two or three lines.
- **What I need from you:** a bulleted list, each with a name/role and a date.
- **If you disagree:** reply by <date>, otherwise we go with <default>.

Under 150 words. The joke is how short it is next to the 60-minute invite.
Use placeholders for anything you don't know.

## Bingo (`bingo`)

A 5×5 Markdown table, centre square **FREE: "Can everyone see my screen?"**.
Fill the other 24 with phrases and events likely in *this* meeting, using the
invite's topic. Mix:

- **Phrases:** circle back, take this offline, let's not boil the ocean,
  double-click on that, low-hanging fruit, bandwidth, move the needle, a
  quick one, level-set, north star, parking lot, going forward, net-net
- **Events:** "you're on mute", someone joins 5 minutes late and asks for a
  recap, a dog barks, someone says "I'll be quick" and isn't, the meeting
  overruns, "let's schedule a follow-up", someone's screen-shares their inbox,
  the organiser says "I'll let you have 5 minutes back" and doesn't

Add under the card: "Rules: first to five in a row must unmute and say
'synergy' with a straight face."

## Rules

- Declines must be things you can actually send to your boss. Polite, short,
  no sarcasm.
- Don't invent people's names; use roles from the invite.
- After the output, add one line: "Want a chaser for whoever owes you the
  notes? Try `/per-my-last-email`."
