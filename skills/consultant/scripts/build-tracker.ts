/**
 * build-tracker.ts — build a Project Charter & Status Tracker workbook (.xlsx) from a JSON spec.
 */
const DOC = `
Build a Project Charter & Status Tracker workbook (.xlsx) from a JSON spec.

Usage: npx tsx scripts/build-tracker.ts src/tracker.json out/Client_Project_Tracker_v1.xlsx

Sheets: Dashboard, Charter, Team & RACI, Milestones, RAID, Weekly Status,
Actions & Decisions. Status cells use dropdowns; slip days, risk scores,
overdue flags, and dashboard metrics are live formulas. Dates in the spec
are ISO strings (YYYY-MM-DD). See references/charter-tracker.md.
`;
import ExcelJS from "exceljs";
import { col as L, isoDate, readJson, usage } from "./lib/common.ts";
import { HDR_FILL, HDR_FONT, SUB_FILL, TITLE_FONT, argb, cellIs, expression, formula, listValidation, solid, validate } from "./lib/xlsx.ts";

const positionals = process.argv.slice(2).filter((x) => !x.startsWith("-"));
usage(DOC, positionals, 2);
const [src, out] = positionals;
const s = readJson<Record<string, any>>(src);

const ACC = "1F3864";
const WRAP: Partial<ExcelJS.Alignment> = { wrapText: true, vertical: "top" };
const RED = "FFC7CE", AMBER = "FFEB9C", GREEN = "C6EFCE", GREY = "E7E6E6";
const DATE = "dd-mmm-yyyy";
const MAXR = 200; // rows pre-formatted for future entries
const LAST = 4 + MAXR;

const MS_STATUS = ["Not started", "In progress", "Complete", "At risk", "Delayed", "Cancelled"];
const RAID_TYPES = ["Risk", "Assumption", "Issue", "Dependency"];
const RAID_STATUS = ["Open", "Monitoring", "Closed"];
const ACT_STATUS = ["Open", "In progress", "Done"];
const RAG = ["Green", "Amber", "Red"];

const wb = new ExcelJS.Workbook();
wb.calcProperties.fullCalcOnLoad = true;

function set(ws: ExcelJS.Worksheet, r: number, c: number, v: unknown): ExcelJS.Cell {
  const cell = ws.getCell(r, c);
  if (v !== undefined && v !== null) cell.value = (Array.isArray(v) ? v.join("\n") : v) as ExcelJS.CellValue;
  return cell;
}

function table(ws: ExcelJS.Worksheet, row: number, cols: string[], widths: number[]) {
  cols.forEach((name, i) => {
    const c = ws.getCell(row, i + 1);
    c.value = name; c.fill = HDR_FILL; c.font = HDR_FONT;
    c.alignment = { wrapText: true, vertical: "middle" };
    ws.getColumn(i + 1).width = widths[i];
  });
  ws.views = [{ state: "frozen", ySplit: row }];
  ws.autoFilter = `A${row}:${L(cols.length)}${row + MAXR}`;
}

function rag(ws: ExcelJS.Worksheet, ref: string) {
  cellIs(ws, ref, '"Green"', GREEN);
  cellIs(ws, ref, '"Amber"', AMBER);
  cellIs(ws, ref, '"Red"', RED);
}

function title(ws: ExcelJS.Worksheet, text: string, cell = "A1") {
  ws.getCell(cell).value = text;
  ws.getCell(cell).font = TITLE_FONT;
}

function dashboard() {
  const ws = wb.addWorksheet("Dashboard", { views: [{ showGridLines: false }] });
  ws.getCell("B2").value = `${s.project ?? "Project"} — Value Realisation Dashboard`;
  ws.getCell("B2").font = { bold: true, size: 18, color: argb(ACC) };
  ws.getCell("B3").value = s.client ?? "";
  ws.getCell("B3").font = { italic: true, color: argb("7F7F7F") };
  const latest = (c: string) => `IFERROR(LOOKUP(2,1/('Weekly Status'!$${c}$5:$${c}$${LAST}<>""),'Weekly Status'!$${c}$5:$${c}$${LAST}),"-")`;
  const rows: [string, string | Date | null, string?][] = [
    ["Report date", "=TODAY()", DATE],
    ["Overall RAG (latest week)", "=" + latest("B")],
    ["Latest status headline", "=" + latest("F")],
    ["Milestones total", `=COUNTA(Milestones!$B$5:$B$${LAST})`, "0"],
    ["Milestones complete", `=COUNTIF(Milestones!$F$5:$F$${LAST},"Complete")`, "0"],
    ["% milestones complete", "=IFERROR(C9/C8,0)", "0%"],
    ["Milestones late (forecast > plan)", `=COUNTIF(Milestones!$H$5:$H$${LAST},">0")`, "0"],
    ["Open high risks (score ≥ 15)", `=COUNTIFS(RAID!$A$5:$A$${LAST},"Risk",RAID!$G$5:$G$${LAST},">=15",RAID!$J$5:$J$${LAST},"<>Closed")`, "0"],
    ["Open issues", `=COUNTIFS(RAID!$A$5:$A$${LAST},"Issue",RAID!$J$5:$J$${LAST},"<>Closed")`, "0"],
    ["Overdue actions", `=COUNTIF('Actions & Decisions'!$G$5:$G$${LAST},"OVERDUE")`, "0"],
    ["Project end date", isoDate(s.end) as Date | null, DATE],
    ["Days remaining", '=IF(C15="","",C15-TODAY())', "0"],
  ];
  rows.forEach(([k, v, nf], i) => {
    const r = 5 + i;
    ws.getCell(r, 2).value = k; ws.getCell(r, 2).font = { bold: true };
    const c = ws.getCell(r, 3);
    if (typeof v === "string" && v.startsWith("=")) formula(c, v);
    else if (v !== null) c.value = v;
    c.alignment = { horizontal: "left", wrapText: true, vertical: "top" };
    if (nf) c.numFmt = nf;
  });
  rag(ws, "C6");
  const r = 5 + rows.length + 1;
  ws.getCell(r, 2).value = "RAG definitions"; ws.getCell(r, 2).font = { bold: true, color: argb(ACC) };
  ([["Green", "On track: momentum intact, no sponsor touchpoint needed", GREEN],
    ["Amber", "Headwinds: course-correction plan in flight", AMBER],
    ["Red", "Off track: sponsor alignment and decision required to unblock", RED]] as const).forEach(([k, v, f], i) => {
    const c = ws.getCell(r + 1 + i, 2);
    c.value = k; c.fill = solid(f); c.font = { bold: true };
    ws.getCell(r + 1 + i, 3).value = v;
  });
  ws.getCell(r + 5, 2).value = "Risk score = Likelihood × Impact (1–5 each): ≥15 high, 8–14 medium, ≤7 low.";
  ws.getColumn(1).width = 3; ws.getColumn(2).width = 36; ws.getColumn(3).width = 70;
}

function charter() {
  const ws = wb.addWorksheet("Charter");
  const c = s.charter ?? {};
  title(ws, "Project Charter: north star, swim lanes, and governance guardrails");
  let r = 3;
  const facts: [string, unknown][] = [
    ["Project", s.project], ["Client", s.client], ["Sponsor", c.sponsor], ["Project lead", c.lead],
    ["Client lead", c.client_lead], ["Start date", isoDate(s.start)], ["End date", isoDate(s.end)],
    ["Budget", c.budget], ["Purpose", c.purpose],
  ];
  for (const [k, v] of facts) {
    ws.getCell(r, 1).value = k; ws.getCell(r, 1).font = { bold: true };
    const cell = set(ws, r, 2, v ?? "[TBC]");
    cell.alignment = WRAP;
    if (v instanceof Date) cell.numFmt = DATE;
    r++;
  }
  const block = (heading: string, items: unknown[] | undefined, cols?: string[]) => {
    r++;
    ws.getCell(r, 1).value = heading; ws.getCell(r, 1).font = { bold: true, color: argb(ACC) };
    for (let k = 1; k <= 4; k++) ws.getCell(r, k).fill = SUB_FILL;
    r++;
    if (cols) {
      cols.forEach((n, j) => { ws.getCell(r, j + 1).value = n; ws.getCell(r, j + 1).font = { bold: true }; });
      r++;
    }
    for (const it of items?.length ? items : ["[TBC]"]) {
      const vals = Array.isArray(it) ? it : it && typeof it === "object" ? Object.values(it) : [it];
      vals.forEach((v, j) => (set(ws, r, (cols ? 1 : 2) + j, v).alignment = WRAP));
      if (!cols) ws.getCell(r, 1).value = "•";
      r++;
    }
  };
  block("Objectives & success measures", c.objectives, ["Objective", "Measure", "Target", "By when"]);
  block("In scope", c.scope_in);
  block("Out of scope", c.scope_out);
  block("Governance", c.governance);
  block("Assumptions", c.assumptions);
  block("Constraints", c.constraints);
  r += 2;
  ws.getCell(r, 1).value = "Approved by (Sponsor)"; ws.getCell(r, 1).font = { bold: true };
  ws.getCell(r, 2).value = "Name / signature / date: ____________________";
  ws.getColumn(1).width = 34;
  for (let k = 2; k <= 4; k++) ws.getColumn(k).width = 40;
}

function team() {
  const ws = wb.addWorksheet("Team & RACI");
  title(ws, "Tiger team & RACI: roles, decision rights, and accountability");
  const people: any[] = s.team ?? [];
  table(ws, 4, ["Name", "Organisation", "Role", "Responsibilities", "Time commitment", "Email"], [24, 18, 24, 50, 16, 28]);
  ws.autoFilter = undefined as unknown as string; // filter would collide with the RACI block below
  people.forEach((t, i) => ["name", "org", "role", "responsibilities", "commitment", "email"]
    .forEach((k, j) => (set(ws, 5 + i, j + 1, t[k]).alignment = WRAP)));
  const raci = s.raci;
  if (!raci) return;
  let r = 5 + people.length + 2;
  ws.getCell(r, 1).value = "RACI matrix  (R = Responsible, A = Accountable, C = Consulted, I = Informed)";
  ws.getCell(r, 1).font = { bold: true, color: argb(ACC) };
  r++;
  ["Deliverable / activity", ...raci.people].forEach((n: string, j: number) => {
    const c = ws.getCell(r, j + 1);
    c.value = n; c.fill = HDR_FILL; c.font = HDR_FONT; c.alignment = { wrapText: true, horizontal: "center" };
  });
  const first = r + 1;
  for (const row of raci.rows as string[][]) {
    r++;
    ws.getCell(r, 1).value = row[0];
    row.slice(1).forEach((v, j) => { const c = set(ws, r, j + 2, v); c.alignment = { horizontal: "center" }; });
  }
  const ref = `B${first}:${L(1 + raci.people.length)}${r}`;
  listValidation(ws, ref, ["R", "A", "C", "I", "A/R"]);
  expression(ws, ref, `ISNUMBER(SEARCH("A",B${first}))`, "DCE6F1", true);
}

function milestones() {
  const ws = wb.addWorksheet("Milestones");
  title(ws, "Milestones & deliverables: the value realisation roadmap");
  ws.getCell("A2").value = "Slip days = forecast − planned. RAG: Red if Delayed or slip > 5 days, Amber if At risk or slip > 0, Green otherwise; Complete shows Done (grey).";
  ws.getCell("A2").font = { italic: true, color: argb("7F7F7F") };
  table(ws, 4, ["ID", "Milestone / deliverable", "Phase", "Owner", "Planned date", "Status", "Forecast / actual",
    "Slip (days)", "% complete", "RAG", "Notes"], [7, 42, 14, 18, 13, 13, 15, 10, 11, 9, 40]);
  (s.milestones ?? []).forEach((m: any, i: number) => {
    const vals = [m.id ?? `M${i + 1}`, m.name, m.phase, m.owner, isoDate(m.planned), m.status ?? "Not started",
      isoDate(m.forecast ?? m.planned), null, m.pct ?? (m.status === "Complete" ? 1 : 0), null, m.notes];
    vals.forEach((v, j) => set(ws, 5 + i, j + 1, v));
  });
  for (let i = 5; i <= LAST; i++) {
    ws.getCell(i, 5).numFmt = DATE;
    ws.getCell(i, 7).numFmt = DATE;
    formula(ws.getCell(i, 8), `IF(OR(E${i}="",G${i}=""),"",G${i}-E${i})`);
    ws.getCell(i, 8).numFmt = "0;-0;0";
    ws.getCell(i, 9).numFmt = "0%";
    formula(ws.getCell(i, 10), `IF(B${i}="","",IF(F${i}="Complete","Done",IF(OR(F${i}="Delayed",N(H${i})>5),"Red",` +
      `IF(OR(F${i}="At risk",N(H${i})>0),"Amber","Green"))))`);
    ws.getCell(i, 11).alignment = WRAP;
  }
  listValidation(ws, `F5:F${LAST}`, MS_STATUS);
  rag(ws, `J5:J${LAST}`);
  cellIs(ws, `J5:J${LAST}`, '"Done"', GREY);
}

function raid() {
  const ws = wb.addWorksheet("RAID");
  title(ws, "RAID log — Risks, Assumptions, Issues, Dependencies");
  table(ws, 4, ["Type", "ID", "Description", "Owner", "Likelihood (1-5)", "Impact (1-5)", "Score",
    "Mitigation / response", "Due date", "Status", "Date raised"], [12, 7, 46, 18, 11, 11, 8, 46, 13, 12, 13]);
  (s.raid ?? []).forEach((x: any, i: number) => {
    const vals = [x.type ?? "Risk", x.id ?? `R${i + 1}`, x.description, x.owner, x.likelihood, x.impact, null,
      x.mitigation, isoDate(x.due), x.status ?? "Open", isoDate(x.raised)];
    vals.forEach((v, j) => set(ws, 5 + i, j + 1, v));
  });
  for (let i = 5; i <= LAST; i++) {
    formula(ws.getCell(i, 7), `IF(OR(E${i}="",F${i}=""),"",E${i}*F${i})`);
    ws.getCell(i, 3).alignment = WRAP; ws.getCell(i, 8).alignment = WRAP;
    ws.getCell(i, 9).numFmt = DATE; ws.getCell(i, 11).numFmt = DATE;
  }
  listValidation(ws, `A5:A${LAST}`, RAID_TYPES);
  listValidation(ws, `J5:J${LAST}`, RAID_STATUS);
  validate(ws, `E5:F${LAST}`, { type: "whole", operator: "between", allowBlank: true, formulae: [1, 5] });
  const g = `G5:G${LAST}`;
  expression(ws, g, "AND(ISNUMBER(G5),G5>=15)", RED);
  expression(ws, g, "AND(ISNUMBER(G5),G5>=8)", AMBER);
  expression(ws, g, "ISNUMBER(G5)", GREEN);
}

function weekly() {
  const ws = wb.addWorksheet("Weekly Status");
  title(ws, "Weekly status cadence: add a new row each week to keep real-time visibility; never overwrite history");
  table(ws, 4, ["Week ending", "Overall", "Scope", "Schedule", "Budget", "Headline", "Accomplishments this week",
    "Planned next week", "Blockers / escalations", "Decisions needed"], [13, 10, 10, 10, 10, 40, 46, 46, 36, 36]);
  (s.weekly ?? []).forEach((w: any, i: number) => {
    [isoDate(w.week), w.overall, w.scope, w.schedule, w.budget, w.headline, w.done, w.next, w.blockers, w.decisions]
      .forEach((v, j) => set(ws, 5 + i, j + 1, v));
  });
  for (let i = 5; i <= LAST; i++) {
    ws.getCell(i, 1).numFmt = DATE;
    for (let c = 6; c <= 10; c++) ws.getCell(i, c).alignment = WRAP;
  }
  listValidation(ws, `B5:E${LAST}`, RAG);
  rag(ws, `B5:E${LAST}`);
}

function actions() {
  const ws = wb.addWorksheet("Actions & Decisions");
  title(ws, "Action log: driving accountability at pace");
  table(ws, 4, ["ID", "Action", "Owner", "Raised", "Due", "Status", "Flag"], [7, 50, 18, 13, 13, 13, 11]);
  ws.autoFilter = `A4:G${LAST}`;
  (s.actions ?? []).forEach((x: any, i: number) => {
    [x.id ?? `A${i + 1}`, x.action, x.owner, isoDate(x.raised), isoDate(x.due), x.status ?? "Open"]
      .forEach((v, j) => set(ws, 5 + i, j + 1, v));
  });
  for (let i = 5; i <= LAST; i++) {
    ws.getCell(i, 4).numFmt = DATE; ws.getCell(i, 5).numFmt = DATE;
    ws.getCell(i, 2).alignment = WRAP;
    formula(ws.getCell(i, 7), `IF(OR(B${i}="",F${i}="Done"),"",IF(AND(E${i}<>"",E${i}<TODAY()),"OVERDUE",""))`);
  }
  listValidation(ws, `F5:F${LAST}`, ACT_STATUS);
  cellIs(ws, `G5:G${LAST}`, '"OVERDUE"', RED);
  // Decision log to the right of the action log
  const c0 = 9;
  title(ws, "Decision log: alignment on record", `${L(c0)}1`);
  ([["ID", 7], ["Date", 13], ["Decision", 50], ["Made by", 20], ["Rationale", 40]] as const).forEach(([n, w], j) => {
    const c = ws.getCell(4, c0 + j);
    c.value = n; c.fill = HDR_FILL; c.font = HDR_FONT;
    ws.getColumn(c0 + j).width = w;
  });
  (s.decisions ?? []).forEach((x: any, i: number) => {
    [x.id ?? `D${i + 1}`, isoDate(x.date), x.decision, x.by, x.rationale]
      .forEach((v, j) => (set(ws, 5 + i, c0 + j, v).alignment = WRAP));
  });
  for (let i = 5; i <= LAST; i++) ws.getCell(i, c0 + 1).numFmt = DATE;
  ws.getColumn(c0 - 1).width = 3;
}

dashboard(); charter(); team(); milestones(); raid(); weekly(); actions();
await wb.xlsx.writeFile(out);
console.log(`Wrote ${out}: ${(s.milestones ?? []).length} milestones, ${(s.raid ?? []).length} RAID items, ` +
  `${(s.weekly ?? []).length} weekly updates, ${(s.actions ?? []).length} actions`);
