/**
 * build-deck.ts — build a 16:9 executive slide deck (.pptx) from a JSON spec.
 */
const DOC = `
Build a 16:9 executive slide deck (.pptx) from a JSON spec.

Usage: npx tsx scripts/build-deck.ts src/deck.json out/Client_Deck_v1.pptx

Spec top level: {"title", "client", "date", "accent": "1F3864", "confidential": true,
                 "slides": [ {...}, ... ]}
Slide types: title, section, bullets, two_column, chart, table, kpis,
             recommendation, timeline. See references/deck.md for fields.
`;
import pptxgen from "pptxgenjs";
import { ACCENT, fail, readJson, usage } from "./lib/common.ts";

type Bullet = string | { text: string; sub?: string[] };
type Slide = Record<string, any> & { type?: string; title?: string; source?: string; notes?: string };
type Spec = { title?: string; client?: string; date?: string; accent?: string; confidential?: boolean; slides: Slide[] };

const positionals = process.argv.slice(2).filter((x) => !x.startsWith("-"));
usage(DOC, positionals, 2);
const [src, out] = positionals;
const spec = readJson<Spec>(src);

const W = 13.333, H = 7.5, M = 0.6;
const DARK = "262626", GREY = "7F7F7F", LIGHT = "F2F2F2", WHITE = "FFFFFF";
const PALETTE = ["1F3864", "2E75B6", "9DC3E6", "A5A5A5", "C55A11", "70AD47"];
const accent = (spec.accent ?? ACCENT).toUpperCase();
const FONT = "Calibri";
const BODY_Y = 1.65, BODY_H = H - BODY_Y - 0.65;

const pptx = new pptxgen();
pptx.layout = "LAYOUT_WIDE";
pptx.title = spec.title ?? "";
let page = 0;

type TextOpts = { size?: number; bold?: boolean; color?: string; align?: "left" | "center" | "right"; valign?: "top" | "middle" | "bottom" };
function text(s: pptxgen.Slide, x: number, y: number, w: number, h: number, t: string, o: TextOpts = {}) {
  s.addText(t, {
    x, y, w, h, fontFace: FONT, fontSize: o.size ?? 16, bold: o.bold ?? false, color: o.color ?? DARK,
    align: o.align ?? "left", valign: o.valign ?? "top", margin: 4, fit: "shrink",
  });
}

function rect(s: pptxgen.Slide, x: number, y: number, w: number, h: number, fill: string) {
  s.addShape(pptx.ShapeType.rect, { x, y, w, h, fill: { color: fill }, line: { type: "none" } });
}

function bullets(s: pptxgen.Slide, x: number, y: number, w: number, h: number, items: Bullet[], size = 18) {
  const rows: pptxgen.TextProps[] = [];
  for (const it of items) {
    const main = typeof it === "string" ? it : it.text;
    rows.push({ text: main, options: { bullet: { indent: 18 }, fontSize: size, color: DARK, paraSpaceAfter: 8, breakLine: true } });
    if (typeof it !== "string") {
      for (const sub of it.sub ?? []) {
        rows.push({ text: sub, options: { bullet: { code: "2013", indent: 18 }, indentLevel: 1, fontSize: size - 3,
          color: GREY, paraSpaceAfter: 4, breakLine: true } });
      }
    }
  }
  s.addText(rows, { x, y, w, h, fontFace: FONT, valign: "top", margin: 4 });
}

/** Common chrome for content slides: action title, rule, footer, notes. */
function frame(sp: Slide): pptxgen.Slide {
  const s = pptx.addSlide();
  page++;
  text(s, M, 0.35, W - 2 * M, 1.0, sp.title ?? "", { size: 24, bold: true, color: accent, valign: "bottom" });
  rect(s, M, 1.42, W - 2 * M, 0.025, accent);
  const footY = H - 0.45;
  if (sp.source) text(s, M, footY, 8.5, 0.3, "Source: " + sp.source, { size: 9, color: GREY });
  let right = `${spec.client ?? ""}  |  ${page}`;
  if (spec.confidential ?? true) right = "Confidential  |  " + right;
  text(s, W - M - 4, footY, 4, 0.3, right, { size: 9, color: GREY, align: "right" });
  if (sp.notes) s.addNotes(sp.notes);
  return s;
}

const slideTypes: Record<string, (sp: Slide) => void> = {
  title(sp) {
    const s = pptx.addSlide();
    page++;
    rect(s, 0, 0, W, H, accent);
    rect(s, M, 4.35, 1.2, 0.05, WHITE);
    text(s, M, 1.8, W - 2 * M, 2.4, sp.title ?? spec.title ?? "", { size: 40, bold: true, color: WHITE, valign: "bottom" });
    text(s, M, 4.6, W - 2 * M, 1.0, sp.subtitle ?? "", { size: 20, color: WHITE });
    const meta = [spec.client, sp.date ?? spec.date].filter(Boolean).join("  |  ");
    text(s, M, H - 1.1, W - 2 * M, 0.5, meta, { size: 14, color: WHITE });
    if (sp.notes) s.addNotes(sp.notes);
  },

  section(sp) {
    const s = pptx.addSlide();
    page++;
    rect(s, 0, 0, 0.35, H, accent);
    text(s, 1.0, 2.6, W - 2, 1.2, sp.title ?? "", { size: 36, bold: true, color: accent, valign: "bottom" });
    if (sp.subtitle) text(s, 1.0, 3.9, W - 2, 1.0, sp.subtitle, { size: 18, color: GREY });
    if (sp.notes) s.addNotes(sp.notes);
  },

  bullets(sp) {
    const s = frame(sp);
    bullets(s, M, BODY_Y + 0.1, W - 2 * M, BODY_H, sp.bullets ?? [], sp.size ?? 20);
  },

  two_column(sp) {
    const s = frame(sp);
    const cw = (W - 2 * M - 0.5) / 2;
    (["left", "right"] as const).forEach((key, i) => {
      const c = sp[key] ?? {};
      const x = M + i * (cw + 0.5);
      rect(s, x, BODY_Y + 0.1, cw, 0.55, i === 0 ? accent : "2E75B6");
      text(s, x + 0.15, BODY_Y + 0.1, cw - 0.3, 0.55, c.heading ?? "", { size: 16, bold: true, color: WHITE, valign: "middle" });
      bullets(s, x, BODY_Y + 0.8, cw, BODY_H - 0.8, c.bullets ?? [], 16);
    });
  },

  chart(sp) {
    const s = frame(sp);
    const c = sp.chart;
    const kind: string = c.type ?? "column";
    const take: Bullet[] | undefined = sp.takeaways;
    const cw = (W - 2 * M) * (take ? 0.64 : 1);
    const pie = kind === "pie" || kind === "doughnut";
    const data = c.series.map((ser: any) => ({ name: ser.name, labels: c.categories, values: ser.values }));
    const nf: string = c.number_format ?? "#,##0";
    const type = ({ bar: "bar", column: "bar", stacked: "bar", stacked_bar: "bar", line: "line",
      pie: "pie", doughnut: "doughnut" } as Record<string, pptxgen.CHART_NAME>)[kind];
    if (!type) fail(`Unknown chart type: ${kind}`);
    const horizontal = kind === "bar" || kind === "stacked_bar";
    const colors = pie ? PALETTE : c.series.map((ser: any, i: number) => ser.color ?? PALETTE[i % PALETTE.length]);
    s.addChart(type, data, {
      x: M, y: BODY_Y + 0.1, w: cw, h: BODY_H - 0.1,
      showTitle: false, fontFace: FONT,
      barDir: horizontal ? "bar" : "col",
      barGrouping: kind.startsWith("stacked") ? "stacked" : "clustered",
      barGapWidthPct: 60,
      // list categories top-to-bottom in the order given ("maxMin" is supported at
      // runtime but missing from pptxgenjs's type definitions)
      catAxisOrientation: (horizontal ? "maxMin" : "minMax") as "minMax",
      chartColors: colors,
      showLegend: c.series.length > 1 || pie, legendPos: "b", legendFontSize: 12,
      showValue: (c.data_labels ?? true) && !(pie && c.percent),
      showPercent: pie && !!c.percent,
      dataLabelFormatCode: nf, dataLabelFontSize: 11, dataLabelColor: DARK,
      valAxisLabelFormatCode: nf, valAxisLabelFontSize: 12, catAxisLabelFontSize: 12,
      valGridLine: { color: "D9D9D9", style: "solid", size: 0.5 }, catGridLine: { style: "none" },
      valAxisLineShow: false,
      lineSize: 2.5, lineDataSymbol: "circle", lineDataSymbolSize: 7,
      showValAxisTitle: !!c.axis_title, valAxisTitle: c.axis_title,
    });
    if (take) {
      const x = M + cw + 0.3, w = W - M - x;
      rect(s, x, BODY_Y + 0.1, w, BODY_H - 0.1, LIGHT);
      text(s, x + 0.2, BODY_Y + 0.25, w - 0.4, 0.4, "So what: key insights", { size: 14, bold: true, color: accent });
      bullets(s, x + 0.15, BODY_Y + 0.75, w - 0.3, BODY_H - 0.9, take, 14);
    }
  },

  table(sp) {
    const s = frame(sp);
    const cols: string[] = sp.columns, rows: string[][] = sp.rows;
    const hl: number | undefined = sp.highlight_row;
    const n = rows.length + 1;
    const size = n <= 7 ? 14 : n <= 10 ? 12 : 10;
    const rowH = Math.min(0.55, (BODY_H - 0.2) / n);
    const head = cols.map((c) => ({ text: c, options: { bold: true, color: WHITE, fill: { color: accent } } }));
    const body = rows.map((r, i) => cols.map((_, j) => {
      const isHl = hl === i;
      return { text: String(r[j] ?? ""), options: {
        bold: isHl || j === 0, color: DARK, fill: { color: isHl ? "DCE6F1" : i % 2 ? LIGHT : WHITE } } };
    }));
    s.addTable([head, ...body], {
      x: M, y: BODY_Y + 0.15, w: W - 2 * M, rowH, fontFace: FONT, fontSize: size, valign: "middle",
      border: { type: "solid", pt: 0.5, color: "BFBFBF" }, margin: 0.08,
    });
  },

  kpis(sp) {
    const s = frame(sp);
    const kp: any[] = sp.kpis.slice(0, 4);
    const gap = 0.35, bw = (W - 2 * M - gap * (kp.length - 1)) / kp.length;
    const y = BODY_Y + 0.6, bh = 3.2;
    kp.forEach((k, i) => {
      const x = M + i * (bw + gap);
      rect(s, x, y, bw, bh, LIGHT);
      rect(s, x, y, bw, 0.1, accent);
      text(s, x, y + 0.5, bw, 1.2, k.value, { size: 44, bold: true, color: accent, align: "center", valign: "middle" });
      text(s, x + 0.2, y + 1.8, bw - 0.4, 0.8, k.label, { size: 16, align: "center" });
      if (k.delta) text(s, x + 0.2, y + 2.55, bw - 0.4, 0.5, k.delta, { size: 13, color: GREY, align: "center" });
    });
    if (sp.caption) text(s, M, y + bh + 0.3, W - 2 * M, 0.8, sp.caption, { size: 14, color: GREY });
  },

  recommendation(sp) {
    const s = frame(sp);
    const y = BODY_Y + 0.1;
    rect(s, M, y, W - 2 * M, 1.1, accent);
    text(s, M + 0.3, y, W - 2 * M - 0.6, 1.1, sp.recommendation ?? "", { size: 20, bold: true, color: WHITE, valign: "middle" });
    const cw = (W - 2 * M - 0.5) / 2, y2 = y + 1.35;
    [["Why", "rationale"], ["Impact", "impact"]].forEach(([head, key], i) => {
      const x = M + i * (cw + 0.5);
      text(s, x, y2, cw, 0.45, head, { size: 16, bold: true, color: accent });
      rect(s, x, y2 + 0.45, cw, 0.014, GREY);
      bullets(s, x, y2 + 0.6, cw, BODY_H - 2.1, sp[key] ?? [], 15);
    });
  },

  timeline(sp) {
    const s = frame(sp);
    const ph: any[] = sp.phases.slice(0, 5);
    const gap = 0.12, bw = (W - 2 * M - gap * (ph.length - 1)) / ph.length;
    const y = BODY_Y + 0.3;
    ph.forEach((p, i) => {
      const x = M + i * (bw + gap);
      s.addText(p.name, {
        shape: i ? pptx.ShapeType.chevron : pptx.ShapeType.homePlate, x, y, w: bw, h: 0.9,
        fill: { color: PALETTE[i % 3] }, line: { type: "none" }, align: "center", valign: "middle",
        fontFace: FONT, fontSize: 15, bold: true, color: i < 2 ? WHITE : DARK,
      });
      text(s, x, y + 1.0, bw, 0.4, p.dates ?? "", { size: 13, bold: true, color: GREY, align: "center" });
      bullets(s, x, y + 1.5, bw, BODY_H - 1.8, p.items ?? [], 13);
    });
  },
};

for (const sp of spec.slides) {
  const fn = slideTypes[sp.type ?? "bullets"];
  if (!fn) fail(`Unknown slide type: ${sp.type}`);
  fn(sp);
}
await pptx.writeFile({ fileName: out });
console.log(`Wrote ${out} (${page} slides)`);
