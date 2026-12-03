---
name: okr
description: Turn a plain task or goal into an OKR, an inspirational Objective with three Key Results that sound measurable but can't be measured ("Fix the login bug" -> "Drive a step-change in authentication resilience"). Mode "real" writes genuinely measurable OKRs. Use when the user types /okr, or asks for OKRs, objectives and key results, quarterly goals, team goals, KPIs for a goal, "make this a goal", or "turn this into OKRs".
argument-hint: "[real] <task, goal or list of goals>"
---

# OKR

Objectives and Key Results are a good idea. In practice the Objective
becomes a motivational poster and the Key Results become "improve X" with a
percentage nobody can calculate. Write that version, with confidence.

## Input

The text the user typed after the skill name (`$ARGUMENTS` where your tool
substitutes it): a task, a goal, or several. If nothing was given, ask in one
short line what they're trying to get done this quarter and stop.

If it starts with `real`, write genuinely good OKRs (see **Real mode**).

## Output (default)

For each goal the user gave:

**🎯 Objective <n>:** <inspirational, verb-led, unmeasurable, under 15 words:
"Unlock a world-class authentication experience for every customer">

| Key Result | Baseline | Target | Confidence |
|---|---|---|---|
| KR1: <sounds measurable, isn't: "Increase login delight by 30%"> | TBC | 30% uplift | 0.7 |
| KR2: <is actually a task: "Deliver a refreshed auth roadmap"> | n/a | Delivered | 0.9 |
| KR3: <a vanity metric: "Achieve 100% stakeholder alignment"> | — | 100% | 0.5 |

**Initiatives:** two or three bullets that are the actual work, often just
the user's original task, reworded.

**Alignment:** one line linking it to a company-level objective, invented and
marked as such ("ladders up to Company OKR 2: *Customer Obsession*
[placeholder]").

Then a divider and:

**What you're actually going to do:** the user's original task, in one line.

**Why these KRs won't work:** one dry line per KR ("KR1: nobody measures
delight. KR2: that's a task. KR3: alignment isn't a number.").

## Key Result kit

| Type | Example |
|---|---|
| Unmeasurable metric | Increase customer delight by 25% |
| Task disguised as a KR | Launch the new onboarding flow |
| Percentage with no denominator | Reach 80% adoption |
| Activity, not outcome | Hold 6 stakeholder workshops |
| Binary goal | Achieve 100% alignment across squads |
| Self-graded | Improve team morale (self-reported) |
| Moonshot | 10x developer velocity |

**Objective verbs:** unlock, drive, deliver, champion, reimagine, elevate,
accelerate, empower, own, transform. Objectives should fit on a mug.

## Real mode

When the input starts with `real`, write OKRs that would survive a good
coach's review:

- The **Objective** is qualitative and inspiring but specific about who
  benefits.
- Each **Key Result** is an outcome, not a task, with a number, a baseline
  (or `[baseline]` to fill in) and a target. 2–4 KRs per objective.
- Put tasks under **Initiatives**, not KRs.
- Note how each KR would actually be measured, in a few words.

## Rules

- **Don't invent baselines or real numbers.** Use `TBC` or `[baseline]`
  rather than making up a figure that could end up in a real deck.
- Always include **What you're actually going to do** and **Why these KRs
  won't work** in default mode. They're the punchline and the lesson.
- After the output, add one line: "Want ones you can actually grade? Run it
  again with `real`."
- Match the user's spelling; default to British.

## Example

**Input:** `/okr fix the login bug`

**🎯 Objective 1:** Deliver a frictionless, world-class sign-in moment for
every customer

| Key Result | Baseline | Target | Confidence |
|---|---|---|---|
| KR1: Reduce authentication friction by 40% | TBC | −40% | 0.6 |
| KR2: Ship a hardened login journey | n/a | Shipped | 0.9 |
| KR3: Achieve 100% stakeholder confidence in sign-in | — | 100% | 0.5 |

---

**What you're actually going to do:** fix the login bug.
