#!/usr/bin/env node
// Two-by-two: draws a consultant's 2x2 matrix. No dependencies: Node >= 20.
//
//   node two-by-two.mjs <spec.json> [out.svg] [--ascii]
//
// Writes an SVG (opens in any browser, drops into a slide or a doc) and/or prints an ASCII
// version with a numbered legend, for chat. The spec:
//
//   {
//     "title": "Where should we go for lunch?",
//     "subtitle": "Strategic lunch options assessment",              (optional)
//     "x": { "label": "Ease of execution", "low": "Hard", "high": "Easy" },
//     "y": { "label": "Strategic value", "low": "Low", "high": "High" },
//     "quadrants": { "topLeft": "Big bets", "topRight": "Quick wins",
//                    "bottomLeft": "Money pits", "bottomRight": "Fill-ins" },
//     "highlight": "topRight",                                        (optional; the default)
//     "items": [ { "label": "Café next door", "x": 9, "y": 7 } ],    (x and y from 0 to 10)
//     "source": "Source: team workshop. Positions are directional."  (optional)
//   }
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export const QUADRANTS = ["topLeft", "topRight", "bottomLeft", "bottomRight"];
export const MAX_ITEMS = 30;

const text = (v) => (typeof v === "string" ? v.trim() : "");

/** Check a spec and return a clean copy, or throw an Error that says what to fix. */
export function validate(spec) {
  const problems = [];
  if (!spec || typeof spec !== "object") throw new Error("the spec must be a JSON object");
  if (!text(spec.title)) problems.push("title is required");
  const axis = (name) => {
    const a = spec[name] ?? {};
    for (const k of ["label", "low", "high"]) if (!text(a[k])) problems.push(`${name}.${k} is required`);
    return { label: text(a.label), low: text(a.low), high: text(a.high) };
  };
  const x = axis("x");
  const y = axis("y");
  const quadrants = {};
  for (const q of QUADRANTS) {
    quadrants[q] = text(spec.quadrants?.[q]);
    if (!quadrants[q]) problems.push(`quadrants.${q} is required`);
  }
  const highlight = spec.highlight ?? "topRight";
  if (highlight !== null && highlight !== "none" && !QUADRANTS.includes(highlight)) {
    problems.push(`highlight must be one of ${QUADRANTS.join(", ")} or "none"`);
  }
  const items = Array.isArray(spec.items) ? spec.items : [];
  if (!items.length) problems.push("items needs at least one { label, x, y }");
  if (items.length > MAX_ITEMS) problems.push(`at most ${MAX_ITEMS} items fit on a 2x2 (got ${items.length})`);
  const clean = items.slice(0, MAX_ITEMS).map((it, i) => {
    const label = text(it?.label);
    if (!label) problems.push(`items[${i}].label is required`);
    for (const k of ["x", "y"]) {
      const v = it?.[k];
      if (typeof v !== "number" || !Number.isFinite(v) || v < 0 || v > 10) problems.push(`items[${i}].${k} must be a number from 0 to 10`);
    }
    return { n: i + 1, label, x: Number(it?.x), y: Number(it?.y) };
  });
  if (problems.length) throw new Error(problems.join("; "));
  return {
    title: text(spec.title), subtitle: text(spec.subtitle), source: text(spec.source),
    x, y, quadrants, highlight: highlight === "none" ? null : highlight, items: clean,
  };
}

/** Which quadrant a point is in. On a midline, it goes up and right: consultants are optimists. */
export function quadrantOf({ x, y }) {
  return `${y >= 5 ? "top" : "bottom"}${x >= 5 ? "Right" : "Left"}`;
}

/** Items grouped by quadrant, in the order the spec gave them. */
export function byQuadrant(spec) {
  const out = Object.fromEntries(QUADRANTS.map((q) => [q, []]));
  for (const it of spec.items) out[quadrantOf(it)].push(it);
  return out;
}

export const escapeXml = (s) => String(s)
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

const truncate = (s, n) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

// Layout, in SVG user units.
const CANVAS_W = 1000;
const PLOT = { x: 170, y: 150, size: 620, gap: 6 };
const FONT = "Inter, 'Segoe UI', Helvetica, Arial, sans-serif";
const INK = "#0b1f3a";
const MUTED = "#5b6b80";
const ACCENT = "#0f766e";
const TINT = "#f1f4f8";
const TINT_HIGHLIGHT = "#d9f2ec";
const LABEL_SIZE = 14;
const charWidth = (size) => size * 0.56;

const overlaps = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/**
 * Place each item's label next to its dot, avoiding other labels and dots where it can.
 * Tries to keep each label inside its own quadrant (`regionOf(item)`) first, then anywhere
 * inside `bounds`, so a label only crosses into another quadrant when there's no room.
 * `obstacles` are other boxes to keep clear of, such as the quadrant names.
 */
export function placeLabels(items, toPx, bounds, regionOf = () => bounds, obstacles = []) {
  const dotBoxes = items.map((it) => {
    const [cx, cy] = toPx(it);
    return { x: cx - 12, y: cy - 12, w: 24, h: 24 };
  }).concat(obstacles);
  const placed = [];
  const order = [...items].sort((a, b) => b.y - a.y || a.x - b.x);
  const result = new Map();
  for (const it of order) {
    const [cx, cy] = toPx(it);
    const label = truncate(it.label, 34);
    const w = label.length * charWidth(LABEL_SIZE);
    const h = LABEL_SIZE + 4;
    const candidates = [
      { anchor: "start", x: cx + 16, y: cy + 5 },
      { anchor: "end", x: cx - 16, y: cy + 5 },
      { anchor: "middle", x: cx, y: cy - 18 },
      { anchor: "middle", x: cx, y: cy + 30 },
    ];
    for (let k = 1; k <= 4; k++) {
      candidates.push({ anchor: "start", x: cx + 16, y: cy + 5 - 20 * k }, { anchor: "start", x: cx + 16, y: cy + 5 + 20 * k });
    }
    const box = (c) => ({ x: c.anchor === "start" ? c.x : c.anchor === "end" ? c.x - w : c.x - w / 2, y: c.y - LABEL_SIZE, w, h });
    const fits = (c, r) => {
      const b = box(c);
      return b.x >= r.x && b.x + b.w <= r.x + r.w && b.y >= r.y && b.y + b.h <= r.y + r.h
        && !placed.some((p) => overlaps(b, p)) && !dotBoxes.some((d) => overlaps(b, d));
    };
    const region = regionOf(it);
    const choice = candidates.find((c) => fits(c, region)) ?? candidates.find((c) => fits(c, bounds)) ?? candidates.find((c) => {
      const b = box(c);
      return b.x >= bounds.x && b.x + b.w <= bounds.x + bounds.w;
    }) ?? candidates[0];
    placed.push(box(choice));
    result.set(it.n, { ...choice, label });
  }
  return result;
}

/** The matrix as a standalone SVG document. */
export function toSvg(input) {
  const spec = validate(input);
  const { x: px, y: py, size, gap } = PLOT;
  const half = (size - gap) / 2;
  const bottom = py + size;
  const footerY = bottom + 110;
  const height = footerY + (spec.source ? 30 : 10);
  const toPx = ({ x, y }) => [px + (x / 10) * size, py + (1 - y / 10) * size];
  const cells = {
    topLeft: [px, py], topRight: [px + half + gap, py],
    bottomLeft: [px, py + half + gap], bottomRight: [px + half + gap, py + half + gap],
  };
  const regionOf = (it) => {
    const [qx, qy] = cells[quadrantOf(it)];
    return { x: qx + 4, y: qy + 4, w: half - 8, h: half - 8 };
  };
  // Where each quadrant's name goes: in its outer corner, in spaced-out capitals.
  const nameAt = (q) => {
    const [qx, qy] = cells[q];
    const name = truncate(spec.quadrants[q], 30).toUpperCase();
    const right = q.endsWith("Right");
    const top = q.startsWith("top");
    const x = right ? qx + half - 16 : qx + 16;
    const y = top ? qy + 30 : qy + half - 18;
    const w = name.length * (charWidth(13) * 1.25 + 1.5);
    return { name, x, y, right, box: { x: right ? x - w : x, y: y - 16, w, h: 22 } };
  };
  const labels = placeLabels(spec.items, toPx, { x: 8, y: py - 30, w: CANVAS_W - 16, h: size + 60 }, regionOf,
    QUADRANTS.map((q) => nameAt(q).box));
  const out = [];
  const t = (x, y, s, attrs = "") => out.push(`<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" ${attrs}>${escapeXml(s)}</text>`);

  out.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${CANVAS_W} ${height}" width="${CANVAS_W}" height="${height}" role="img" aria-labelledby="t d">`);
  out.push(`<title id="t">${escapeXml(spec.title)}</title>`);
  const desc = `${spec.y.label} against ${spec.x.label}. ` + QUADRANTS.map((q) => {
    const names = byQuadrant(spec)[q].map((i) => i.label);
    return `${spec.quadrants[q]}: ${names.length ? names.join(", ") : "none"}.`;
  }).join(" ");
  out.push(`<desc id="d">${escapeXml(desc)}</desc>`);
  out.push(`<rect width="100%" height="100%" fill="#ffffff"/>`);
  out.push(`<g font-family="${escapeXml(FONT)}" fill="${INK}">`);
  t(40, 62, spec.title, `font-size="30" font-weight="700"`);
  if (spec.subtitle) t(40, 96, spec.subtitle, `font-size="17" fill="${MUTED}"`);

  // Quadrants, with gutters between them, and their names in the outer corners.
  for (const q of QUADRANTS) {
    const [qx, qy] = cells[q];
    const hot = q === spec.highlight;
    out.push(`<rect x="${qx.toFixed(1)}" y="${qy.toFixed(1)}" width="${half.toFixed(1)}" height="${half.toFixed(1)}" rx="6" fill="${hot ? TINT_HIGHLIGHT : TINT}"/>`);
    const { name, x, y, right } = nameAt(q);
    t(x, y, name, `font-size="13" font-weight="700" letter-spacing="1.5" fill="${hot ? ACCENT : MUTED}" text-anchor="${right ? "end" : "start"}"`);
  }

  // Axes: arrows along the bottom and left, with the label and the low and high ends.
  out.push(`<defs><marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${INK}"/></marker></defs>`);
  out.push(`<line x1="${px}" y1="${bottom + 24}" x2="${px + size}" y2="${bottom + 24}" stroke="${INK}" stroke-width="2" marker-end="url(#arrow)"/>`);
  out.push(`<line x1="${px - 24}" y1="${bottom}" x2="${px - 24}" y2="${py}" stroke="${INK}" stroke-width="2" marker-end="url(#arrow)"/>`);
  t(px, bottom + 48, spec.x.low, `font-size="14" fill="${MUTED}"`);
  t(px + size, bottom + 48, spec.x.high, `font-size="14" fill="${MUTED}" text-anchor="end"`);
  t(px + size / 2, bottom + 76, spec.x.label, `font-size="17" font-weight="700" text-anchor="middle"`);
  const ly = (y) => `transform="rotate(-90 ${px - 40} ${y})"`;
  t(px - 40, bottom, spec.y.low, `font-size="14" fill="${MUTED}" text-anchor="start" ${ly(bottom)}`);
  t(px - 40, py, spec.y.high, `font-size="14" fill="${MUTED}" text-anchor="end" ${ly(py)}`);
  out.push(`<text x="${px - 70}" y="${py + size / 2}" font-size="17" font-weight="700" text-anchor="middle" transform="rotate(-90 ${px - 70} ${py + size / 2})">${escapeXml(spec.y.label)}</text>`);

  // Items: numbered dots, then their labels.
  for (const it of spec.items) {
    const [cx, cy] = toPx(it);
    const hot = quadrantOf(it) === spec.highlight;
    out.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="12" fill="${hot ? ACCENT : INK}" stroke="#ffffff" stroke-width="2"/>`);
    t(cx, cy + 4.5, String(it.n), `font-size="12" font-weight="700" fill="#ffffff" text-anchor="middle"`);
    const l = labels.get(it.n);
    t(l.x, l.y, l.label, `font-size="${LABEL_SIZE}" text-anchor="${l.anchor}"`);
  }

  // Footer.
  if (spec.source) t(40, footerY, spec.source, `font-size="13" fill="${MUTED}"`);
  t(CANVAS_W - 40, footerY, "Positions are directional, not to scale.", `font-size="13" fill="${MUTED}" text-anchor="end"`);
  out.push("</g>", "</svg>");
  return out.join("\n") + "\n";
}

const ASCII_W = 61; // odd, so there's a middle column
const ASCII_H = 19; // odd, so there's a middle row
const fmt = (v) => (Number.isInteger(v) ? String(v) : v.toFixed(1));

/** The matrix as monospaced text, with a numbered legend underneath. */
export function toAscii(input) {
  const spec = validate(input);
  const midC = (ASCII_W - 1) / 2;
  const midR = (ASCII_H - 1) / 2;
  const grid = Array.from({ length: ASCII_H }, (_, r) => Array.from({ length: ASCII_W }, (_, c) => {
    if (r === midR && c === midC) return "┼";
    if (r === midR) return "─";
    if (c === midC) return "│";
    return " ";
  }));
  const isFree = (r, c, len) => c >= 0 && c + len <= ASCII_W
    && grid[r].slice(c, c + len).every((ch) => ch === " " || ch === "─" || ch === "│");
  const put = (r, c, s) => [...s].forEach((ch, i) => { grid[r][c + i] = ch; });
  const room = midC - 2;
  const names = Object.fromEntries(QUADRANTS.map((q) => [q, truncate(spec.quadrants[q], room).toUpperCase()]));
  put(0, 0, names.topLeft);
  put(0, ASCII_W - names.topRight.length, names.topRight);
  put(ASCII_H - 1, 0, names.bottomLeft);
  put(ASCII_H - 1, ASCII_W - names.bottomRight.length, names.bottomRight);
  for (const it of spec.items) {
    const tag = String(it.n);
    const r0 = Math.round((1 - it.y / 10) * (ASCII_H - 1));
    const c0 = Math.min(ASCII_W - tag.length, Math.round((it.x / 10) * (ASCII_W - 1)));
    let spot = null;
    for (const [dr, dc] of [[0, 0], [0, 1], [0, -1], [0, 2], [0, -2], [-1, 0], [1, 0], [-1, 1], [1, 1], [-1, -1], [1, -1], [0, 3], [0, -3]]) {
      const r = r0 + dr;
      const c = c0 + dc;
      if (r >= 0 && r < ASCII_H && isFree(r, c, tag.length)) { spot = [r, c]; break; }
    }
    if (spot) put(spot[0], spot[1], tag);
  }
  const width = ASCII_W + 2;
  const lines = [
    spec.title,
    ...(spec.subtitle ? [spec.subtitle] : []),
    "",
    `↑ ${spec.y.label} (${spec.y.low} → ${spec.y.high})`,
    ...grid.map((row) => `  ${row.join("")}`.trimEnd()),
    `${spec.x.label} (${spec.x.low} → ${spec.x.high}) →`.padStart(width),
    "",
    ...spec.items.map((it) => `${String(it.n).padStart(2)}  ${it.label} (${spec.x.label.toLowerCase()} ${fmt(it.x)}, ${spec.y.label.toLowerCase()} ${fmt(it.y)}) · ${spec.quadrants[quadrantOf(it)]}`),
  ];
  if (spec.source) lines.push("", spec.source);
  return lines.join("\n") + "\n";
}

const USAGE = "usage: two-by-two.mjs <spec.json> [out.svg] [--ascii]";

export function main(argv, log = console.log) {
  const args = argv.filter((a) => a !== "--ascii");
  const ascii = args.length !== argv.length;
  const [specPath, outPath] = args;
  if (!specPath || (!outPath && !ascii) || (outPath && !/\.svg$/i.test(outPath)) || args.length > 2) {
    console.error(USAGE);
    return 2;
  }
  const spec = JSON.parse(readFileSync(specPath, "utf8"));
  if (outPath) {
    writeFileSync(outPath, toSvg(spec));
    log(`Wrote ${outPath} (${validate(spec).items.length} items).`);
  }
  if (ascii) log(toAscii(spec).trimEnd());
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    process.exitCode = main(process.argv.slice(2));
  } catch (e) {
    console.error(`error: ${e.message}`);
    process.exitCode = 2;
  }
}
