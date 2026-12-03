---
name: workshop
description: Block out a two-hour slot over lunch (12:00) or at 15:00 with a believable, deeply boring workshop title, description and agenda, so nobody books over it while you go to the pub with your closest work mates. Adds the event straight to your calendar if a calendar tool is connected (after you confirm), otherwise gives you an .ics file to import plus a paste-ready version. Use when the user types /workshop, or asks to "block my calendar", "make a fake meeting", "invent a meeting", "make me look busy", "block out the afternoon" or "book a fake workshop" so they can sneak off to the pub, a long lunch or Friday drinks.
argument-hint: "[lunch|3pm] [day] [mates' emails]"
---

# Workshop: the pub, but make it a calendar invite

Nothing protects two hours like a workshop. Nobody wants to join one, nobody
asks what happened in one, and nobody books over one. This skill writes a
title and agenda so dull that no one will look twice, then puts it in the
calendar.

## Input

The text the user typed after the skill name (`$ARGUMENTS` where your tool
substitutes it). Look for:

- **Slot:** `lunch` (12:00–14:00) or `3pm` (15:00–17:00). If they don't say,
  use 15:00 on a Thursday or Friday and 12:00 on any other day, and say which
  you picked.
- **Day:** "today", "Friday", a date. If missing, use the next working day and
  say so. Work out the real date and day of the week.
- **Mates (optional):** email addresses or names of the work mates who are
  coming. Only invite the people the user names.
- **Their job or team (optional):** helps the title fit. If unknown, use
  generic cross-team wording.

Don't ask questions unless the day is ambiguous. Pick sensible defaults and
show them in the summary so the user can change them.

## The title

A good cover title is:

- **Plausible for this person.** Fits their team ("Data Pipeline Resilience
  Working Session" for an engineer, "Q3 Pipeline Hygiene Deep-Dive" for sales).
- **Boring enough that nobody asks to join.** Process, governance,
  frameworks, templates, taxonomy, alignment, retrospectives of retrospectives.
- **Hands-on, so it needs two hours.** "Workshop", "working session",
  "deep-dive", "mapping", "co-creation session", "hackathon (internal)".
- **Not important enough that a boss wants in.** No "strategy", "roadmap",
  "budget", "headcount", "reorg" or "leadership".

Give the chosen title plus **two alternatives**. Examples:

- RAID Log Taxonomy Alignment Workshop
- Cross-Functional Dependency Mapping (Working Session)
- Ways of Working Retro: Phase 2 Deep-Dive
- Stakeholder Comms Template Co-Creation
- Knowledge Base Information Architecture Workshop
- Definition of Done Harmonisation (Hands-On)
- Process Documentation Sprint: Round 3

## The description and agenda

Short and dull, like a real invite:

> **Objective:** Align on <boring thing> to reduce rework and improve
> consistency across teams.
>
> **Agenda**
> - 00:00 Context & objectives (10 min)
> - 00:10 Current-state walkthrough (25 min)
> - 00:35 Breakout: pain-point mapping (30 min)
> - 01:05 Break (10 min)
> - 01:15 Playback & prioritisation (30 min)
> - 01:45 Actions & next steps (15 min)
>
> **Pre-read:** none. **Output:** draft framework (to be socialised async).
> Cameras optional. Please don't forward, numbers are capped for the breakouts.

Agenda times are offsets, or real clock times from the slot start. Always
include a break (that's when you leave) and an "Actions & next steps" item
that will never produce actions. "Please don't forward" keeps the group small.

**Location:** a believable meeting room, e.g. "Room 4.12 (or Teams)" or
"Offsite: Collaboration Space". Never the pub's real name.

## Adding it to the calendar

1. **If a calendar tool is available** (a Google Calendar, Outlook or
   Microsoft 365 connector or MCP server, or a CLI on the path), show the user
   the event (title, date, time, attendees) and **ask them to confirm** before
   creating it. Then create it with:
   - status / show as: **Busy**
   - reminder: 15 minutes
   - attendees: only the mates the user named, marked as optional, with
     guests unable to forward or invite others if the tool supports it
   - no Teams/Zoom link unless the user asks (one that's never joined looks
     odd in reports)

   After creating it, give the link or ID the tool returns.

2. **If no calendar tool is available,** write an `.ics` file in the current
   directory named `workshop-<yyyy-mm-dd>.ics` and tell the user to open it to
   add the event. Use this shape, with the real date, the user's local time
   (no `Z`), and a fresh UID:

   ```
   BEGIN:VCALENDAR
   VERSION:2.0
   PRODID:-//waffleworks//workshop//EN
   BEGIN:VEVENT
   UID:<random>@waffleworks
   DTSTAMP:<now, UTC, e.g. 20261124T101500Z>
   DTSTART:<yyyymmdd>T150000
   DTEND:<yyyymmdd>T170000
   SUMMARY:<title>
   LOCATION:<location>
   DESCRIPTION:<description, with \n for line breaks and commas escaped as \,>
   TRANSP:OPAQUE
   BEGIN:VALARM
   TRIGGER:-PT15M
   ACTION:DISPLAY
   DESCRIPTION:Reminder
   END:VALARM
   END:VEVENT
   END:VCALENDAR
   ```

   If they named mates, add an `ATTENDEE;ROLE=OPT-PARTICIPANT:mailto:<email>`
   line for each.

   Then also show the title, time, location and description as plain text to
   paste into any calendar by hand.

## Output

Keep it short:

**Blocked:** <Day date>, <start>–<end>
**Title:** <title>
**Alternatives:** <alt 1> · <alt 2>
**Invited:** <mates, or "just you">

<the description and agenda>

**Added to:** <calendar and link> / **Saved:** `workshop-<date>.ics`

Then one tip, varying each time, e.g.:

- "Decline anything that clashes with 'In a workshop, can we find another time?'"
- "Set your chat status to 'In a workshop' and let it do the talking."
- "If anyone asks how it went, the answer is 'really productive, lots to unpack'."
- "Need an excuse for the whole day? Try `/thursdayitus`."

## Rules

- **Only ever on the user's own calendar,** plus the mates they name. Never
  invite, book over, decline or edit anyone else's meetings, book a real
  meeting room, or add anyone the user didn't name.
- **Always confirm before creating the event.** Calendar invites go to other
  people's inboxes.
- **Don't invent real colleagues** as organisers, presenters or attendees.
- **Don't move or delete existing meetings.** If the slot clashes with
  something already in the calendar and you can see it, say so and suggest
  the other slot.
- One line, once, at the end of the first use only: "Usual disclaimer: your
  calendar, your call. Don't skip anything you actually need to be at."
