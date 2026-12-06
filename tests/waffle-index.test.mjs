// Tests for the waffle-index skill's scorer. No dependencies.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { SKILLS_DIR } from "./helpers.mjs";
import { BANDS, LEXICON, band, findBuzzwords, findPassives, meter, prose, score, sentences, syllables, waffleIndex }
  from "../skills/waffle-index/scripts/waffle-index.mjs";

const SCRIPT = join(SKILLS_DIR, "waffle-index", "scripts", "waffle-index.mjs");
const dir = mkdtempSync(join(tmpdir(), "waffleworks-waffle-"));
process.on("exit", () => rmSync(dir, { recursive: true, force: true }));
const file = (name, text) => {
  const p = join(dir, name);
  writeFileSync(p, text);
  return p;
};
const cli = (...args) => spawnSync(process.execPath, [SCRIPT, ...args], { encoding: "utf8" });

const CORPORATE = "Going forward, we will leverage our best-in-class synergies to unlock value across the customer journey. "
  + "A decision has been made to streamline the Platform function, and we're broadly on track at this stage.";

test("waffle-index: plain English and technical docs score zero", () => {
  for (const text of [
    "Fixed the null check in login.ts and added a test.",
    "Align the buttons, unpack the tuple and run the end-to-end suite. The pivot table loads from the ecosystem API.",
    "---\ntitle: Leverage synergy\n---\n# Install\n\nRun `leverage()` then:\n\n```js\nconst synergy = robust;\n```\n",
    "See [the docs](https://example.com/synergy/leverage) or email synergy@example.com.",
  ]) assert.equal(score(text).index, 0, text);
});

test("waffle-index: corporate writing scores high, with a plain swap for every buzzword", () => {
  const r = score(CORPORATE);
  assert.equal(r.words, 33);
  assert.equal(r.buzzwords.total, 7);
  assert.equal(r.hedges.total, 2);
  assert.deepEqual(r.passives.examples, ["has been made"]);
  assert.equal(r.index, 25.8);
  assert.equal(r.band.name, "Pure waffle");
  const swaps = Object.fromEntries(r.buzzwords.hits.map((h) => [h.label, h.plain]));
  assert.equal(swaps.leverage, "use");
  assert.equal(swaps["going forward"], "from now on");
  assert.match(r.fixFirst.text, /^Going forward/);
});

test("waffle-index: the lexicon is well formed", () => {
  const labels = LEXICON.map((e) => e.label);
  assert.equal(new Set(labels).size, labels.length, "no duplicate labels");
  for (const { label, plain, re } of LEXICON) {
    assert.ok(plain && plain !== label, `${label} needs a plain-English swap`);
    assert.ok(re.flags.includes("g") && re.flags.includes("i"), `${label} must be global and case-insensitive`);
  }
});

test("waffle-index: overlapping phrases are counted once", () => {
  assert.deepEqual(findBuzzwords("We must unlock synergies.").map((h) => h.label), ["unlock value"]);
  assert.deepEqual(findBuzzwords("Real thought leadership.").map((h) => h.label), ["thought leadership"]);
  assert.deepEqual(findBuzzwords("Per my last email, please advise.").map((h) => [h.label, h.count]),
    [["per my last email", 1], ["please advise", 1]]);
});

test("waffle-index: passives, sentences and syllables", () => {
  assert.deepEqual(findPassives("Mistakes were made. It will be reviewed. We decided."), ["were made", "will be reviewed"]);
  assert.deepEqual(sentences("# Heading\n\nOne. Two!\n- a list item\n- another"), ["Heading", "One.", "Two!", "a list item", "another"]);
  assert.equal(syllables("synergy"), 3);
  assert.equal(syllables("cat"), 1);
  assert.equal(prose("a `b` c").includes("b"), false);
});

test("waffle-index: the index, bands and meter", () => {
  assert.equal(waffleIndex({ words: 100, buzzwords: 5, hedges: 2, passives: 2 }), 7);
  assert.equal(waffleIndex({ words: 0, buzzwords: 5, hedges: 0, passives: 0 }), 0);
  assert.equal(band(0).name, "Plain English");
  assert.equal(band(0.99).name, "Plain English");
  assert.equal(band(1).name, "Light drizzle");
  assert.equal(band(19.9).name, "All-hands email");
  assert.equal(band(250).title, "Thought Leader (LinkedIn verified)");
  assert.equal(meter(0), "░░░░░░░░░░");
  assert.equal(meter(7), "████░░░░░░");
  assert.equal(meter(99), "██████████");
});

test("waffle-index: SKILL.md shows the same bands as the script", () => {
  const text = readFileSync(join(SKILLS_DIR, "waffle-index", "SKILL.md"), "utf8");
  const rows = [...text.matchAll(/^\| (\d+)(?: to \d+|\+) \| ([^|]+) \| ([^|]+) \|$/gm)].map((m) => [Number(m[1]), m[2].trim(), m[3].trim()]);
  assert.deepEqual(rows, BANDS.map(([from, name, title]) => [from, name, title]));
});

test("waffle-index: --max makes it a linter", () => {
  const waffly = file("waffly.md", CORPORATE);
  const plain = file("plain.md", "We fixed the bug. It works now.");
  const fail = cli(waffly, plain, "--max", "5");
  assert.equal(fail.status, 1);
  assert.match(fail.stdout, /FAIL \(25\.8 > 5\)/);
  assert.match(fail.stdout, /PASS \(0\.0 ≤ 5\)/);
  const pass = cli(plain, "--max", "5");
  assert.equal(pass.status, 0);
});

test("waffle-index: --json gives an object for one file and an array for several", () => {
  const a = file("a.txt", CORPORATE);
  const one = JSON.parse(cli(a, "--json").stdout);
  assert.equal(one.index, 25.8);
  const two = JSON.parse(cli(a, a, "--json", "--max", "30").stdout);
  assert.equal(two.length, 2);
  assert.equal(two[0].pass, true);
});

test("waffle-index: reads stdin and rejects bad arguments", () => {
  const r = spawnSync(process.execPath, [SCRIPT, "-", "--json"], { input: "Let's circle back.", encoding: "utf8" });
  assert.equal(JSON.parse(r.stdout).buzzwords.total, 1);
  assert.equal(cli().status, 2);
  assert.equal(cli(file("x.txt", "hi"), "--max", "lots").status, 2);
});
