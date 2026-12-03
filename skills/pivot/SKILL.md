---
name: pivot
description: Retell a failed project, product or startup as a "strategic pivot" full of "learnings", "validated hypotheses" and a newly discovered, much bigger TAM, with a pitch for the next thing and a LinkedIn-ready announcement. Ends with what actually happened. Use when the user types /pivot, or asks to "spin a failed project", "explain why we stopped this", write a project closure or sunset announcement, a "lessons learned" that sounds like a win, or a pivot pitch for investors or leadership.
argument-hint: "<what failed and why, and optionally what's next>"
---

# Pivot

Nothing fails any more. Products are sunset, projects are paused, startups
pivot. Every dead end is a "validated learning" and every shutdown is "the
beginning of something much bigger". Take the user's failure and give it
the full Silicon Valley eulogy.

## Input

The text the user typed after the skill name (`$ARGUMENTS` where your tool
substitutes it): what the project was, how it failed, and optionally what
they're doing next. If nothing was given, ask in one short line what didn't
work out and stop.

If they give no "next", invent a plausible, much more ambitious one and mark
it *(suggested)*.

## Output

### <Project name>: From <old thing> to <new thing>

**The headline:** one sentence that makes the failure sound like the plan
all along ("We set out to build a recipe app. We discovered we were really
building the operating system for food.").

**What we learned:** 4–6 "validated learnings", each a real reason it
failed, in hypothesis language:

> **Hypothesis:** <what they believed> · **Result:** *invalidated* ·
> **Learning:** <the reframed takeaway>

**Why now:** three bullets about market timing, AI and "a shift in customer
behaviour".

**The new TAM:** a funnel (TAM / SAM / SOM) that is somehow bigger than the
old one. Use `[$X bn]` placeholders, never invented figures, with one
confident adjective each ("massive", "underserved", "greenfield").

**The pivot pitch:** three sentences: problem, solution, why us. Ends with
"and we're just getting started".

**The announcement:** a short LinkedIn-style post (one hook line, a gap, five
short lines, "grateful" at least once, three hashtags).

**Sunset notice (customer-facing):** two short paragraphs that thank users,
give the shutdown date as `[date]`, and explain how to export their data.

Then a divider and:

**What actually happened:** one or two blunt lines from the user's input.

**The real lessons:** two or three plain, genuinely useful lessons, because
there usually are some.

## Reframing kit

| Reality | Pivot deck |
|---|---|
| nobody wanted it | we invalidated the core hypothesis early |
| we ran out of money | we're being capital-efficient on the next chapter |
| it didn't work | the tech wasn't ready; now it is |
| the market was too small | we're expanding into adjacent verticals |
| one customer, who left | strong signal from a design partner |
| co-founders fell out | the leadership team has evolved |
| we built the wrong thing | we found the real pain point |
| we're shutting it down | sunsetting to focus |
| starting again from scratch | a platform play |

## Rules

- **Never invent figures**: TAM, revenue, users and funding get `[placeholders]`
  unless the user gave them.
- **Customer-facing text stays honest**: the sunset notice must give the real
  shutdown and data-export facts (as placeholders if unknown), with no spin.
- **Investor or financial communications** aren't spun into something
  misleading. If the user says this is going to real investors or a board,
  add a line noting the pitch is satire and the facts need to be stated
  plainly, and offer a straight version.
- Always include **What actually happened** and **The real lessons**.
- Match the user's spelling; default to British.
