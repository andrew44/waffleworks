/**
 * buzz-check.ts — measure corporate-jargon density in a document spec.
 */
const DOC = `
Measure corporate-jargon density in a document spec (Markdown or JSON).

Usage: npx tsx scripts/buzz-check.ts <spec.md|spec.json> [--target 15] [--json]

Reads the lexicon from references/jargon.md ("Lexicon by category" section) and
counts buzzword hits per 100 words of prose. Headings count double.
  Markdown: tables, code blocks, and > callouts are excluded.
  JSON (deck, model, tracker specs): every prose string is scored; data fields
  (table rows/columns, chart data, ids, dates, owners, units, formulas, values)
  are excluded. "title", "section", and "heading" strings count as headings.
Checks category coverage, flags headings with no buzzword and "plain" paragraphs
or items (12+ words) below half the target, and reports a Buzzword Bingo score.
Also enforces "no headline value figures": prose that quotes NPV, IRR, or a
return multiple ("21x return") fails; money amounts in millions/billions are
listed for review (allowed only for baseline facts, fees, or costs). Pass
--allow-value-figures for financial model specs, which calculate these.
Exit code 1 if the document misses the target (default 15: "oodles") or quotes
a value figure.
`;
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { usage } from "./lib/common.ts";

const { values: a, positionals } = parseArgs({
  allowPositionals: true,
  options: { target: { type: "string", default: "15" }, json: { type: "boolean", default: false },
    "allow-value-figures": { type: "boolean", default: false },
    help: { type: "boolean", short: "h" } },
});
usage(DOC, positionals, 1);
const target = Number(a.target);
const allowValue = a["allow-value-figures"] ?? false;
const LEXICON = join(dirname(fileURLToPath(import.meta.url)), "..", "references", "jargon.md");

export function loadLexicon(path = LEXICON): Record<string, string[]> {
  const text = readFileSync(path, "utf8");
  const sec = text.split("## Lexicon by category")[1].split("\n## ")[0];
  const cats: Record<string, string[]> = {};
  for (const block of sec.split(/\n\s*\n/)) {
    const m = /^\s*\*\*(.+?):\*\*\s*([\s\S]*)/.exec(block);
    if (!m) continue;
    cats[m[1]] = m[2].replace(/\s+/g, " ").replace(/\.\s*$/, "").split(",")
      .map((t) => t.replace(/\(.*?\)/g, "").trim().toLowerCase())
      .flatMap((t) => t.split(" / ").map((p) => p.trim()))
      .filter(Boolean);
  }
  return cats;
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Match a term with plural/verb endings, hyphen/space variants, and -ise/-ize spellings. */
function pattern(term: string): RegExp {
  let t = term.split(/([- ])/).map((p) => (p === "-" ? "[- ]?" : p === " " ? "[- ]" : escape(p))).join("");
  if (/(ise|isation)$/.test(term)) t = t.replace(/is(e|ation)$/, "i[sz]$1");
  if (/[^s]s$/.test(term)) t = t.slice(0, -1) + "s?"; // "value levers" also matches "value lever"
  else if (/[^e]e$/.test(term)) t = t + "?"; // "mobilise" also matches "mobilising"
  return new RegExp(`(?<![a-z])${t}(?:s|es|d|ed|ing|r|rs)?(?![a-z])`, "gi");
}

const LIST = /^([-*]|\d+[.)])\s+/;

/** Yield headings, paragraphs and list items; skip tables, code blocks, and callouts. */
function* proseBlocks(md: string): Generator<["heading" | "para", string]> {
  let inCode = false;
  let para: string[] = [];
  const flush = function* (): Generator<["para", string]> {
    if (para.length) yield ["para", para.join(" ")];
    para = [];
  };
  for (const line of [...md.split(/\r?\n/), ""]) {
    const s = line.trim();
    if (s.startsWith("```")) { inCode = !inCode; continue; }
    if (inCode || s.startsWith("|") || s.startsWith(">")) { yield* flush(); continue; }
    if (s.startsWith("#")) { yield* flush(); yield ["heading", s.replace(/^#+\s*/, "")]; continue; }
    if (!s || s === "---") { yield* flush(); continue; }
    if (LIST.test(s)) { yield* flush(); yield ["para", s.replace(LIST, "")]; continue; }
    para.push(s);
  }
}

/** Data fields in JSON specs that must stay plain and are not scored. */
const DATA_KEYS = new Set(["rows", "columns", "chart", "categories", "series", "values", "formula", "first",
  "periods", "scenarios", "default_scenario", "id", "date", "dates", "week", "planned", "forecast", "due", "raised",
  "start", "end", "owner", "by", "email", "unit", "format", "source", "people", "accent", "currency", "version",
  "type", "value", "delta", "client", "author", "org", "commitment", "likelihood", "impact_score", "status",
  "overall", "scope", "schedule", "budget", "pct", "highlight_row", "number_format", "summary_lines", "raci",
  "sponsor", "lead", "client_lead", "objectives", "name", "outputs", "checks", "default", "confidential", "_comment"]);
const HEADING_KEYS = new Set(["title", "section", "heading"]);

/** Yield prose strings from a JSON spec, skipping data fields. */
function* jsonBlocks(node: unknown, key = ""): Generator<["heading" | "para", string]> {
  if (DATA_KEYS.has(key)) return;
  if (typeof node === "string") {
    if (/\s/.test(node.trim())) yield [HEADING_KEYS.has(key) ? "heading" : "para", node];
  } else if (Array.isArray(node)) {
    for (const x of node) yield* jsonBlocks(x, key);
  } else if (node && typeof node === "object") {
    for (const [k, v] of Object.entries(node)) yield* jsonBlocks(v, k);
  }
}

/** Headline value figures that documents must not quote. */
const VALUE_FIGURE = /\b(NPV|IRR)\b|\b\d+(\.\d+)?\s?[x×]\s+(return|ROI|payback|the)\b|\bROI of \d/i;
const MONEY_MILLIONS = /[£$€]\s?\d[\d,.]*\s?(m|bn|million|billion)\b/i;

export function analyse(blocks: Iterable<["heading" | "para", string]>, cats: Record<string, string[]>, tgt: number) {
  const pats = Object.entries(cats).flatMap(([c, ts]) => ts.map((t) => ({ c, t, re: pattern(t) })));
  let words = 0, hits = 0;
  const used = new Map<string, number>(), catUsed = new Set<string>();
  const plain: string[] = [], bareHeadings: string[] = [];
  const valueFigures: string[] = [], moneyAmounts: string[] = [];
  for (const [kind, text] of blocks) {
    const clean = text.replace(/[*`_]/g, "");
    const n = (clean.match(/[A-Za-z][A-Za-z'-]*/g) ?? []).length;
    const short = text.length > 90 ? text.slice(0, 90) + "…" : text;
    if (VALUE_FIGURE.test(clean)) valueFigures.push(short);
    else if (MONEY_MILLIONS.test(clean)) moneyAmounts.push(short);
    let found = 0;
    for (const { c, t, re } of pats) {
      const k = (clean.match(re) ?? []).length;
      if (k) { found += k; used.set(t, (used.get(t) ?? 0) + k); catUsed.add(c); }
    }
    words += n;
    if (kind === "heading") {
      if (!found) bareHeadings.push(text);
      hits += found * 2;
      continue;
    }
    hits += found;
    if (n >= 12 && (found * 100) / n < tgt / 2) plain.push(text.length > 90 ? text.slice(0, 90) + "…" : text);
  }
  const density = words ? (hits * 100) / words : 0;
  const nCats = Object.keys(cats).length;
  return {
    words, buzzword_hits: hits, density_per_100: Math.round(density * 10) / 10, target: tgt,
    distinct_buzzwords: used.size, bingo_score: `${used.size}/${pats.length}`,
    categories_used: `${catUsed.size}/${nCats}`,
    missing_categories: Object.keys(cats).filter((c) => !catUsed.has(c)).sort(),
    top_buzzwords: [...used.entries()].sort((x, y) => y[1] - x[1]).slice(0, 10),
    headings_without_buzzwords: bareHeadings, plain_paragraphs: plain,
    value_figures: allowValue ? [] : valueFigures, money_amounts_to_review: allowValue ? [] : moneyAmounts,
    pass: density >= tgt && plain.length === 0 && catUsed.size >= Math.min(5, nCats) &&
      (allowValue || valueFigures.length === 0),
  };
}

const file = positionals[0];
const raw = readFileSync(file, "utf8");
const blocks = file.endsWith(".json") ? jsonBlocks(JSON.parse(raw)) : proseBlocks(raw);
const r = analyse(blocks, loadLexicon(), target);
if (a.json) {
  console.log(JSON.stringify(r, null, 2));
} else {
  console.log(`Jargon density: ${r.density_per_100} per 100 words (target ${r.target})  [${r.buzzword_hits} hits / ${r.words} words]`);
  console.log(`Buzzword Bingo: ${r.bingo_score} distinct terms; categories ${r.categories_used}`);
  if (r.missing_categories.length) console.log("  Unused categories: " + r.missing_categories.join(", "));
  console.log("  Top: " + r.top_buzzwords.map(([t, n]) => `${t} ×${n}`).join(", "));
  if (r.headings_without_buzzwords.length) {
    console.log("Headings with no buzzword (advisory):");
    r.headings_without_buzzwords.forEach((h) => console.log("  - " + h));
  }
  if (r.value_figures.length) {
    console.log("Headline value figures (NPV, IRR, return multiples) — remove and describe qualitatively:");
    r.value_figures.forEach((p) => console.log("  - " + p));
  }
  if (r.money_amounts_to_review.length) {
    console.log("Money amounts to review (keep only baseline facts, fees, or costs; no value claims):");
    r.money_amounts_to_review.forEach((p) => console.log("  - " + p));
  }
  if (r.plain_paragraphs.length) {
    console.log("Paragraphs too plain (below half target) — rewrite in the jargon register:");
    r.plain_paragraphs.forEach((p) => console.log("  - " + p));
  }
  console.log(r.pass ? "PASS" : "FAIL");
}
process.exit(r.pass ? 0 : 1);
