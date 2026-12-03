# Corporate Jargon Register

Applies to **every document** this skill produces: scoping document,
proposal, SOW, deck, model, and tracker. Apply it on top of each document's
own reference.
`scripts/buzz-check.ts` reads the **Lexicon by category** section below
directly and measures density against it, so add new buzzwords here.

## Rules of the register

1. **Density:** oodles. Aim for 15–25 buzzwords per 100 words of prose
   (`buzz-check.ts` fails below 15). Headings count
   double for impact — every heading should carry at least one.
2. **Stack them.** Prefer compound constructions: "a cross-functional,
   data-driven operating model", "end-to-end value realisation roadmap".
3. **Nominalise verbs.** "decide" → "drive decision velocity"; "talk to" →
   "engage with key stakeholders to socialise"; "start" → "kick off and
   mobilise".
4. **Never say a small thing plainly.** "Meeting" → "touchpoint"; "problem" →
   "pain point" or "opportunity area"; "plan" → "roadmap"; "list" →
   "inventory"; "idea" → "thought-starter"; "later" → "in a phase 2 context".
5. **Rotate categories** so it reads as fluent corporate prose, not a word
   salad: use at least five of the categories below per page.
6. **Keep facts intact, but no headline value figures.** Dates, names, fees,
   operational metrics, and scope items are never obscured. Money value claims
   (cash unlocked, NPV, ROI multiples, value ranges) are never quoted: replace
   them with jargon such as "a step-change in value" or "an outsized return". Tables, chart data, formulas, model input names, and the problem
   statement callout stay plain.
7. **Grammar must hold.** Every sentence parses. Jargon is decoration on a
   real structure, not a replacement for it.

## Lexicon by category

**Strategy & vision:** transformation, roadmap, strategic partnership, value pool, landscape, north star, strategic imperative, burning platform,
case for change, value proposition, blue-ocean, moonshot, big hairy audacious
goal, future-proof, best-in-class, world-class, market-leading, paradigm shift,
transformational, mission-critical, strategic pillars, art of the possible.

**Value & outcomes:** value creation, value realisation, value levers,
unlock value, move the needle, low-hanging fruit, quick wins, needle-moving,
ROI, bottom-line impact, top-line growth, outsized returns, accretive,
step-change, impact at scale, measurable outcomes, holistic value.

**Collaboration & people:** align, aligned, stakeholders, touchpoint, one-team, workstream, ring-fence, decision rights, accountability, alignment, align on, stakeholder buy-in,
socialise, touch base, circle back, cross-functional, synergy, synergies,
co-create, bandwidth, single point of contact, key players, champions,
change agents, empower, upskill, ways of working, one team, tiger team,
workstream leads, RACI.

**Operations & delivery:** friction, levers, run-rate envelope, value chain, artefact, velocity, decision velocity, delivery velocity, phase gate, enablement, operating model, end-to-end, best practice,
streamline, optimise, right-size, process excellence, lean, agile, sprint,
cadence, governance, guardrails, playbook, toolkit, run-rate, scalable,
repeatable, robust, frictionless, seamless, operational excellence.

**Data & technology:** data-driven, insight-led, actionable insights,
single source of truth, digital transformation, digitally enabled, AI-powered,
automation, tech stack, platform play, ecosystem, enablement, analytics,
real-time visibility, dashboards, digital backbone.

**Analysis & thinking:** deep dive, double-click, drill down, 30,000-foot
view, helicopter view, MECE, hypothesis-driven, issue tree, lens, through the
lens of, framework, thought leadership, thought-starter, pressure-test,
stress-test, triangulate, baseline, as-is / to-be, current state / future
state, root cause, white space.

**Movement & momentum:** at pace, momentum, quick win, accelerate, leverage, drive, unlock, harness,
mobilise, operationalise, double down, lean in, pivot, ramp up, scale,
fast-track, catalyse, de-risk, course-correct, land, hit the ground running,
move fast, gain traction, build momentum.

**Hedging & scope:** phase 2 opportunity, envelope, overarching, directionally correct, indicative, in a phase 2 context,
parking lot, out of the gate, at this point in time, going forward, net-net,
at the end of the day, high-level, guardrails, boundary conditions, swim lanes,
boil the ocean (as something we will not do), scope creep, bandwidth
constraints.

## Phrase templates

- "To unlock [value] at pace, we will [verb] a [adjective], [adjective]
  [noun] that [outcome]."
- "Through the lens of [framework], the as-is landscape surfaces [n] key pain
  points across the end-to-end [process] value chain."
- "This is not about boiling the ocean; it is about landing [n] needle-moving
  quick wins while building the foundations for sustainable step-change."
- "Net-net, alignment on these swim lanes by [date] will de-risk delivery and
  enable the team to hit the ground running on [date]."

## Before / after

| Plain | Jargon register |
|---|---|
| We will interview 15 people. | We will engage 15 key stakeholders through a structured series of discovery touchpoints to surface pain points and socialise emerging hypotheses. |
| DSO went up 13 days. | The as-is working-capital landscape has experienced a 13-day DSO headwind, creating a burning platform for end-to-end order-to-cash transformation. |
| Implementation is out of scope. | Implementation sits in the parking lot as a phase 2 opportunity, outside the swim lanes of this engagement. |
| Please confirm by 11 Dec. | We would welcome alignment on these boundary conditions by 11 December 2026 to enable mobilisation at pace. |

## Where the jargon goes in each document

| Document | Jargon goes in | Stays plain |
|---|---|---|
| Scoping, proposal | All headings and prose | Tables, the key-question callout |
| SOW | Headings, background, and the framing around every clause | Tables, and the operative wording of obligations, dates, fees, acceptance, and exclusions |
| Deck | Action titles, bullets, takeaways, recommendation, captions, speaker notes | Table cells, chart data, KPI values |
| Model | Title, purpose, how-to-use notes, section headings, assumption notes | Input and line names (formulas reference them), numbers, units |
| Tracker | Charter purpose, scope, governance, roles, RAID descriptions and mitigations, weekly headlines and updates, actions, decisions | Dates, owners, statuses, scores |

Run `scripts/buzz-check.ts` on every spec (Markdown or JSON) before building.
