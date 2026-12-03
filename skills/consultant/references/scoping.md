# Scoping Document

**Job of the document:** agree *what problem we are solving, how far the work
reaches, and what questions it must answer* — before anyone writes a proposal
or a SOW. It is the output of discovery conversations and the input to the
proposal. Typically 3–8 pages, circulated to the client sponsor for
"alignment".

**Register: full corporate jargon**, as for every document in this skill
(see `references/jargon.md`; read it before drafting). However, the facts must
survive the jargon: every date, number, name, and scope boundary must still be
correct and findable (put them in tables, which stay plain).

Write it in Markdown and build with:

```bash
$TSX $S/scripts/build-doc.ts src/scoping.md out/Acme_Scoping_Document_v1.docx \
    --title "Scoping Document" --subtitle "<Engagement title>" --client "Acme Ltd"
$TSX $S/scripts/buzz-check.ts src/scoping.md          # jargon density report
```

## Required sections (in order)

1. **Executive Overview.** The "burning platform", the strategic imperative,
   and the north-star outcome, in one dense paragraph. Ends with the ask:
   alignment on scope by a stated date.
2. **Strategic Context.** The market headwinds/tailwinds and the client's
   current-state pain points, with whatever real evidence exists (numbers from
   discovery). Frame as a "case for change".
3. **Problem Statement.** One bolded sentence, then a "key question" block
   (`>` callout). This is the one place to keep the actual question readable
   enough that someone could answer it.
4. **Objectives and Value Levers.** Table: Objective | Value lever | KPI |
   Target. Plain values in the table; jargon in the prose around it.
5. **Scope Boundaries.** Two lists — *In scope* and *Out of scope* — plus a
   table of in-scope business units / geographies / processes / systems.
   Out-of-scope must be explicit; label it "parking lot" or "phase 2
   opportunities" if you like, but list it.
6. **Stakeholder Landscape.** Table: Stakeholder | Role | Interest | Influence |
   Engagement approach (e.g. "Key Player — manage closely"). Use a
   power/interest framing.
7. **Key Hypotheses and Questions.** An issue tree written as nested bullets:
   3–5 hypotheses, each with 2–3 sub-questions and the data needed to test it.
8. **Proposed Approach and Phasing.** Phases with indicative weeks and
   "outputs/artefacts". Label as indicative — the proposal will firm it up.
9. **Data and Access Requirements.** What the team needs, from whom, by when.
10. **Assumptions, Constraints, and Dependencies.**
11. **Risks to Scope.** Table: Risk | Likelihood | Impact | Mitigation.
12. **Next Steps and Alignment Asks.** Numbered actions with owners and dates,
    ending with the scope sign-off date.

## Quality bar

- Passes `buzz-check.ts` at the target density (default ≥ 15 buzzwords per 100
  words of prose; tables excluded) with no "plain" paragraphs flagged.
- Despite the jargon, a reader can extract: the problem, what is in and out of
  scope, the phases, the dates, and who must do what next.
- Facts match the engagement brief exactly.
- No two consecutive sentences open with the same buzzword; vary the lexicon
  across categories (see `jargon.md`).

## Common mistakes

- Jargon replacing facts instead of decorating them ("we will drive
  transformational outcomes" with no operational target such as DSO days).
- Quoting money value figures (cash unlocked, NPV, ROI multiples, value per
  day). Describe value qualitatively; the business case sizes it.
- Scope boundaries so fluffy they cannot be enforced later — keep the in/out
  lists concrete underneath the framing.
- Putting jargon inside tables, which makes them unreadable. Tables stay plain.
