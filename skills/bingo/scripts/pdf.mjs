// A tiny, dependency-free PDF writer for printable greyscale bingo cards.
// Uses the PDF standard fonts (Helvetica, Helvetica-Bold, Courier-Bold), so nothing is
// embedded, and draws only in DeviceGray, so every printer renders it the same way.
import { deflateSync } from "node:zlib";

export const PAPER = { a4: [595.28, 841.89], letter: [612, 792] };

// Glyph widths (per 1000 em) for characters 32-126, from the standard Adobe AFM files.
const HB = [278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584];
const HR = [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
// Non-ASCII characters we map into WinAnsiEncoding: [byte, bold width, regular width].
const EXTRA = {
  "‘": [0x91, 278, 222], "’": [0x92, 278, 222], "“": [0x93, 500, 333], "”": [0x94, 500, 333],
  "–": [0x96, 556, 556], "—": [0x97, 1000, 1000], "…": [0x85, 1000, 1000], "•": [0x95, 350, 350],
  "‑": [0x2d, 333, 333], " ": [0x20, 278, 278], "€": [0x80, 556, 556], "£": [0xa3, 556, 556],
};
const FONTS = { bold: "F1", regular: "F2", mono: "F3" };

/** Map a JS string to WinAnsi bytes (as a latin1 string) for the PDF. */
function encode(str) {
  let out = "";
  for (const ch of String(str)) {
    const cp = ch.codePointAt(0);
    if (cp >= 32 && cp <= 126) out += ch;
    else if (EXTRA[ch]) out += String.fromCharCode(EXTRA[ch][0]);
    else if (cp >= 0xa0 && cp <= 0xff) out += ch;
    else out += "?";
  }
  return out;
}

export function textWidth(str, font, size) {
  if (font === "mono") return [...String(str)].length * 600 * size / 1000;
  const table = font === "bold" ? HB : HR;
  let w = 0;
  for (const ch of String(str)) {
    const cp = ch.codePointAt(0);
    if (cp >= 32 && cp <= 126) w += table[cp - 32];
    else if (EXTRA[ch]) w += EXTRA[ch][font === "bold" ? 1 : 2];
    else w += 556;
  }
  return w * size / 1000;
}

const pdfString = (s) => `(${encode(s).replace(/[\\()]/g, (c) => `\\${c}`)})`;
const n = (x) => (Math.round(x * 100) / 100).toString();

/** Collects drawing operators for one page. Coordinates are top-left based, in points. */
export class Page {
  constructor(width, height) { this.w = width; this.h = height; this.ops = []; }
  y(top) { return this.h - top; }
  push(...ops) { this.ops.push(...ops); return this; }
  gray(fill, stroke = fill) { return this.push(`${n(fill)} g ${n(stroke)} G`); }
  lineWidth(w) { return this.push(`${n(w)} w`); }
  dash(on = 0, off = 0) { return this.push(on ? `[${n(on)} ${n(off)}] 0 d` : "[] 0 d"); }
  save() { return this.push("q"); }
  restore() { return this.push("Q"); }

  roundRectPath(x, top, w, h, r) {
    const k = 0.5523 * r, b = this.y(top + h), t = this.y(top);
    return this.push(
      `${n(x + r)} ${n(b)} m`, `${n(x + w - r)} ${n(b)} l`,
      `${n(x + w - r + k)} ${n(b)} ${n(x + w)} ${n(b + r - k)} ${n(x + w)} ${n(b + r)} c`,
      `${n(x + w)} ${n(t - r)} l`,
      `${n(x + w)} ${n(t - r + k)} ${n(x + w - r + k)} ${n(t)} ${n(x + w - r)} ${n(t)} c`,
      `${n(x + r)} ${n(t)} l`,
      `${n(x + r - k)} ${n(t)} ${n(x)} ${n(t - r + k)} ${n(x)} ${n(t - r)} c`,
      `${n(x)} ${n(b + r)} l`,
      `${n(x)} ${n(b + r - k)} ${n(x + r - k)} ${n(b)} ${n(x + r)} ${n(b)} c`, "h");
  }
  roundRect(x, top, w, h, r, mode = "B") { return this.roundRectPath(x, top, w, h, r).push(mode); }
  rect(x, top, w, h, mode = "f") { return this.push(`${n(x)} ${n(this.y(top + h))} ${n(w)} ${n(h)} re ${mode}`); }
  line(x1, t1, x2, t2) { return this.push(`${n(x1)} ${n(this.y(t1))} m ${n(x2)} ${n(this.y(t2))} l S`); }

  /** Text with its baseline at `top` (from the page top). align: left | center | right. */
  text(str, x, top, { font = "regular", size = 10, align = "left", spacing = 0 } = {}) {
    const extra = spacing * Math.max(0, [...String(str)].length - 1);
    const w = textWidth(str, font, size) + extra;
    const left = align === "center" ? x - w / 2 : align === "right" ? x - w : x;
    return this.push(`BT /${FONTS[font]} ${n(size)} Tf ${n(spacing)} Tc ${n(left)} ${n(this.y(top))} Td ${pdfString(str)} Tj ET`);
  }
  /** Rotate subsequent drawing by `deg` around (cx, ctop). Pair with save()/restore(). */
  rotate(deg, cx, ctop) {
    const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), X = cx, Y = this.y(ctop);
    return this.push(`${n(c)} ${n(s)} ${n(-s)} ${n(c)} ${n(X - c * X + s * Y)} ${n(Y - s * X - c * Y)} cm`);
  }
}

/** Greedy word wrap. Returns lines, or null if a single word is wider than maxWidth. */
export function wrap(str, font, size, maxWidth) {
  const words = String(str).split(/\s+/).filter(Boolean);
  const lines = [];
  let cur = "";
  for (const w of words) {
    if (textWidth(w, font, size) > maxWidth) return null;
    const next = cur ? `${cur} ${w}` : w;
    if (textWidth(next, font, size) <= maxWidth) cur = next;
    else { lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur);
  return lines;
}

/** Serialise pages into a PDF file (Buffer). */
export function buildPdf(pages, { title = "Bingo" } = {}) {
  const objs = [];
  const add = (body) => { objs.push(body); return objs.length; };
  const catalog = add(null);
  const pagesObj = add(null);
  const font = (base) => add(`<< /Type /Font /Subtype /Type1 /BaseFont /${base} /Encoding /WinAnsiEncoding >>`);
  const f1 = font("Helvetica-Bold"), f2 = font("Helvetica"), f3 = font("Courier-Bold");
  const info = add(`<< /Title ${pdfString(title)} /Producer (waffleworks bingo) >>`);
  const kids = [];
  for (const p of pages) {
    const data = deflateSync(Buffer.from(p.ops.join("\n"), "latin1"));
    const content = add({ stream: data });
    kids.push(add(`<< /Type /Page /Parent ${pagesObj} 0 R /MediaBox [0 0 ${n(p.w)} ${n(p.h)}] ` +
      `/Resources << /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R /F3 ${f3} 0 R >> >> /Contents ${content} 0 R >>`));
  }
  objs[catalog - 1] = `<< /Type /Catalog /Pages ${pagesObj} 0 R >>`;
  objs[pagesObj - 1] = `<< /Type /Pages /Kids [${kids.map((k) => `${k} 0 R`).join(" ")}] /Count ${kids.length} >>`;

  const chunks = [Buffer.from("%PDF-1.4\n%\xe2\xe3\xcf\xd3\n", "latin1")];
  let offset = chunks[0].length;
  const offsets = [];
  objs.forEach((o, i) => {
    offsets.push(offset);
    const parts = typeof o === "string"
      ? [Buffer.from(`${i + 1} 0 obj\n${o}\nendobj\n`, "latin1")]
      : [Buffer.from(`${i + 1} 0 obj\n<< /Length ${o.stream.length} /Filter /FlateDecode >>\nstream\n`, "latin1"),
         o.stream, Buffer.from("\nendstream\nendobj\n", "latin1")];
    for (const b of parts) { chunks.push(b); offset += b.length; }
  });
  const xref = [`xref\n0 ${objs.length + 1}\n`, "0000000000 65535 f \n",
    ...offsets.map((o) => `${String(o).padStart(10, "0")} 00000 n \n`),
    `trailer\n<< /Size ${objs.length + 1} /Root ${catalog} 0 R /Info ${info} 0 R >>\nstartxref\n${offset}\n%%EOF\n`].join("");
  chunks.push(Buffer.from(xref, "latin1"));
  return Buffer.concat(chunks);
}
