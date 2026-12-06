// Tests for the two-by-two skill's matrix renderer. No dependencies.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { SKILLS_DIR } from "./helpers.mjs";
import { MAX_ITEMS, QUADRANTS, byQuadrant, escapeXml, placeLabels, quadrantOf, toAscii, toSvg, validate }
  from "../skills/two-by-two/scripts/two-by-two.mjs";

const S = join(SKILLS_DIR, "two-by-two");
const SCRIPT = join(S, "scripts", "two-by-two.mjs");
const EXAMPLE_PATH = join(S, "examples", "lunch.json");
const example = JSON.parse(readFileSync(EXAMPLE_PATH, "utf8"));
const out = mkdtempSync(join(tmpdir(), "waffleworks-2x2-"));
process.on("exit", () => rmSync(out, { recursive: true, force: true }));
const cli = (...args) => spawnSync(process.execPath, [SCRIPT, ...args], { encoding: "utf8" });

test("two-by-two: the example spec is valid", () => {
  const spec = validate(example);
  assert.equal(spec.items.length, example.items.length);
  assert.deepEqual(spec.items.map((i) => i.n), spec.items.map((_, k) => k + 1));
  assert.equal(spec.highlight, "topRight");
});

test("two-by-two: a bad spec says everything that needs fixing", () => {
  assert.throws(() => validate({}), (e) => {
    for (const want of ["title is required", "x.label is required", "y.high is required", "quadrants.topLeft is required", "items needs at least one"]) {
      assert.ok(e.message.includes(want), `missing "${want}" in: ${e.message}`);
    }
    return true;
  });
  const bad = { ...example, items: [{ label: "Off the chart", x: 11, y: 5 }, { label: "", x: 1, y: "high" }] };
  assert.throws(() => validate(bad), /items\[0\]\.x must be a number from 0 to 10.*items\[1\]\.label is required.*items\[1\]\.y/);
  const many = { ...example, items: Array.from({ length: MAX_ITEMS + 1 }, (_, i) => ({ label: `Item ${i}`, x: 1, y: 1 })) };
  assert.throws(() => validate(many), /at most 30 items/);
  assert.throws(() => validate({ ...example, highlight: "middle" }), /highlight must be one of/);
});

test("two-by-two: points on a midline go up and right", () => {
  assert.equal(quadrantOf({ x: 5, y: 5 }), "topRight");
  assert.equal(quadrantOf({ x: 4.9, y: 5 }), "topLeft");
  assert.equal(quadrantOf({ x: 5, y: 4.9 }), "bottomRight");
  assert.equal(quadrantOf({ x: 0, y: 0 }), "bottomLeft");
  const groups = byQuadrant(validate(example));
  assert.deepEqual(groups.topRight.map((i) => i.label), ["Café next door"]);
  assert.equal(QUADRANTS.reduce((n, q) => n + groups[q].length, 0), example.items.length);
});

test("two-by-two: the SVG has every item, quadrant and axis, and escapes text", () => {
  const svg = toSvg({ ...example, title: "Fish & chips <or> \"pie\"" });
  assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
  assert.ok(svg.trimEnd().endsWith("</svg>"));
  assert.ok(svg.includes("Fish &amp; chips &lt;or&gt; &quot;pie&quot;"));
  assert.doesNotMatch(svg, /<or>/);
  assert.equal((svg.match(/<circle /g) ?? []).length, example.items.length);
  for (const it of example.items) assert.ok(svg.includes(escapeXml(it.label)), it.label);
  for (const q of QUADRANTS) assert.ok(svg.includes(escapeXml(example.quadrants[q].toUpperCase())), q);
  for (const k of ["label", "low", "high"]) assert.ok(svg.includes(escapeXml(example.x[k])) && svg.includes(escapeXml(example.y[k])));
  assert.match(svg, /<desc id="d">[^<]*Quick wins: Café next door\./, "the description reads the chart out for screen readers");
  assert.equal(escapeXml(`<a href="x">'&'</a>`), "&lt;a href=&quot;x&quot;&gt;&apos;&amp;&apos;&lt;/a&gt;");
});

test("two-by-two: labels for items at the same spot don't sit on top of each other", () => {
  const items = [{ n: 1, label: "First option", x: 5, y: 5 }, { n: 2, label: "Second option", x: 5, y: 5 }];
  const placed = placeLabels(items, () => [500, 400], { x: 0, y: 0, w: 1000, h: 800 });
  const [a, b] = [placed.get(1), placed.get(2)];
  assert.ok(a.x !== b.x || a.y !== b.y || a.anchor !== b.anchor);
});

test("two-by-two: the ASCII version has every item and a legend", () => {
  const text = toAscii(example);
  const lines = text.split("\n");
  const grid = lines.filter((l) => /[│─┼]/.test(l));
  assert.equal(grid.length, 19);
  for (const l of grid) assert.ok(l.length <= 63, `too wide: ${l}`);
  assert.ok(grid[0].includes("BIG BETS") && grid[0].includes("QUICK WINS"));
  assert.ok(grid.at(-1).includes("MONEY PITS") && grid.at(-1).includes("FILL-INS"));
  example.items.forEach((it, i) => {
    assert.ok(grid.some((l) => l.includes(String(i + 1))), `item ${i + 1} is missing from the grid`);
    assert.ok(lines.some((l) => l.startsWith(`${String(i + 1).padStart(2)}  ${it.label} (`)), `item ${i + 1} is missing from the legend`);
  });
});

test("two-by-two: the SKILL.md example is the script's real output", () => {
  const skill = readFileSync(join(S, "SKILL.md"), "utf8");
  const r = cli(EXAMPLE_PATH, "--ascii");
  assert.equal(r.status, 0, r.stderr);
  assert.ok(skill.includes(r.stdout.trimEnd()), "re-run the example and paste its text version into SKILL.md");
});

test("two-by-two: the command line writes the SVG and reports problems", () => {
  const svgPath = join(out, "lunch-2x2.svg");
  const r = cli(EXAMPLE_PATH, svgPath, "--ascii");
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /Wrote .*lunch-2x2\.svg \(7 items\)/);
  assert.match(r.stdout, /QUICK WINS/);
  assert.ok(existsSync(svgPath));
  assert.equal(cli(EXAMPLE_PATH).status, 2, "needs an .svg path or --ascii");
  assert.equal(cli(EXAMPLE_PATH, join(out, "chart.png")).status, 2);
  const badSpec = join(out, "bad.json");
  writeFileSync(badSpec, JSON.stringify({ title: "Nope" }));
  const bad = cli(badSpec, "--ascii");
  assert.equal(bad.status, 2);
  assert.match(bad.stderr, /x\.label is required/);
});
