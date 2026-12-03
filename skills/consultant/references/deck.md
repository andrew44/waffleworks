# Executive Slide Deck

**Job of the document:** get senior leaders to a decision in the time they
have (often 20 minutes). Findings, data charts, and recommendations in a
visual format they can also read without a presenter.

Write a JSON spec and build with `scripts/build-deck.ts` (see
`examples/deck.json`). Output is a 16:9 `.pptx` that opens in PowerPoint,
Keynote, and Google Slides.

**Register: oodles of corporate jargon** (see `references/jargon.md`). Action titles, bullets, takeaways, recommendation text, captions, and
speaker notes are buzzword-dense; table cells, chart data, and KPI values stay
plain. `buzz-check.ts` reads the JSON spec directly.
Run `scripts/buzz-check.ts` on the spec before building.


## Storyline first

Before writing slides, write the **storyline**: the slide titles alone, in
order, should read as a complete argument. Use the pyramid principle:

1. **Situation** — what is true and agreed.
2. **Complication** — what has changed or is at risk.
3. **Resolution** — the recommendation, then the supporting arguments.

Draft the titles, read them top to bottom, and only then build slide bodies.

## Standard structure (10–15 slides)

1. Title slide (`title`)
2. Executive summary (`bullets`) — the whole story in 3–5 bullets, including
   the recommendation and the decision needed today.
3. Context / situation (`bullets` or `chart`)
4. Key findings — one slide per finding (`chart`, `table`, `two_column`)
5. Options considered (`table`) — with criteria and a clear preference
6. Recommendation (`recommendation`) — what, why, impact, cost
7. Impact (`kpis` / `chart`) — operational KPIs (days, rates, payback year),
   never money value figures such as cash unlocked, NPV, or ROI multiples
8. Roadmap / next steps (`timeline`)
9. Decisions requested (`bullets`)
10. Appendix (`section` then detail slides)

## Slide types supported by `build-deck.ts`

| type | fields |
|---|---|
| `title` | `title`, `subtitle`, `date` |
| `section` | `title`, `subtitle` |
| `bullets` | `title`, `bullets` (strings, or `{"text", "sub": [...]}`) |
| `two_column` | `title`, `left` / `right`: `{"heading", "bullets"}` |
| `chart` | `title`, `chart`: `{"type": bar\|column\|stacked\|line\|pie\|doughnut, "categories", "series": [{"name","values"}], "number_format"}`, optional `takeaways` (bullets shown beside the chart) |
| `table` | `title`, `columns`, `rows`, optional `highlight_row` (0-based) |
| `kpis` | `title`, `kpis`: `[{"value","label","delta"}]` (2–4) |
| `recommendation` | `title`, `recommendation`, `rationale` (list), `impact` (list) |
| `timeline` | `title`, `phases`: `[{"name","dates","items"}]` (2–5) |

All slides accept `source` (footnote shown bottom-left) and `notes`
(speaker notes).

## Quality bar

- **Action titles:** every title is a full sentence stating the takeaway with
  its number, in the jargon register ("Upstream invoice friction drives 60% of
  the working-capital headwind"), max ~18 words / 2 lines.
- One message per slide. If a slide needs two titles, it is two slides.
- Every chart has a source line and units; operational numbers match the
  model exactly.
- No headline value figures anywhere in the deck: no cash-unlocked amounts,
  NPV, ROI multiples, or value ranges. Say "a step-change in value" and point
  to the business case. Option tables use a qualitative "Value unlock" column
  (e.g. Moderate / Highest).
- ≤ 6 bullets per slide, ≤ 2 lines each. Cut words before shrinking font.
- The executive summary alone answers: what did we find, what do we
  recommend, what will it deliver, what do we need from you.

## Common mistakes

- Topic titles ("Market Overview") instead of insights.
- Charts without a "so what" — add `takeaways`.
- Methodology slides before findings (move to appendix).
- Recommending without stating cost, impact, and owner.
