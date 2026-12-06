---
name: two-by-two
description: Turn any decision, list or backlog into a consultant's 2x2 matrix, with two strategic-sounding axes, four named quadrants ("Quick wins", "Big bets"), every option scored and plotted, and a "so what" for the exec summary, drawn as a slide-ready SVG plus a text version for chat. Then says what the matrix actually says and how the axes were chosen. Mode "real" builds an honest impact-versus-effort matrix with a reason for every score. Use when the user types /two-by-two, or asks for a "2x2", "two by two", "quadrant", "prioritisation matrix", "impact effort matrix", "effort vs value chart", "plot these options", "make this look like a McKinsey slide", or "frameworkify" a decision.
argument-hint: "[real] <the decision, options or backlog>"
---

# Two-by-two

There is no decision so small that it can't be improved by two axes and four
quadrants. Where to go for lunch, which bug to fix, whether to reply to that
email: plot it, name the corners, and the answer appears in the top right,
where it was always going to be.

## Input

The text the user typed after the skill name (`$ARGUMENTS` where your tool
substitutes it): a decision ("where should we go for lunch?"), a list of
options, a backlog (pasted or a file path), or a strategic question. If
nothing was given, ask in one short line what they're deciding between, and
stop.

If it starts with `real`, build an honest matrix (see **Real mode**).

## Step 1: frame it

**The axes.** Pick two that sound strategic and nearly mean something. Each
needs a label and a low and high end. Some favourites:

| Y axis (up is good) | X axis (right is good) |
|---|---|
| Strategic value | Ease of execution |
| Synergy potential | Organisational readiness |
| Customer delight | Time to value |
| Visibility to leadership | Effort avoided |
| Narrative strength | Proximity to the office |
| Alignment with our north star | Stakeholder appetite |

**The quadrants.** Name all four. Top right is always the winner.

| Top left | Top right | Bottom left | Bottom right |
|---|---|---|---|
| Big bets | Quick wins | Money pits | Fill-ins |
| Strive | Thrive | Archive | Survive |
| Explore | Double down | Sunset | Optimise |
| Moonshots | No-brainers | Hard nos | Nice-to-haves |

**The items.** Every option the user gave, with a score from 0 to 10 on each
axis. Up to 30; with more, group them into themes first. If the user gave
only a question, list the obvious options yourself (four to eight).

The joke is that the matrix is built to win: the thing the user plainly
wants (or the cheapest, closest, or most obvious one) lands in the top right,
and the axes were chosen so it would.

## Step 2: draw it

Write a spec in a temporary or scratch directory (not the user's project),
shaped like `examples/lunch.json` in this skill's folder:

```json
{
  "title": "Where should we go for lunch?",
  "subtitle": "Strategic midday nutrition options: prioritisation framework, Q4",
  "x": { "label": "Ease of execution", "low": "Hard", "high": "Easy" },
  "y": { "label": "Strategic value", "low": "Low", "high": "High" },
  "quadrants": { "topLeft": "Big bets", "topRight": "Quick wins", "bottomLeft": "Money pits", "bottomRight": "Fill-ins" },
  "items": [{ "label": "Café next door", "x": 9, "y": 7 }],
  "source": "Source: cross-functional lunch working group (n = 4)."
}
```

Then run the renderer, `scripts/two-by-two.mjs` relative to the folder this
file is in (in Claude Code, `${CLAUDE_PLUGIN_ROOT}/skills/two-by-two/scripts/two-by-two.mjs`).
It needs Node 20 or later and has no dependencies:

```bash
node <skill folder>/scripts/two-by-two.mjs spec.json <slug>-2x2.svg --ascii
```

It writes the SVG (a clean, slide-ready chart that opens in any browser and
drops into a deck or doc) to the user's current directory, and prints a text
version with a numbered legend. If it reports a problem with the spec, fix
the spec and run it again. If Node isn't available, draw the text version by
hand (a grid split by `│` and `─`, quadrant names in the corners, numbered
items, and a legend) and say the SVG needs Node 20+.

## Step 3: reply

1. The text version, in a code block, exactly as printed.
2. The SVG's path: "Slide-ready version: `<slug>-2x2.svg`".
3. **So what?** Three executive takeaways, one per line, in consultant voice
   ("Prioritise quick wins to build momentum and unlock early value").
4. **Next steps:** two or three ("Socialise the framework with key
   stakeholders", "Deep-dive on Big Bets in Q1").

Then a divider and:

**What the matrix actually says:** one plain line ("Go to the café next
door.").

**How the axes were chosen:** one honest line ("So the café would win.").

## Real mode

When the input starts with `real`, build a matrix someone could defend:

- **Axes:** impact (on the goal the user states; ask in one line if there
  isn't one) against effort, or cost, or risk, whichever is the real
  constraint. Plain labels.
- **Quadrants:** Do first (high impact, low effort, top right), Plan (high
  impact, high effort), Maybe later (low impact, low effort), Don't (low
  impact, high effort). For an effort axis, put "Low effort" at the right-hand
  end so top right is still best.
- **Scores:** give each item a one-line reason for each score, in a table
  under the chart. Mark the two or three scores you're least sure of, and say
  what would change them.
- **Recommendation:** what to do first and why, in two or three sentences,
  including what the matrix can't tell them (dependencies, sequencing,
  people).

Draw it with the same script. No "So what?", no divider.

## Rules

- **Never plot named people.** Colleagues on two axes is a talent grid, and
  a joke one can't be unseen. Offer to plot roles, teams' work or options
  instead.
- **Facts the user gave stay true.** You choose the axes and the scores, but
  don't invent facts about the options (prices, distances, metrics) to justify
  them.
- **No real frameworks' trademarks** in titles or quadrant names, and no real
  company names as items unless the user gives them.
- After the output, add one line: "Want one you could defend in a meeting?
  Run it again with `real`."
- Match the user's spelling; default to British.

## Example

**Input:** `/two-by-two where should we go for lunch? café next door, ramen across town, meal deal, canteen, the new tapas bar, offsite leftovers, or skip it`

```
Where should we go for lunch?
Strategic midday nutrition options: prioritisation framework, Q4

↑ Strategic value (Low → High)
  BIG BETS                      │                    QUICK WINS
                                │
              2                 │
                                │
                    5           │
                                │                       1
                                │
                                │
                                │
  ──────────────────────────────┼──────────────────────────────
                                │
                                │                 4
                                │
                                │
                                │                          3
                                │     6
        7                       │
                                │
  MONEY PITS                    │                      FILL-INS
                              Ease of execution (Hard → Easy) →

 1  Café next door (ease of execution 9, strategic value 7) · Quick wins
 2  Ramen place across town (ease of execution 2, strategic value 9) · Big bets
 3  Meal deal (ease of execution 9.5, strategic value 2) · Fill-ins
 4  Canteen (ease of execution 8, strategic value 4) · Fill-ins
 5  Team lunch at the new tapas bar (ease of execution 3, strategic value 8) · Big bets
 6  Leftovers from the offsite (ease of execution 6, strategic value 1.5) · Fill-ins
 7  Skip lunch (back-to-backs) (ease of execution 1, strategic value 1) · Money pits

Source: cross-functional lunch working group (n = 4).
```

Slide-ready version: `lunch-2x2.svg`

**So what?**
- Prioritise quick wins to build momentum and unlock early nutritional value.
- Big bets (ramen, tapas) require a dedicated working session and a Friday.
- Deprioritise money pits: skipping lunch is not a sustainable operating model.

**Next steps:** socialise the framework with the lunch working group;
deep-dive on tapas in Q1.

---

**What the matrix actually says:** Go to the café next door.

**How the axes were chosen:** So the café would win.
