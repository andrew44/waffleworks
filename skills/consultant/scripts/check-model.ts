/**
 * check-model.ts — recalculate an .xlsx with LibreOffice and report problems.
 */
const DOC = `
Recalculate an .xlsx with LibreOffice (if installed) and report problems.

Usage: npx tsx scripts/check-model.ts file.xlsx [--keep]

Reports: formula error values (#REF!, #NAME?, #DIV/0!, #VALUE!, #N/A, #NUM!),
the Checks!B2 overall flag if present, and the Summary sheet values.
With --keep, the recalculated copy is written next to the input as
<name>.recalc.xlsx. Exit code 1 if any error or failed check is found.
Without LibreOffice, only formula syntax (balanced parentheses) is checked.
`;
import { execFileSync, spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, extname, join, resolve } from "node:path";
import ExcelJS from "exceljs";
import { fail, usage } from "./lib/common.ts";

const positionals = process.argv.slice(2).filter((x) => !x.startsWith("-"));
usage(DOC, positionals, 1);
const path = resolve(positionals[0]);
const keep = process.argv.includes("--keep");
const ERRORS = ["#REF!", "#NAME?", "#DIV/0!", "#VALUE!", "#N/A", "#NUM!", "#NULL!", "Err:"];

function which(cmd: string): string | null {
  const r = spawnSync("sh", ["-c", `command -v ${cmd}`], { encoding: "utf8" });
  return r.status === 0 ? r.stdout.trim() : null;
}

function recalc(file: string): string | null {
  const soffice = which("soffice") ?? which("libreoffice");
  if (!soffice) return null;
  const tmp = mkdtempSync(join(tmpdir(), "recalc-"));
  try {
    execFileSync(soffice, ["--headless", "--calc", "--convert-to", "xlsx", "--outdir", tmp, file],
      { stdio: "pipe", timeout: 180_000 });
  } catch (e) {
    fail(`LibreOffice recalculation failed (is another soffice running?): ${(e as Error).message}`);
  }
  const out = join(tmp, basename(file));
  if (!existsSync(out)) fail("LibreOffice produced no output (is another soffice instance running?)");
  return out;
}

/** The displayed value of a cell: formula result, rich text, or plain value. */
function shown(v: ExcelJS.CellValue): unknown {
  if (v && typeof v === "object") {
    if ("result" in v) return shown((v as ExcelJS.CellFormulaValue).result as ExcelJS.CellValue);
    if ("error" in v) return (v as ExcelJS.CellErrorValue).error;
    if ("richText" in v) return (v as ExcelJS.CellRichTextValue).richText.map((t) => t.text).join("");
  }
  return v;
}

const fmtVal = (v: unknown) =>
  v === null || v === undefined ? "" : typeof v === "number" && !Number.isInteger(v)
    ? v.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : v instanceof Date ? v.toISOString().slice(0, 10) : String(v);

const recalced = recalc(path);
const wb = new ExcelJS.Workbook();
let status = 0;

if (!recalced) {
  console.log("LibreOffice not found: cannot recalculate; checking formulas syntactically only.");
  await wb.xlsx.readFile(path);
  const bad: string[] = [];
  wb.eachSheet((ws) => ws.eachRow((row) => row.eachCell((c) => {
    const f = (c.value as ExcelJS.CellFormulaValue | null)?.formula;
    if (f && (f.match(/\(/g) ?? []).length !== (f.match(/\)/g) ?? []).length) bad.push(`${ws.name}!${c.address}`);
  })));
  console.log("Unbalanced parentheses: " + (bad.length ? bad.join(", ") : "none"));
  process.exit(bad.length ? 1 : 0);
}

await wb.xlsx.readFile(recalced);
const problems: string[] = [];
wb.eachSheet((ws) => ws.eachRow((row) => row.eachCell((c) => {
  const v = shown(c.value);
  if (typeof v === "string" && ERRORS.some((e) => v.startsWith(e))) problems.push(`${ws.name}!${c.address} = ${v}`);
})));
if (problems.length) {
  status = 1;
  console.log(`${problems.length} formula errors:`);
  problems.slice(0, 50).forEach((p) => console.log("  " + p));
} else console.log("No formula errors.");

const checks = wb.getWorksheet("Checks");
if (checks) {
  const flag = shown(checks.getCell("B2").value);
  console.log(`Checks overall: ${flag}`);
  if (flag !== "OK") {
    status = 1;
    checks.eachRow((row, n) => {
      if (n >= 5 && row.getCell(1).value && shown(row.getCell(2).value) !== "OK")
        console.log(`  failed: ${row.getCell(1).value} -> ${shown(row.getCell(2).value)}`);
    });
  }
}

const summary = wb.getWorksheet("Summary");
if (summary) {
  console.log("Summary:");
  summary.eachRow((row, n) => {
    if (n < 4) return;
    const vals = (row.values as ExcelJS.CellValue[]).slice(1).map((v) => fmtVal(shown(v)));
    if (vals.some(Boolean)) console.log("  " + vals.join(" | "));
  });
}

if (keep) {
  const dst = join(dirname(path), basename(path, extname(path)) + ".recalc.xlsx");
  copyFileSync(recalced, dst);
  console.log(`Recalculated copy: ${dst}`);
}
rmSync(dirname(recalced), { recursive: true, force: true });
process.exit(status);
