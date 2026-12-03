/**
 * build-model.ts — build a scenario-driven financial / data model (.xlsx) from a JSON spec.
 */
const DOC = `
Build a scenario-driven financial / data model (.xlsx) from a JSON spec.

Usage: npx tsx scripts/build-model.ts src/model.json out/Client_Financial_Model_v1.xlsx

Sheets: Cover, Summary (live outputs + side-by-side scenario comparison), Inputs
(scenario columns + selector + Live), Model (live scenario), Checks, and one hidden
Calc_<scenario> sheet per scenario that drives the comparison. Every calculated
cell is an Excel formula. See references/model.md for the spec and formula tokens:
[Input], {Line}, {Line@prev}, {Line@all}, {Line@first}, {Line@last},
{Line@<period>}, {t}.
`;
import ExcelJS from "exceljs";
import { col as L, fail, readJson, usage } from "./lib/common.ts";
import { SUB_FILL, TITLE_FONT, argb, cellIs, formula, header, listValidation, solid } from "./lib/xlsx.ts";

type Input = { section?: string; name?: string; unit?: string; values?: number | number[]; format?: string; source?: string; note?: string };
type Line = { section?: string; name?: string; unit?: string; first?: string; formula?: string | string[]; format?: string; bold?: boolean; spacer_before?: boolean };
type Spec = {
  title?: string; client?: string; author?: string; version?: string; date?: string; purpose?: string; currency?: string;
  periods: (string | number)[]; scenarios?: string[]; default_scenario?: string; how_to_use?: string[];
  inputs: Input[]; lines: Line[]; outputs?: { name: string; formula: string; format?: string }[];
  summary_lines?: string[]; checks?: { name: string; formula: string }[];
};

const positionals = process.argv.slice(2).filter((x) => !x.startsWith("-"));
usage(DOC, positionals, 2);
const [src, out] = positionals;
const s = readJson<Spec>(src);

const BLUE = { color: argb("0000FF") };
const GREEN = { color: argb("00804D") };
const INPUT_FILL = solid("FFF2CC");
const FIRST = 3; // Model sheets: A=line, B=unit, C.. periods
const cur = s.currency ?? "$";
const periods = s.periods.map(String);
const scen = s.scenarios ?? ["Base"];
const def = s.default_scenario ?? scen[Math.min(1, scen.length - 1)];
const ns = scen.length;
const liveCol = 3 + ns;
const LIVE = L(liveCol);
const inputRow = new Map<string, number>();
const lineRow = new Map<string, number>();

function fmt(kind?: string): string {
  const m: Record<string, string> = {
    number: "#,##0.0;(#,##0.0);-", integer: "#,##0;(#,##0);-",
    currency: `"${cur}"#,##0;("${cur}"#,##0);-`, percent: "0.0%", multiple: '0.0"x"', text: "@",
  };
  return m[kind ?? "number"] ?? kind!;
}

/** Translate formula tokens into Excel references. colIdx = period column or null (outside Model). */
function resolve(expr: string, sheet: string, colIdx: number | null, inputCol: string, external: boolean): string {
  const prefix = external ? `'${sheet}'!` : "";
  const first = L(FIRST), last = L(FIRST + periods.length - 1);
  let out = expr.replace(/\{([^{}@]+?)(?:@([^{}]+))?\}/g, (_, name: string, mod?: string) => {
    if (name === "t") return String((colIdx ?? FIRST) - FIRST + 1);
    const r = lineRow.get(name);
    if (r === undefined) fail(`Unknown line {${name}} in: ${expr}`);
    if (mod === "all") return `${prefix}$${first}$${r}:$${last}$${r}`;
    if (mod === "first") return `${prefix}$${first}$${r}`;
    if (mod === "last") return `${prefix}$${last}$${r}`;
    if (mod === "prev") {
      if (colIdx === null || colIdx === FIRST) fail(`{${name}@prev} used in first period; give the line a 'first' formula`);
      return `${prefix}${L(colIdx - 1)}${r}`;
    }
    if (mod) {
      const k = periods.indexOf(mod);
      if (k < 0) fail(`Unknown period '${mod}' in {${name}@${mod}}`);
      return `${prefix}$${L(FIRST + k)}$${r}`;
    }
    if (colIdx === null) fail(`{${name}} needs a period modifier outside the Model sheet (e.g. @all, @last)`);
    return `${prefix}${L(colIdx)}${r}`;
  });
  out = out.replace(/\[([^\[\]]+)\]/g, (_, name: string) => {
    const r = inputRow.get(name);
    if (r === undefined) fail(`Unknown input [${name}]`);
    return `Inputs!$${inputCol}$${r}`;
  });
  return out.replace(/^=/, "");
}

const wb = new ExcelJS.Workbook();
wb.creator = s.author ?? "";
wb.calcProperties.fullCalcOnLoad = true;

function cover() {
  const ws = wb.addWorksheet("Cover", { views: [{ showGridLines: false }] });
  ws.getCell("B2").value = s.title ?? "Financial Model";
  ws.getCell("B2").font = { bold: true, size: 18, color: argb("1F3864") };
  const rows: [string, string][] = [
    ["Client", s.client ?? ""], ["Version", s.version ?? "v1"],
    ["Date", s.date ?? new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })],
    ["Prepared by", s.author ?? ""], ["Purpose", s.purpose ?? ""], ["Currency", cur],
  ];
  rows.forEach(([k, v], i) => {
    ws.getCell(4 + i, 2).value = k; ws.getCell(4 + i, 2).font = { bold: true };
    ws.getCell(4 + i, 3).value = v; ws.getCell(4 + i, 3).alignment = { wrapText: true, vertical: "top" };
  });
  let r = 4 + rows.length + 1;
  ws.getCell(r, 2).value = "How to use"; ws.getCell(r, 2).font = { bold: true, color: argb("1F3864") };
  const notes = s.how_to_use ?? [
    "Pressure-test assumptions only on the Inputs sheet (yellow cells, blue font), the single source of truth for every value lever.",
    "Pivot the active scenario in Inputs!C2; the Model and Summary update in real time.",
    "Leverage the Summary sheet for a 30,000-foot view benchmarking all scenarios side by side.",
    "Validate that the Checks sheet reads OK before socialising any insights.",
  ];
  notes.forEach((n, i) => { ws.getCell(r + 1 + i, 2).value = `${i + 1}.`; ws.getCell(r + 1 + i, 3).value = n; });
  r += notes.length + 2;
  ws.getCell(r, 2).value = "Colour key"; ws.getCell(r, 2).font = { bold: true, color: argb("1F3864") };
  ws.getCell(r + 1, 2).value = "Input"; ws.getCell(r + 1, 2).font = BLUE; ws.getCell(r + 1, 2).fill = INPUT_FILL;
  ws.getCell(r + 2, 2).value = "Formula";
  ws.getCell(r + 3, 2).value = "Link to input"; ws.getCell(r + 3, 2).font = GREEN;
  ws.getColumn(1).width = 3; ws.getColumn(2).width = 16; ws.getColumn(3).width = 90;
}

function inputs() {
  const ws = wb.addWorksheet("Inputs", { views: [{ state: "frozen", xSplit: 2, ySplit: 4 }] });
  ws.getCell("A1").value = "Inputs: value levers & baseline assumptions"; ws.getCell("A1").font = TITLE_FONT;
  ws.getCell("A2").value = "Active scenario ▶"; ws.getCell("A2").font = { bold: true };
  const sel = ws.getCell("C2");
  sel.value = def; sel.font = { bold: true, ...BLUE }; sel.fill = INPUT_FILL;
  listValidation(ws, "C2", scen);
  header(ws, 4, ["Assumption", "Unit", ...scen, "Live", "Source", "Notes"]);
  let r = 5;
  for (const inp of s.inputs) {
    if (inp.section) {
      ws.getCell(r, 1).value = inp.section; ws.getCell(r, 1).font = { bold: true };
      for (let c = 1; c <= liveCol + 2; c++) ws.getCell(r, c).fill = SUB_FILL;
      r++;
      if (!inp.name) continue;
    }
    const name = inp.name!;
    inputRow.set(name, r);
    ws.getCell(r, 1).value = name;
    ws.getCell(r, 2).value = inp.unit ?? "";
    const vals = Array.isArray(inp.values) ? inp.values : Array(ns).fill(inp.values);
    if (vals.length !== ns) fail(`Input '${name}' has ${vals.length} values for ${ns} scenarios`);
    const nf = fmt(inp.format);
    vals.forEach((v, j) => {
      const c = ws.getCell(r, 3 + j);
      c.value = v; c.font = BLUE; c.fill = INPUT_FILL; c.numFmt = nf;
    });
    const live = ws.getCell(r, liveCol);
    formula(live, `INDEX($C${r}:$${L(2 + ns)}${r},MATCH($C$2,$C$4:$${L(2 + ns)}$4,0))`);
    live.numFmt = nf; live.font = { bold: true };
    ws.getCell(r, liveCol + 1).value = inp.source ?? "[TBC: source]";
    ws.getCell(r, liveCol + 2).value = inp.note ?? "";
    r++;
  }
  ws.getColumn(1).width = 38; ws.getColumn(2).width = 10;
  for (let j = 0; j <= ns; j++) ws.getColumn(3 + j).width = 13;
  ws.getColumn(liveCol + 1).width = 30; ws.getColumn(liveCol + 2).width = 40;
}

function modelSheet(name: string, inputCol: string, hidden = false) {
  const ws = wb.addWorksheet(name, { state: hidden ? "hidden" : "visible", views: [{ state: "frozen", xSplit: 2, ySplit: 3 }] });
  ws.getCell("A1").value = hidden ? `Calculation — ${name.split("_")[1]} scenario` : "Value realisation engine (live scenario)";
  ws.getCell("A1").font = TITLE_FONT;
  if (!hidden) {
    formula(ws.getCell("A2"), '"Scenario: "&Inputs!$C$2');
    ws.getCell("A2").font = { italic: true, color: argb("7F7F7F") };
  }
  header(ws, 3, ["Line item", "Unit", ...periods]);
  // assign rows first so forward references resolve
  let r = 4;
  const rows: { kind: "section" | "line"; ln: Line; row: number }[] = [];
  for (const ln of s.lines) {
    if (ln.section) { rows.push({ kind: "section", ln, row: r++ }); if (!ln.name) continue; }
    if (ln.spacer_before) r++;
    lineRow.set(ln.name!, r);
    rows.push({ kind: "line", ln, row: r++ });
  }
  for (const { kind, ln, row } of rows) {
    if (kind === "section") {
      ws.getCell(row, 1).value = ln.section!; ws.getCell(row, 1).font = { bold: true };
      for (let c = 1; c < FIRST + periods.length; c++) ws.getCell(row, c).fill = SUB_FILL;
      continue;
    }
    ws.getCell(row, 1).value = ln.name!;
    if (ln.bold) ws.getCell(row, 1).font = { bold: true };
    ws.getCell(row, 2).value = ln.unit ?? "";
    const nf = fmt(ln.format);
    periods.forEach((_, k) => {
      const c = FIRST + k;
      let expr = k === 0 && ln.first !== undefined ? ln.first : ln.formula;
      if (Array.isArray(expr)) expr = expr[k];
      if (expr === undefined) fail(`Line '${ln.name}' has no formula`);
      const f = resolve(String(expr), name, c, inputCol, false);
      const cell = ws.getCell(row, c);
      formula(cell, f);
      cell.numFmt = nf;
      if (/^Inputs!\$[A-Z]+\$\d+$/.test(f)) cell.font = GREEN;
      if (ln.bold) { cell.font = { bold: true }; cell.border = { top: { style: "thin", color: argb("000000") } }; }
    });
  }
  ws.getColumn(1).width = 38; ws.getColumn(2).width = 10;
  periods.forEach((_, k) => (ws.getColumn(FIRST + k).width = 13));
}

function summary(calc: Record<string, string>) {
  const ws = wb.getWorksheet("Summary")!; // created early so it sits second
  ws.getCell("A1").value = "Executive summary: value realisation at a glance"; ws.getCell("A1").font = TITLE_FONT;
  formula(ws.getCell("A2"), '"Active scenario: "&Inputs!$C$2');
  ws.getCell("A2").font = { italic: true, color: argb("7F7F7F") };
  header(ws, 4, ["Key output", "Live scenario", ...scen]);
  const outs = s.outputs ?? [];
  outs.forEach((o, i) => {
    const r = 5 + i, nf = fmt(o.format);
    ws.getCell(r, 1).value = o.name; ws.getCell(r, 1).font = { bold: true };
    const live = ws.getCell(r, 2);
    formula(live, resolve(o.formula, "Model", null, LIVE, true));
    live.numFmt = nf; live.font = { bold: true }; live.fill = SUB_FILL;
    scen.forEach((sc, j) => {
      const c = ws.getCell(r, 3 + j);
      formula(c, resolve(o.formula, calc[sc], null, L(3 + j), true));
      c.numFmt = nf;
    });
  });
  const show = s.summary_lines ?? [];
  if (show.length) {
    const r = 5 + outs.length + 2;
    ws.getCell(r, 1).value = "Key lines by period (live scenario)";
    ws.getCell(r, 1).font = { bold: true, color: argb("1F3864") };
    header(ws, r + 1, ["Line item", ...periods]);
    show.forEach((name, i) => {
      const lr = lineRow.get(name);
      if (lr === undefined) fail(`summary_lines: unknown line '${name}'`);
      ws.getCell(r + 2 + i, 1).value = name;
      const nf = fmt(s.lines.find((l) => l.name === name)?.format);
      periods.forEach((_, k) => {
        const c = ws.getCell(r + 2 + i, 2 + k);
        formula(c, `Model!${L(FIRST + k)}${lr}`);
        c.numFmt = nf;
      });
    });
  }
  ws.getColumn(1).width = 38;
  for (let j = 0; j < Math.max(ns + 1, periods.length); j++) ws.getColumn(2 + j).width = 15;
}

function checks() {
  const ws = wb.addWorksheet("Checks");
  ws.getCell("A1").value = "Integrity checks: robust guardrails to de-risk decisions"; ws.getCell("A1").font = TITLE_FONT;
  header(ws, 4, ["Check", "Result"]);
  const chks = s.checks ?? [];
  chks.forEach((c, i) => {
    ws.getCell(5 + i, 1).value = c.name;
    formula(ws.getCell(5 + i, 2), `IF(${resolve(c.formula, "Model", null, LIVE, true)},"OK","ERROR")`);
  });
  const last = 4 + Math.max(chks.length, 1);
  ws.getCell("A2").value = "Overall"; ws.getCell("A2").font = { bold: true };
  if (chks.length) formula(ws.getCell("B2"), `IF(COUNTIF(B5:B${last},"ERROR")=0,"OK","ERROR")`);
  else ws.getCell("B2").value = "OK";
  ws.getCell("B2").font = { bold: true };
  cellIs(ws, `B2:B${last}`, '"OK"', "C6EFCE");
  cellIs(ws, `B2:B${last}`, '"ERROR"', "FFC7CE");
  ws.getColumn(1).width = 50; ws.getColumn(2).width = 12;
}

cover();
wb.addWorksheet("Summary", { views: [{ showGridLines: false }] });
inputs();
modelSheet("Model", LIVE);
const calc: Record<string, string> = {};
scen.forEach((sc, j) => {
  const nm = "Calc_" + sc.replace(/[^A-Za-z0-9]/g, "").slice(0, 20);
  modelSheet(nm, L(3 + j), true);
  calc[sc] = nm;
});
summary(calc);
checks();
await wb.xlsx.writeFile(out);
console.log(`Wrote ${out}: ${inputRow.size} inputs, ${lineRow.size} lines, ${periods.length} periods, ${ns} scenarios`);
