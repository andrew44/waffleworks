// Tests for the bingo skill's card builder. No dependencies.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { inflateSync } from "node:zlib";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { SKILLS_DIR } from "./helpers.mjs";
import { makeCards, toHtml, toMarkdown, toPdf, toSlackText, toTeamsHtml } from "../skills/bingo/scripts/make-cards.mjs";

const S = join(SKILLS_DIR, "bingo");
const example = JSON.parse(readFileSync(join(S, "examples", "ccaas.json"), "utf8"));
const out = mkdtempSync(join(tmpdir(), "waffleworks-bingo-"));
process.on("exit", () => rmSync(out, { recursive: true, force: true }));

test("bingo: makes the requested number of 5x5 cards with no repeated words", () => {
  const cards = makeCards(example, 20, 1);
  assert.equal(cards.length, 20);
  for (const c of cards) {
    assert.equal(c.length, 25);
    const words = c.filter(Boolean).map((w) => w.toLowerCase());
    assert.ok(words.length >= 16 && words.length <= 19, `got ${words.length} words`);
    assert.equal(new Set(words).size, words.length, "no word appears twice on a card");
  }
});

test("bingo: every row and column has 3 or 4 words, and some have 3", () => {
  const patterns = new Set();
  for (const c of makeCards(example, 200, 2)) {
    let threes = 0;
    for (let i = 0; i < 5; i++) {
      const row = c.slice(i * 5, i * 5 + 5).filter(Boolean).length;
      const col = [0, 1, 2, 3, 4].map((r) => c[r * 5 + i]).filter(Boolean).length;
      assert.ok(row === 3 || row === 4, `row ${i} has ${row} words`);
      assert.ok(col === 3 || col === 4, `column ${i} has ${col} words`);
      if (row === 3) threes++;
    }
    assert.ok(threes >= 1, "every card has at least one 3-word row");
    patterns.add(c.map((x) => (x === null ? "." : "x")).join(""));
  }
  assert.ok(patterns.size > 10, "blank patterns should vary between cards");
});

test("bingo: no two cards are the same", () => {
  const cards = makeCards(example, 100, 7);
  const keys = cards.map((c) => c.filter(Boolean).map((w) => w.toLowerCase()).sort().join("|"));
  assert.equal(new Set(keys).size, 100);
});

test("bingo: cards mix topic terms and jargon", () => {
  const jargon = new Set(example.jargon);
  for (const c of makeCards(example, 10, 3)) {
    const n = c.filter((w) => jargon.has(w)).length;
    assert.ok(n >= 4 && n <= 8, `expected about a third jargon, got ${n}`);
  }
});

test("bingo: the same seed gives the same cards", () => {
  assert.deepEqual(makeCards(example, 5, 99), makeCards(example, 5, 99));
});

test("bingo: refuses a word list too short to make different cards", () => {
  assert.throws(() => makeCards({ topic: ["a", "b", "c"], jargon: ["d"] }, 2, 1), /at least/);
});

test("bingo: HTML and Markdown escape squares safely", () => {
  const spec = { ...example, topic: [...example.topic, "<script>|x"] };
  const cards = makeCards(spec, 30, 5);
  assert.doesNotMatch(toHtml(spec, cards), /<script>\|x/);
  assert.match(toMarkdown(spec, cards), /\| B \| I \| N \| G \| O \|/);
});

test("bingo: the CLI writes HTML and Markdown", () => {
  const html = join(out, "b.html"), md = join(out, "b.md");
  const r = spawnSync(process.execPath, [join(S, "scripts", "make-cards.mjs"),
    join(S, "examples", "ccaas.json"), "3", html, "--md", md, "--seed", "1"], { encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
  const h = readFileSync(html, "utf8");
  assert.equal(h.match(/class="card"/g).length, 3);
  assert.match(h, /Caller's list/);
  assert.equal(h.match(/class="sq blank"/g).length, h.match(/<span class="stamp"/g).length, "every blank gets a stamp");
  assert.match(h, /001 \/ 003/, "cards are numbered");
  assert.equal(readFileSync(md, "utf8").match(/^### /gm).length, 3);
});

test("bingo: the CLI rejects a bad count", () => {
  const r = spawnSync(process.execPath, [join(S, "scripts", "make-cards.mjs"),
    join(S, "examples", "ccaas.json"), "lots", join(out, "x.html")], { encoding: "utf8" });
  assert.equal(r.status, 2);
});

function pdfStreams(buf) {
  const out = [];
  const s = buf.toString("latin1");
  const re = /(?<!end)stream\n/g;
  let m;
  while ((m = re.exec(s))) {
    const start = m.index + m[0].length;
    const end = s.indexOf("\nendstream", start);
    out.push(inflateSync(buf.subarray(start, end)).toString("latin1"));
  }
  return out;
}

test("bingo: the CLI writes a greyscale PDF with one page per card plus the caller's list", () => {
  const pdf = join(out, "b.pdf");
  const r = spawnSync(process.execPath, [join(S, "scripts", "make-cards.mjs"),
    join(S, "examples", "ccaas.json"), "4", pdf, "--seed", "1"], { encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
  const buf = readFileSync(pdf);
  assert.equal(buf.subarray(0, 5).toString(), "%PDF-");
  assert.match(buf.toString("latin1"), /\/Count 5 \/?/);
  assert.match(buf.toString("latin1"), /\/MediaBox \[0 0 595\.28 841\.89\]/, "A4 by default");
  const streams = pdfStreams(buf);
  assert.equal(streams.length, 5);
  for (const st of streams) {
    assert.doesNotMatch(st, /\s(rg|RG|k|K|sc|SC|scn|SCN|cs|CS)\n/, "only DeviceGray operators (g/G) allowed");
    assert.match(st, / g /);
  }
  assert.match(streams[0], /\(001 \/ 004\) Tj/);
  assert.match(streams[4], /\(Caller's list\) Tj/);
});

test("bingo: --paper letter makes US Letter pages, and the HTML can come alongside", () => {
  const pdf = join(out, "l.pdf"), html = join(out, "l.html");
  const r = spawnSync(process.execPath, [join(S, "scripts", "make-cards.mjs"),
    join(S, "examples", "ccaas.json"), "2", pdf, "--paper", "letter", "--html", html, "--seed", "1"], { encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
  assert.match(readFileSync(pdf).toString("latin1"), /\/MediaBox \[0 0 612 792\]/);
  assert.equal(readFileSync(html, "utf8").match(/class="card"/g).length, 2);
});

test("bingo: PDF text escapes brackets and maps curly quotes", () => {
  const spec = { ...example, title: "Odd (title) “quoted” \\ test" };
  const buf = toPdf(spec, makeCards(spec, 1, 1));
  const first = pdfStreams(buf)[0];
  assert.match(first, /Odd \\\(title\\\) \x93quoted\x94 \\\\ test/);
});

test("bingo: Slack text is a code-block grid with aligned rows", () => {
  const cards = makeCards(example, 3, 4);
  const txt = toSlackText(example, cards[1], 1, 3);
  assert.match(txt, /^\*CCaaS Supplier Demo Bingo\* · Card 2 of 3\n```\n/);
  const grid = txt.split("```")[1].trim().split("\n");
  const widths = new Set(grid.map((l) => [...l].length));
  assert.equal(widths.size, 1, "every grid line is the same width");
  for (const w of cards[1].filter(Boolean)) {
    for (const part of w.split(/\s+/)) assert.ok(txt.includes(part.slice(0, 13)), `${w} missing`);
  }
});

test("bingo: Teams HTML is a 5x5 table, escaped", () => {
  const spec = { ...example, topic: [...example.topic, "<b>bold</b>"] };
  const html = toTeamsHtml(spec, makeCards(spec, 1, 9)[0], 0, 1);
  assert.equal(html.match(/<tr>/g).length, 6);
  assert.equal(html.match(/<td /g).length, 25);
  assert.doesNotMatch(html, /<b>bold<\/b>/);
});

test("bingo: HTML has copy buttons per card, a theme switch, and honours --theme", () => {
  const cards = makeCards(example, 3, 2);
  const dark = toHtml(example, cards);
  assert.match(dark, /data-theme="dark"/);
  assert.equal(dark.match(/class="copy" data-kind="teams"/g).length, 3);
  assert.equal(dark.match(/class="copy" data-kind="slack"/g).length, 3);
  assert.match(dark, /id="theme"/);
  assert.match(dark, /id="print"/);
  assert.match(toHtml(example, cards, { theme: "light" }), /data-theme="light"/);
});

test("bingo: the CLI writes every card to the --slack file", () => {
  const txt = join(out, "s.txt");
  const r = spawnSync(process.execPath, [join(S, "scripts", "make-cards.mjs"),
    join(S, "examples", "ccaas.json"), "3", join(out, "s.html"), "--slack", txt, "--theme", "light", "--seed", "1"], { encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
  assert.equal(readFileSync(txt, "utf8").match(/^\*.*· Card \d of 3$/gm).length, 3);
  assert.match(readFileSync(join(out, "s.html"), "utf8"), /data-theme="light"/);
});
