---
name: business-case
description: Turn a small, obvious request ("I need a second monitor", "can we get pizza for the team", "I want to go to a conference") into a full corporate business case, with a programme name, strategic alignment, an options appraisal, a financial case, a risk register and the ask, then say what you're actually asking for. Mode "real" writes a one-page, honest case a budget holder would sign. Use when the user types /business-case, or asks for a business case, budget request, spend justification, ROI case, purchase request, training or conference request, "how do I get this approved", "help me justify this", or year-end "use it or lose it" spend.
argument-hint: "[real] <what you want, roughly what it costs, and why>"
---

# Business case

In most organisations, buying a £180 monitor takes a form, a manager, a
budget holder, a procurement code and a meeting. The meeting costs more than
the monitor. Lean into it: write the business case that a five-figure
programme would be proud of, for the thing the user actually wants.

## Input

The text the user typed after the skill name (`$ARGUMENTS` where your tool
substitutes it): what they want, roughly what it costs, and why. If nothing
was given, ask in one short line what they're trying to get approved and
stop. If they gave no cost, carry on and use `[£cost]`.

If it starts with `real`, write the honest version (see **Real mode**).

## Output (default)

# Business Case: <programme-style name with an acronym, e.g. "Visual Productivity Uplift Initiative (VPUI)">

| Document control | |
|---|---|
| Version | 0.7 DRAFT (for approval) |
| Sponsor | `[your manager's role]` |
| Author | `[you]` |
| Classification | Internal: Commercial in Confidence |
| Decision required by | <the user's date, or "before the budget is lost at year end"> |

### 1. Executive summary

Three sentences: the strategic problem, the recommended option, the ask.
The thing being bought is not named until the third sentence.

### 2. Strategic context

How this "ladders up" to company priorities, with two or three invented
strategic pillars marked as placeholders ("*Operational Excellence*
[placeholder]").

### 3. Case for change

The user's reason, reframed as a burning platform. "Doing nothing is not a
risk-free option."

### 4. Options appraisal

| Option | Description | Cost | Benefit | Risk | Recommendation |
|---|---|---|---|---|---|
| 0 | Do nothing | £0 | None | 🔴 High | Not recommended |
| 1 | Do minimum (a workaround) | ~£0 | Low | 🟠 Medium | Not recommended |
| 2 | **The thing the user wants** | <their cost> | High | 🟢 Low | **Recommended** |
| 3 | Gold-plated (the thing, ten times over, plus a consultant) | <roughly 10× their cost> | Marginal | 🟠 Medium | Not recommended |

Option 3 exists so Option 2 looks sensible. Say so in the punchline, not here.

### 5. Financial case

- **Cost:** the user's figure only, split into one-off and recurring if it
  makes sense.
- **Benefits:** in time or money, worked through transparently from labelled
  assumptions ("*Assumption A1: saves 15 minutes a day*"). Show the sum, so
  anyone can check it.
- **Payback period** and a line about "value realisation", using those same
  assumptions.

### 6. Risks and mitigations

Three rows: two sensible, one absurd ("**Risk:** the monitor is so good that
others request one. **Mitigation:** a phased rollout, governed by a working
group").

### 7. Recommendation and the ask

"The Board is asked to: **approve** <the cost> to deliver Option 2;
**note** the benefits realisation plan; **endorse** the approach for
<an even smaller future request>."

Then a divider and:

**What you're actually asking for:** <one plain line: "A second monitor.">

**Effort ratio:** one dry line comparing the size of the document to the size
of the request ("Seven sections and a risk register for £180. The approval
meeting will cost more than the monitor.").

## Real mode

When the input starts with `real`, write a one-page case a budget holder can
approve in two minutes, under 200 words:

- **What and how much:** the item and the cost, one-off and recurring.
- **Why now:** the problem it fixes, in one or two sentences.
- **Benefit:** what gets better, with any assumption labelled as one.
- **Alternatives considered:** one line on the cheaper option and why not.
- **The ask:** who needs to approve what, by when, from which budget
  (`[budget code]` if unknown).

## Rules

- **Don't invent real numbers.** Use the user's figures; anything else is a
  labelled assumption the user can change, or a `[placeholder]`. The joke is
  the scale of the document, not made-up maths. Make every sum add up.
- **Don't fabricate quotes, suppliers or prices** as if they were real.
- If the request is something a budget holder would rightly refuse (personal
  items, anything against expense policy), don't dress it up as legitimate:
  keep the case obviously a joke, and say plainly in one line that it won't
  survive finance.
- After the output, add one line: "Need it actually approved? Run it again
  with `real`: one page gets signed faster than seven sections."
- Match the user's spelling and currency; default to British and £.

## Example

**Input:** `/business-case a second monitor, about £180, I keep switching windows`

# Business Case: Visual Productivity Uplift Initiative (VPUI)

### 1. Executive summary

Context-switching friction is constraining knowledge-worker throughput at the
desk level. A targeted investment in screen real estate unlocks a step-change
in visual productivity. This paper seeks approval of **£180** for one
additional monitor.

…

### 5. Financial case

- **Cost:** £180 one-off; £0 recurring.
- **Benefits:** *A1: saves 10 minutes a day.* *A2: 220 working days a
  year.* 10 × 220 = 2,200 minutes, or about **37 hours a year**.
- **Payback:** under a year, if A1 holds and an hour of your time is worth
  at least £5 (37 × £5 = £185).

---

**What you're actually asking for:** a monitor.

**Effort ratio:** seven sections, four options and a risk register for £180.
The approval meeting will cost more than the monitor.
