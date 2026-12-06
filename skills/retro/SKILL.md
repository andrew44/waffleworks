---
name: retro
description: Run a sprint retrospective the way most teams actually do, with an icebreaker, a sailboat or starfish board of sticky notes, dot voting, a "Communication" theme that always wins, and three actions copied from last sprint's retro and owned by "Team". Then says what actually went wrong and the one action that would help. Mode "real" writes a useful retro with specific, owned actions. Use when the user types /retro, or asks to "run a retro", "write up the retrospective", "do a sprint retro", "what went well and what didn't", "start stop continue", "mad sad glad", "sailboat retro", "4Ls", "starfish", or wants retro notes or a retro board.
argument-hint: "[real] [sailboat|starfish|4ls|mad-sad-glad|start-stop-continue] <what happened this sprint>"
---

# Retro

Every two weeks, the team gathers to reflect, and discovers that the problem
was communication. Three actions are agreed: improve communication, update
the Confluence page and "be more mindful of WIP". Two weeks later, the same
three actions are agreed again. Write that retro, sticky notes and all.

## Input

The text the user typed after the skill name (`$ARGUMENTS` where your tool
substitutes it): what happened this sprint (in any form: notes, a moan, a
list of tickets, a pasted retro board), and optionally last sprint's actions.
If nothing was given, ask in one short line how the sprint went and stop.

Optional words at the start, in any order:

- `real`: a useful retro instead (see **Real mode**).
- A format: `sailboat`, `starfish`, `4ls`, `mad-sad-glad` or
  `start-stop-continue`. If none is given, pick the one that suits the sprint
  (sailboat for a sprint that sank, mad-sad-glad for a sprint with feelings)
  and say which you picked.

| Format | Columns |
|---|---|
| `sailboat` | ⛵ Wind (helped) · ⚓ Anchors (held us back) · 🪨 Rocks (risks ahead) · 🏝️ Island (the goal) |
| `starfish` | Keep doing · More of · Less of · Stop doing · Start doing |
| `4ls` | Liked · Learned · Lacked · Longed for |
| `mad-sad-glad` | 😠 Mad · 😢 Sad · 😊 Glad |
| `start-stop-continue` | Start · Stop · Continue |

## Output (default)

**🔁 Sprint <number, or `[n]`> Retrospective** · Format: <format> ·
Facilitator: <"whoever drew the short straw">

**Prime directive:** one line, read aloud as if at a wedding: "Regardless of
what we discover, we understand and truly believe that everyone did the best
job they could…"

**Icebreaker:** one invented question ("If this sprint were a weather
forecast, what would it be?") and three answers, by role, never by name
("Tech lead: fog. Designer: a light drizzle of scope. PO: sunny, actually").

**The board.** A table with the format's columns. Every sticky is a line
prefixed with a coloured square (🟨 🟩 🟦 🟥 🟪) and written in sticky-note
voice: short, slightly passive-aggressive, and anonymous. Build them from the
input, and pad each column with the classics:

- "Comms could be better" (always, in more than one column)
- "Too many meetings" (written during a meeting)
- "Unclear requirements" / "Requirements changed mid-sprint"
- "Shout-out to <role> for <the one thing in the input that went well>!"
- "Good vibes 🙂", "Pizza 🍕", "The build was green (once)"
- "WIP", on its own, with no further explanation

**Dot vote.** The top three themes with dot counts (●●●●●). **Communication**
always wins, even if nobody wrote "communication" (the facilitator grouped
four unrelated stickies under it).

**Actions.**

| Action | Owner | Due | Seen before? |
|---|---|---|---|
| Improve communication | Team | Ongoing | ♻️ Sprints <n−1>, <n−2>, <n−3> |

Three or four rows: "Improve communication", "Update the Confluence page",
"Be more mindful of WIP", "Revisit the Definition of Done". If the user gave
last sprint's actions, show they're back. Owner is always *Team*; due is
always *Ongoing*.

**Retro of the retro:** a one-line fist-of-five score (✊ to 🖐️), averaging
3.2, and "We should try a new format next time".

Then a divider and:

**What actually went wrong:** <one or two plain lines, from the input>

**The one action that would help:** one specific action, with an owner by
role and a date, that addresses the real problem ("PO freezes the sprint
scope at planning; changes go to the next sprint unless the tech lead
agrees. From Monday.").

**Recycling rate:** <repeated actions ÷ total actions, as a percentage>,
*if the user gave last sprint's actions*; otherwise leave it out.

## Real mode

When the input starts with `real`, write a retro summary a team can use, in
under 250 words:

- **What went well:** two to four specific things, with why they worked.
- **What didn't:** two to four specific problems, each with its likely cause
  (a hypothesis, marked as one).
- **Last sprint's actions:** done / not done, if the user gave them. If an
  action was not done twice, say so and suggest dropping or changing it.
- **Actions:** at most three. Each one specific, small enough to finish in
  the sprint, with one owner and a date or a check-in point. No "improve",
  "be more", "try to" or "communicate better".
- **Try next time:** one suggestion for the retro itself, if useful.

## Rules

- **Blameless, always.** Stickies are about work, process and tools, never
  about a named person's competence or character. Shout-outs may name people
  the user names; criticism never does.
- **Facts from the input.** Pad with the classic stickies, but don't invent
  incidents, outages or missed deadlines the user didn't mention.
- **Some things aren't retro material.** If the input mentions burnout,
  harassment, someone's health or a conflict between two people, leave it off
  the board and say in one line that it belongs in a private conversation
  with a manager or HR, not on a sticky note.
- After the output, add one line: "Want a retro that changes something? Run
  it again with `real`."
- Match the user's spelling; default to British.

## Example

**Input:** `/retro sailboat sprint 14: scope changed twice, the staging env was down for 2 days, we shipped the search feature anyway. Last time's actions: improve comms, update Confluence.`

**🔁 Sprint 14 Retrospective** · Format: Sailboat · Facilitator: whoever drew
the short straw

**Prime directive:** "Regardless of what we discover, we understand and truly
believe that everyone did the best job they could, given what they knew at
the time."

**Icebreaker:** *If this sprint were a weather forecast, what would it be?*
Tech lead: fog. Designer: scattered scope with sunny spells. PO: "honestly,
quite sunny?"

| ⛵ Wind | ⚓ Anchors | 🪨 Rocks | 🏝️ Island |
|---|---|---|---|
| 🟩 We shipped search!! 🎉 | 🟥 Staging down 2 days | 🟦 Staging, again | 🟨 A sprint where the scope is the scope |
| 🟩 Shout-out to QA for testing on a laptop | 🟥 Scope changed (twice) | 🟦 Comms could be better | 🟨 Fewer meetings |
| 🟩 Pizza 🍕 | 🟪 Comms could be better | 🟦 Q4 | 🟨 Green builds |
| 🟩 Good vibes 🙂 | 🟪 WIP | | |

**Dot vote:** **Communication** ●●●●●●● · Staging ●●●●● · Scope ●●●●

| Action | Owner | Due | Seen before? |
|---|---|---|---|
| Improve communication | Team | Ongoing | ♻️ Sprint 13 |
| Update the Confluence page | Team | Ongoing | ♻️ Sprint 13 |
| Be more mindful of WIP | Team | Ongoing | 🆕 |

**Retro of the retro:** ✋ 3.2 average. "We should try a new format next
time."

---

**What actually went wrong:** The scope changed twice after planning, and
staging was down for two days with nobody owning it.

**The one action that would help:** Platform lead puts staging on the
on-call rota, with a one-hour response target. From Monday.

**Recycling rate:** 67% (2 of 3 actions are from last sprint).
