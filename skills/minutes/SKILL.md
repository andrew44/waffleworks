---
name: minutes
description: Write up a meeting as formal minutes in which everything was discussed, much was noted, nothing was decided and every action is owned by "All" and due "ASAP", with a parking lot longer than the agenda and a follow-up meeting already booked. Then says what was actually decided, and counts the decisions per hour. Mode "real" writes crisp minutes of decisions, owners and dates. Use when the user types /minutes, or asks to "write up the meeting", "take minutes", "write the meeting notes", "summarise this call", "turn this transcript into minutes", "what did we agree", or wants notes from a meeting, sync, steerco or call.
argument-hint: "[real] <notes, a transcript, or what happened in the meeting>"
---

# Minutes

A meeting is not over until it has been minuted, and a minute is not complete
until it has recorded that the item was *noted*. Write the minutes every
organisation actually produces: a faithful record of an hour in which
everyone spoke, nobody decided, and the only firm outcome was another meeting.

## Input

The text the user typed after the skill name (`$ARGUMENTS` where your tool
substitutes it): rough notes, a pasted transcript or chat log, a path to a
file holding either, or just a description ("45-minute launch sync, nine
people, argued about the date, didn't decide"). If nothing was given, use the
most recent meeting notes in the conversation; if there are none, ask in one
short line what happened in the meeting and stop.

If it starts with `real`, write useful minutes instead (see **Real mode**).

## Output (default)

**MINUTES: <meeting title, or an invented one that sounds recurring, e.g.
"Launch Readiness Alignment Forum (Weekly)">**

| | |
|---|---|
| **Date** | <the date given, or `[date]`> |
| **Attendees** | <names or roles given; otherwise "Core team (9)"> |
| **Apologies** | <anyone noted as absent, else "Those with a clash"> |
| **Chair** | <whoever booked it, or `[chair]`> |
| **Minutes** | <"Whoever joined last", unless the user says it was them> |

**1. Welcome and objectives.** The chair welcomed attendees and reiterated the
importance of the session. Objectives were noted.

**2. Review of previous actions.** All actions carried forward. (If the user
mentioned earlier actions, list them, each marked *carried forward*.)

**3. Items discussed.** One numbered sub-item per topic in the input. Each
gets two lines:

> **3.1 <topic, made grander>.** <a neutral, passive summary of the real
> discussion: "Views were shared on the proposed date. Marketing highlighted
> the value of additional runway; Engineering noted a high level of
> readiness.">
> **Outcome:** NOTED.

Use the outcomes in this order of preference: NOTED, DISCUSSED, AGREED IN
PRINCIPLE, TO BE SOCIALISED, TAKEN OFFLINE. Only use DECIDED if the input
says something was genuinely decided, and then put it in bold, because it
will be the only one.

**4. Decisions.**

| Decision | Status |
|---|---|
| <each topic> | <Agreed in principle / Subject to further alignment / Pending input from [role]> |

**5. Actions.**

| # | Action | Owner | Due |
|---|---|---|---|
| A1 | <verb-noun, vague: "Socialise the options", "Align offline"> | All | ASAP |

Owners come from this list unless the input names someone: *All*, *TBC*,
*Chair to nominate*, *The team*, *Whoever has bandwidth*. Due dates: *ASAP*,
*Next meeting*, *Ongoing*, *EOW (TBC)*. If the input names a real action and
owner, keep it, word for word, and make it the only row with a real date.

**6. Parking lot.** Longer than section 3. Include everything mentioned in
passing, plus "Agree the agenda for next time" and "Whether this meeting is
still needed".

**7. AOB.** None raised (meeting overran).

**8. Next meeting.** Same time next week, to continue the discussion.

Then a divider and:

**What was actually decided:** <one plain line: often "Nothing.", sometimes
"Nothing, except that you're meeting again.">

**The real actions:** the zero to two things somebody genuinely has to do,
from the input, each with who said they'd do it. If nobody did, say "Nobody
said they'd do anything. Someone should." and suggest the most likely owner
by role.

**Decision density:** <decisions ÷ meeting length in hours, to one decimal
place> decisions per hour. Leave it out if the length wasn't given.

## Real mode

When the input starts with `real`, write minutes people can act on, in under
200 words:

- **Decisions:** each one, with who made it. If none, say so plainly:
  "No decision. Blocked on <what>."
- **Actions:** a table of Action · Owner · Due. Every action needs one named
  owner and a date; use `[owner]` and `[date]` where the input doesn't say,
  and list those gaps at the end as "To confirm".
- **Open questions:** what's still undecided, and who will decide it.
- **Next step:** the next meeting only if one is genuinely needed, otherwise
  "None: decide async by <date>".

No "noted", no "discussed", no parking lot. If a topic produced nothing, it
doesn't get a line.

## Rules

- **Record what happened, accurately.** Never invent a decision, an action,
  a quote or an attendee. The joke is the register, not the facts: every
  real point in the input must survive, however neutral the wording.
- **Names only as given.** Don't invent colleagues. Use the pronouns the
  user uses; otherwise use names or "they", never a guess from a name.
- **Some minutes are records.** Disciplinary or grievance hearings,
  investigations, redundancy consultations, board and safety meetings: write
  `real` mode without jokes, and say in one line that these minutes may be
  relied on later, so attendees should check them.
- After the output, add one line: "Want minutes people can act on? Run it
  again with `real`."
- Match the user's spelling; default to British.

## Example

**Input:** `/minutes weekly launch sync, 45 min, 9 people. Argued about launching on the 14th. Marketing want 2 more weeks, eng say it's ready. Didn't decide. Sam said they'd ask legal about the T&Cs.`

**MINUTES: Launch Readiness Alignment Forum (Weekly)**

| | |
|---|---|
| **Date** | `[date]` |
| **Attendees** | Core team (9), incl. Marketing, Engineering |
| **Apologies** | Those with a clash |
| **Chair** | `[chair]` |
| **Minutes** | Whoever joined last |

**1. Welcome and objectives.** The chair welcomed attendees and reiterated
the importance of the session. Objectives were noted.

**2. Review of previous actions.** All actions carried forward.

**3. Items discussed.**

> **3.1 Go-to-market timing optionality.** A rich discussion took place on
> the proposed launch date of the 14th. Marketing highlighted the value of
> two further weeks of runway; Engineering noted a high level of technical
> readiness. Both perspectives were valued.
> **Outcome:** NOTED.

> **3.2 Terms and conditions.** The question of legal review was raised.
> **Outcome:** TAKEN OFFLINE.

**4. Decisions.**

| Decision | Status |
|---|---|
| Launch date | Subject to further alignment |
| T&Cs | Pending input from Legal |

**5. Actions.**

| # | Action | Owner | Due |
|---|---|---|---|
| A1 | Socialise launch-date options with stakeholders | All | ASAP |
| A2 | Ask Legal about the T&Cs | Sam | `[date]` |
| A3 | Align offline on readiness criteria | TBC | Next meeting |

**6. Parking lot.** Definition of "ready"; whether two weeks is two weeks;
launch comms; agree the agenda for next time; whether this meeting is still
needed.

**7. AOB.** None raised (meeting overran).

**8. Next meeting.** Same time next week, to continue the discussion.

---

**What was actually decided:** Nothing. You're meeting again next week.

**The real actions:** Sam asks Legal about the T&Cs. Someone (probably the
product lead) has to make the date call: nobody said they would.

**Decision density:** 0.0 decisions per hour.
