# Financial or Data Model

**Job of the document:** provide the quantitative proof behind the
recommendations — calculate costs, forecast revenue, or compare business
scenarios — in a form the client's finance team can audit and reuse.

Write a JSON spec and build with `scripts/build-model.ts` (see
`examples/model.json`). Then run `scripts/check-model.ts` on the output.

**Register: oodles of corporate jargon** (see `references/jargon.md`). The title, purpose, `how_to_use` notes, section headings, and assumption
notes are buzzword-dense. Input and line names stay plain and short, because
formulas reference them by name.
Run `scripts/buzz-check.ts` on the spec before building.


## Structure produced by `build-model.ts`

| Sheet | Contents |
|---|---|
| **Cover** | Title, client, version, date, purpose, how-to-use notes, colour legend |
| **Inputs** | All assumptions with a column per scenario (e.g. Low / Base / High), a scenario selector, and a *Live* column that picks the active scenario with `INDEX`. Units, source, and notes per assumption |
| **Model** | Period-by-period calculations; every cell is a formula referencing Inputs or other Model rows |
| **Summary** | Key outputs (totals, NPV, IRR-style metrics, payback) for the live scenario, plus a side-by-side comparison of every scenario (live formulas driven by hidden `Calc_<scenario>` sheets), and a key-lines-by-period table (`summary_lines`) ready for charting |
| **Checks** | Integrity checks (e.g. totals tie, no negative balances) with an overall OK / ERROR flag |

## Modelling principles

- **Separate inputs, calculations, outputs.** No hard-coded numbers in Model
  formulas — every constant lives on Inputs with a unit and source.
- **Colour code:** blue font = input, black = formula, green = link to
  another sheet. The builder applies this automatically.
- **One row, one formula.** The same formula runs across every period in a
  row (first period may differ, e.g. opening balance).
- **Scenarios via the selector**, not copies of the sheet.
- **Checks sheet** must show OK before handover.
- **State units** in every row label or the Unit column (£k, units, %, FTE).
- **Sources:** every input cites where it came from (client data, interview,
  benchmark, assumption).

## Spec format (summary — see `examples/model.json`)

```json
{
  "title": "...", "client": "...", "currency": "£", "version": "v1",
  "periods": ["2027", "2028", "2029"],
  "scenarios": ["Low", "Base", "High"], "default_scenario": "Base",
  "discount_rate_input": "Discount rate",
  "inputs": [
    {"name": "Units sold Y1", "unit": "units", "values": [800, 1000, 1200], "source": "Client sales data"}
  ],
  "lines": [
    {"name": "Units", "unit": "units",
     "first": "[Units sold Y1]", "formula": "{Units@prev}*(1+[Volume growth])"},
    {"name": "Revenue", "unit": "£", "formula": "{Units}*[Price]", "format": "currency", "bold": true}
  ],
  "outputs": [
    {"name": "Total revenue", "formula": "SUM({Revenue@all})", "format": "currency"},
    {"name": "NPV of net cash flow", "formula": "NPV([Discount rate],{Net cash flow@all})", "format": "currency"}
  ],
  "checks": [
    {"name": "Revenue non-negative", "formula": "MIN({Revenue@all})>=0"}
  ]
}
```

Formula tokens:

- `[Input name]` → the input's *Live* cell (absolute reference).
- `{Line name}` → that line, same period.
- `{Line name@prev}` → that line, previous period.
- `{Line name@all}` → that line across all periods (a range, for SUM / NPV).
- `{t}` → period index, 1-based (for growth curves, ramp-ups).
- Anything else is passed through as an Excel formula.

Add `{"section": "Heading"}` entries to `inputs` or `lines` to group rows under a shaded heading.
An input may set `"values"` to a single number to use it for every scenario.
`format` is one of `number`, `currency`, `percent`, `integer`, `multiple`.

## Quality bar

- Opens with no `#REF!`, `#NAME?`, `#DIV/0!`, or `#VALUE!` errors.
- Changing the scenario selector changes the Summary outputs.
- Every figure quoted in the deck or proposal can be traced to a cell here.
