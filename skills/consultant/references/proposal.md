# Consulting Proposal

**Job of the document:** get a decision-maker to say "yes, hire them" — by
showing you understand their problem better than anyone else, that your
approach will solve it, and that the price is worth the outcome.

Length: 4–10 pages. Shorter wins more often. Write it in Markdown and build
with `scripts/build-doc.ts` (no `--contract` flag).

**Register: oodles of corporate jargon** (see `references/jargon.md`). Every heading and paragraph is buzzword-dense; the fee, dates, objectives, and
deliverable names stay exact, and tables stay plain.
Run `scripts/buzz-check.ts` on the spec before building.


## Required sections (in order)

1. **Executive Summary** (½ page max). Their situation, the cost of inaction,
   what you will do, the outcome, the timeline, and the fee — in five or six
   sentences. A busy sponsor should be able to approve from this alone.
2. **Understanding of the Situation.** Restate the client's problem in their
   words, with the evidence you have (numbers from discovery calls, public
   data). End with the *core question* the engagement will answer.
3. **Objectives and Success Measures.** 3–5 objectives, each with a measurable
   indicator and target (table: Objective | Measure | Target | By when).
4. **Proposed Approach.** Phases or workstreams (MECE). For each: purpose, key
   activities, client involvement needed, and outputs. A phase table works
   well: Phase | Weeks | Activities | Deliverables.
5. **Deliverables.** Named, tangible outputs (e.g. "Current-state process map",
   "Executive recommendation deck", "Financial model"). These names must be
   reused verbatim in the SOW.
6. **Timeline.** Week-by-week or phase-by-phase table with milestones and
   decision points (steering committee meetings).
7. **Team.** Who does the work, their role, relevant experience (one line
   each), and time commitment. Also list what you need from the client team.
8. **Investment (Fees).** Fee structure (fixed fee, time & materials, retainer,
   or value-based), total, payment milestones, expenses policy, and validity
   period of the offer. Optionally present 2–3 options (Good / Better / Best)
   with a recommended one.
9. **Why Us.** 2–4 proof points: comparable engagements with quantified
   results, relevant methods or assets. Generous thought-leadership framing;
   proof points may cite operational results (e.g. "a 14-day DSO step-change")
   but not money value figures.
10. **Assumptions and Next Steps.** Key assumptions the fee depends on; the
    exact steps to start (e.g. "Confirm by 5 Dec → SOW issued → kick-off 12 Jan").

## Quality bar

- The client's name and problem appear before yours.
- The value at stake is described qualitatively ("a material value pool", "an
  outsized, step-change ROI"); never quote a value amount, NPV, or ROI
  multiple. The fee and payment schedule stay exact.
- Every phase produces at least one named deliverable.
- Fee and payment schedule add up exactly.
- Every buzzword-laden section still contains at least one client-specific
  fact (a number, a name, a date).

## Common mistakes

- Opening with company history or methodology diagrams.
- Activities with no outputs ("we will conduct interviews") — say what the
  interviews produce.
- Hiding the price at the end without anchoring it to value.
- Unbounded scope ("and other related tasks") — save boundaries for the SOW
  but do not promise unlimited work.

## Markdown skeleton

```markdown
# Executive Summary
...
# Understanding of the Situation
...
## The core question
...
# Objectives and Success Measures
| Objective | Measure | Target | By when |
|---|---|---|---|
# Proposed Approach
## Phase 1 — Diagnose (Weeks 1–3)
...
# Deliverables
# Timeline
# Team
# Investment
| Milestone | Date | Amount |
|---|---|---|
# Why Us
# Assumptions and Next Steps
```
