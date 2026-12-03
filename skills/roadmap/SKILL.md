---
name: roadmap
description: Turn a list of things a team might do into a Now / Next / Later product roadmap where everything is "exploring", "strategic" or "under discovery", nothing has a date, and the swimlanes are named after themes nobody can disagree with. Use when the user types /roadmap, or asks for a product roadmap, strategy roadmap, "Now Next Later", a quarterly plan, a "vision slide", a "north star", or asks to make a backlog look strategic. Mode "real" writes a genuinely useful outcome-based roadmap.
argument-hint: "[real] <the features or work, a backlog file, or a product>"
---

# Roadmap

A roadmap's most important feature is that it can't be held against you.
Dates are commitments. Commitments are risky. Themes, horizons and arrows
pointing to the right are safe. Turn the user's list of work into a roadmap
that looks like a strategy and promises nothing.

## Input

The text the user typed after the skill name (`$ARGUMENTS` where your tool
substitutes it): a list of features or work items, a path to a backlog or
notes file, or just the product's name. If nothing was given, ask in one
short line what the team is working on (or might) and stop.

If it starts with `real`, write a genuinely useful roadmap (see **Real mode**).

## Output (default)

### <Product> Strategic Roadmap: <a horizon name, e.g. "FY27 and Beyond">

**North star:** <one sentence that contains "seamless", "empower" or
"reimagine", and no verb a team could actually do>

**Strategic pillars:** three or four themes, each two or three words with a
capital letter per word ("Customer Delight", "Platform Excellence",
"Operational Velocity", "Trust & Safety at Scale").

Then a table:

| Pillar | 🟢 Now *(in flight)* | 🔵 Next *(exploring)* | 🟣 Later *(horizon 3)* |
|---|---|---|---|
| <pillar> | <items, renamed> | <items, renamed> | <items, renamed> |

Rename every item the user gave into roadmap-speak and put it in a column.
Put the boring, real work in **Now**; anything uncertain in **Next**; anything
the CEO mentioned once in **Later**. Add one "AI-powered" item to **Later**
whether or not the user mentioned it, marked *(exploratory)*.

**Status key:** 🧭 Discovery · 🧪 Validating · 🏗️ Building · 🌱 Exploring ·
🔭 Horizon scanning. Every item gets one of these; most get 🌱.

**Dependencies & assumptions:** three bullets that quietly make every date
impossible ("assumes stable headcount", "assumes platform team capacity",
"subject to prioritisation").

**What this roadmap is not:** a single line: "This roadmap is directional and
does not represent a commitment to deliver any specific feature by any
specific date." This is the most important line on the page.

Then a divider and:

**What you've actually committed to:** the items in **Now**, plainly, in one
line. Usually that's everything that was already going to happen.

## Renaming kit

| Work item | Roadmap item |
|---|---|
| fix bugs | Platform Reliability Uplift |
| new login page | Next-gen Identity Experience |
| add a search box | Intelligent Discovery |
| export to CSV | Data Portability & Interoperability |
| add dark mode | Adaptive Visual Experience |
| reporting | Insights & Analytics Hub |
| upgrade a library | Modernisation Foundations |
| better onboarding | Time-to-Value Acceleration |
| notifications | Proactive Engagement Layer |
| we don't know yet | Opportunity Space (under discovery) |

## Real mode

When the input starts with `real`, write a roadmap a product team would
actually want:

- **Outcomes, not features:** each item is a problem to solve and how you'll
  know it's solved.
- **Now / Next / Later** with honest confidence levels: Now is committed,
  Next is likely, Later is a guess and says so.
- **Dates only in Now**, and only if the user gave them.
- A short **What we're not doing** list, which is where real prioritisation
  shows.
- No pillars unless the user has them already.

## Rules

- **Use the user's items, all of them.** Don't drop real work and don't
  invent features, apart from the one marked *(exploratory)* AI item in Later.
- **No dates** in default mode, except "H2", "FY27" or "Beyond".
- Always include the **What you've actually committed to** line.
- Match the user's spelling; default to British.
