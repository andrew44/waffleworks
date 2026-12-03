// Shared exceljs styling helpers for the model and tracker builders.
import type ExcelJS from "exceljs";

export const argb = (hex: string) => ({ argb: "FF" + hex.toUpperCase() });
export const solid = (hex: string): ExcelJS.Fill => ({ type: "pattern", pattern: "solid", fgColor: argb(hex) });
/** Conditional-format fills use bgColor. */
export const cfFill = (hex: string): ExcelJS.Fill => ({ type: "pattern", pattern: "solid", bgColor: argb(hex) });

export const HDR_FILL = solid("1F3864");
export const HDR_FONT: Partial<ExcelJS.Font> = { bold: true, color: argb("FFFFFF") };
export const SUB_FILL = solid("DCE6F1");
export const TITLE_FONT: Partial<ExcelJS.Font> = { bold: true, size: 14, color: argb("1F3864") };

export function header(ws: ExcelJS.Worksheet, row: number, values: string[], start = 1): void {
  values.forEach((v, i) => {
    const c = ws.getCell(row, start + i);
    c.value = v;
    c.fill = HDR_FILL;
    c.font = HDR_FONT;
    c.alignment = { horizontal: i ? "center" : "left", vertical: "middle", wrapText: true };
  });
}

/** Set a formula; accepts with or without a leading "=". */
export function formula(cell: ExcelJS.Cell, f: string): void {
  cell.value = { formula: f.replace(/^=/, "") } as ExcelJS.CellFormulaValue;
}

/** Apply one data validation to a whole range (a single <dataValidation sqref> entry). */
export function validate(ws: ExcelJS.Worksheet, range: string, v: ExcelJS.DataValidation): void {
  (ws as unknown as { dataValidations: { add(a: string, v: ExcelJS.DataValidation): void } }).dataValidations.add(range, v);
}

export function listValidation(ws: ExcelJS.Worksheet, range: string, options: string[]): void {
  validate(ws, range, { type: "list", allowBlank: true, formulae: [`"${options.join(",")}"`] });
}

let priority = 1;
export function cellIs(ws: ExcelJS.Worksheet, ref: string, value: string, hex: string, bold = false): void {
  ws.addConditionalFormatting({ ref, rules: [{ type: "cellIs", operator: "equal", formulae: [value], priority: priority++,
    style: { fill: cfFill(hex), ...(bold ? { font: { bold: true } } : {}) } }] });
}
export function expression(ws: ExcelJS.Worksheet, ref: string, f: string, hex: string, bold = false): void {
  ws.addConditionalFormatting({ ref, rules: [{ type: "expression", formulae: [f], priority: priority++,
    style: { fill: cfFill(hex), ...(bold ? { font: { bold: true } } : {}) } }] });
}
