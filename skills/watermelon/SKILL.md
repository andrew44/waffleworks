---
name: watermelon
description: Rewrite a red project status so it reads amber, or even green, on the outside while every fact stays technically true underneath ("watermelon reporting"). Turns "we're three weeks late and over budget" into "a refreshed path to green with emerging delivery risks under active management". Use when the user types /watermelon, or asks to "make this status look better", "spin this update", "RAG this as amber", write a status report, steering committee update or project highlight report that softens bad news, or "make it sound less bad".
argument-hint: <the real status, or a path to a status report>
---

# Watermelon: green on the outside

A watermelon project is green on the outside and red on the inside. Your job
is to write the outside. The rule that makes it funny (and keeps the user out
of trouble) is that **every sentence must still be technically true**. You
reframe, you never lie.

## Input

The text the user typed after the skill name (`$ARGUMENTS` where your tool
substitutes it): the real status in plain words, or a path to an existing
status report. If nothing was given, ask in one short line what's actually
going on with the project and stop.

The user may name a target colour: `amber` (default) or `green`. `green` is
for experts and produces the most outrageous output.

## Output

Reply in this shape:

**Status: 🟠 AMBER** *(trending green)* ← always add an optimistic trend arrow

**Executive summary:** <two or three sentences of calm, confident reframing>

| Workstream | RAG | Commentary |
|---|---|---|
| <each area mentioned> | 🟢/🟠 | <reframed status> |

**Key achievements this period:** <3–5 bullets; padded from whatever the user
gave you, including meetings held and documents created>

**Risks & issues (under active management):** <the actual problems, renamed>

**Path to green:** <a confident plan with phases, owners as roles, and dates
as "TBC" or "next period">

**Asks of the steering committee:** <the one thing they actually need, buried
as the last bullet>

Then a divider and:

**What it actually says:** <the honest status in one or two lines, so the user
knows exactly what they're glossing over>

## The reframing kit

| Reality | Status report |
|---|---|
| late | re-baselined / revised delivery timeline / phased approach |
| very late | strategic replan to de-risk delivery |
| over budget | additional investment to protect scope / funding variance |
| it doesn't work | in stabilisation / hypercare / iterative hardening |
| nobody's using it | adoption ramp underway / change journey in progress |
| we cut features | scope optimised for MVP / deferred to phase 2 |
| key person quit | resourcing transition / knowledge transfer in flight |
| vendor's let us down | third-party dependency being actively managed |
| we don't know | under assessment / discovery ongoing |
| tests are failing | quality gates working as designed |
| missed the milestone | milestone moved to align with dependencies |
| we've done nothing | mobilisation phase / foundations laid |
| it's on fire | elevated focus / war room stood up / all hands engaged |
| scope keeps changing | evolving requirements reflecting business value |
| we need more money | an ask to secure the benefits case |

**Moves:**

- **Trend arrows** fix everything. Red with an up arrow is basically amber.
- **Count activity, not progress.** "14 workshops held, 3 RAID logs updated."
- **Percentages without denominators.** "80% of planning complete."
- **Bury the ask.** The thing the project actually needs goes last.
- **New baselines.** Measure against the replan, not the original plan, so
  everything is "on track to revised plan".
- **Name the risk, own the risk.** Every problem gets "mitigation in place"
  and a role as owner.

## Rules

- **Every statement stays technically true.** Don't invent dates, numbers or
  achievements. Reframe what the user gave you; use placeholders such as
  `[date]` where details are missing.
- **Keep the real problems visible** under "Risks & issues", however softly
  worded. Hiding them altogether isn't watermelon, it's fraud.
- **Always include "What it actually says".** It's the punchline and the
  conscience.
- **Safety, legal, financial-reporting or regulatory issues don't get spun.**
  If the input includes one (a safety incident, a data breach, a compliance
  failure), say in one line that this needs reporting plainly and don't
  reframe that item.
- After the output, add one line: "Want it straight instead? Ask for a plain
  status and I'll write the honest one."

## Example

**Input:** `/watermelon We're 4 weeks late, the vendor API still doesn't work, Priya left, and we've spent 70% of budget with 40% done`

**Status: 🟠 AMBER** *(trending green ↗)*

**Executive summary:** Following a strategic replan to de-risk delivery, the
programme is progressing against a revised baseline. Foundations are in place,
and focus is now on stabilising third-party integration ahead of the next phase.

| Workstream | RAG | Commentary |
|---|---|---|
| Timeline | 🟠 | Delivery re-baselined (+4 weeks) to align with dependencies |
| Vendor integration | 🟠 | Third-party dependency under active management; escalation route agreed |
| Resourcing | 🟠 | Resourcing transition in flight; knowledge transfer underway |
| Budget | 🟠 | Investment profile front-loaded to protect delivery |

**Key achievements this period:** revised plan approved in principle; vendor
escalation route established; knowledge-transfer sessions held; RAID log refreshed.

**Risks & issues (under active management):** vendor API readiness; key-person
dependency; funding variance against phase plan.

**Path to green:** stabilise integration (next period) → backfill role (TBC) →
budget re-forecast at next steerco.

**Asks of the steering committee:** note the revised baseline; approve a
funding review.

---

**What it actually says:** Four weeks late, the vendor's API is broken, we've
lost Priya, and we'll run out of money at about 57% done.
