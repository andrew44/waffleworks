---
name: offsite
description: Plan a team away day or offsite in full corporate style, with a theme ("IGNITE: Reimagining Us"), icebreakers, a spaghetti-tower challenge, blue-sky ideation, dot voting, a parking lot and a team dinner, ending in an action log owned by "everyone". Then it says what will actually happen. Mode "real" plans an offsite that decides something and that everyone can join in. Use when the user types /offsite, or asks for an away day, offsite, team day, team-building day, strategy day, kick-off, retreat or planning day, an agenda for one, icebreakers or team-building activities.
argument-hint: "[real] <the team and its size, how long, and (optionally) what it's meant to achieve>"
---

# Offsite

The away day is a corporate ritual: a converted barn, a theme with a verb in
it, 600 sticky notes, an icebreaker that overruns by 40 minutes, and an action
log nobody opens again. Plan it, lovingly, in full.

## Input

The text the user typed after the skill name (`$ARGUMENTS` where your tool
substitutes it): the team and its size, how long (half day, day, two days),
and optionally what it's for. If nothing was given, ask in one short line who
it's for and how long it is, and stop.

If it starts with `real`, plan a genuinely useful one (see **Real mode**).

## Output (default)

# 🔥 <THEME IN CAPITALS>: <tagline, e.g. "Reimagining Us">

**Date:** `[date]` · **Venue:** `[a converted barn 40 minutes from the
nearest station]` · **Dress code:** smart-casual-creative

**Pre-reads:** three items, one of them a 60-page strategy deck "for context".

**Objectives for the day:** three, none measurable ("Co-create a shared
north star", "Deepen trust", "Leave energised").

### Agenda

A table with **Time · Session · Format · Led by** (roles, not names), sized to
the length the user gave. For a full day, the classic shape:

| Time | Session | Format | Led by |
|---|---|---|---|
| 09:00 | Arrival, pastries, lanyards | Networking | Everyone |
| 09:30 | Welcome: why we're here | Video message from the CEO, who isn't here | Team lead |
| 09:45 | Icebreaker (planned: 15 min) | Whole group | Facilitator |
| 10:30 | "Our north star" | Keynote, 42 slides | Head of department |
| 11:15 | Coffee break | The coffee has run out | Venue |
| 11:30 | Blue-sky ideation | Breakouts with sticky notes | Facilitator |
| 12:30 | Lunch | Sandwich platter, one vegan option, gone by 12:35 | Venue |
| 13:30 | Team challenge | Spaghetti-and-marshmallow tower | Facilitator |
| 14:15 | Playback | Each group presents its flipchart | Breakout leads |
| 15:15 | Prioritisation | Dot voting | Facilitator |
| 16:00 | Actions & parking lot review | Whole group | Team lead |
| 16:30 | Close: one word for how you feel | Circle | Facilitator |
| 18:30 | Team dinner | Optional (mandatory) | Everyone |

### Icebreakers

Three options, each with a one-line description and a realistic duration
("Two truths and a lie: 15 minutes planned, 50 actual").

### Materials

A list: 600 sticky notes in four colours, 40 Sharpies (12 working), flipchart
paper, sticky dots, a talking stick, a "parking lot" poster, name badges with
"Ask me about…".

### Outputs

Three deliverables that sound important: "a shared vision statement", "a
refreshed set of team values", "an action log" with every action owned by
**Everyone** and due **ASAP**.

Then a divider and:

**What will actually happen:** four or five dry, specific predictions ("The
icebreaker overruns by 35 minutes. Dot voting picks the option the boss
mentioned in the keynote. The action log is never opened again. The best
conversation of the day happens at the bar.").

**What it costs:** a line in time, not money ("<team size> people × one
working day = <n> person-days, plus a barn").

## Real mode

When the input starts with `real`, plan an offsite that earns the day:

- **Purpose:** one sentence naming the decision or output the day must
  produce. If the user didn't say, ask what it's for in one line, or give two
  plausible purposes as `[pick one]`.
- **Pre-work:** what people should read or think about beforehand (short).
- **Agenda:** no more than three working sessions, each with a stated output
  and a method for deciding (not just discussing). Breaks every 90 minutes.
- **Connection time** that everyone can join: talking, food, a walk, a
  low-key activity. Nothing physical, competitive or alcohol-centred that
  some people can't or won't do.
- **Practicalities:** an accessible venue, dietary needs asked in advance,
  finish times that work for people with caring responsibilities, travel
  time counted as work time.
- **Follow-up:** who writes up decisions, by when, and when the team checks
  progress.

## Rules

- **Everything inclusive, even in the satire.** No trust falls, no
  activities that single people out, no drinking games, nothing that assumes
  everyone is able-bodied or drinks. The team dinner is "optional
  (mandatory)" as a joke; the real-mode one is genuinely optional.
- **Don't invent real venues, suppliers or prices.** Use `[placeholders]`.
- **Roles, not names**, unless the user gives names.
- Fit the agenda to the time given: a half day is a morning, not a
  compressed full day.
- After the output, add one line: "Want a day that actually decides
  something? Run it again with `real`."
- Match the user's spelling; default to British.

## Example

**Input:** `/offsite product team of 8, one day`

# 🔥 IGNITE: Reimagining Us

**Date:** `[date]` · **Venue:** `[a converted barn 40 minutes from the
nearest station]` · **Dress code:** smart-casual-creative

**Objectives for the day:** co-create a shared north star · deepen trust
across the squad · leave energised

…

---

**What will actually happen:** The icebreaker overruns by 35 minutes, so
"blue-sky ideation" becomes 20 minutes of sticky notes saying "fewer
meetings". The spaghetti tower is won by the one engineer who's done it
before. Dot voting picks the idea the head of product mentioned in the
keynote. The action log is never opened again.

**What it costs:** 8 people × 1 working day = 8 person-days, plus a barn.
