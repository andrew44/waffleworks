// Tests for the meeting-cost skill's calculator. No dependencies.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { SKILLS_DIR } from "./helpers.mjs";
import { PER_YEAR, RATES, formatReceipt, meetingCost, money, parsePeople, parseRates }
  from "../skills/meeting-cost/scripts/meeting-cost.mjs";

const SCRIPT = join(SKILLS_DIR, "meeting-cost", "scripts", "meeting-cost.mjs");
const SKILL = readFileSync(join(SKILLS_DIR, "meeting-cost", "SKILL.md"), "utf8");
const cli = (...args) => spawnSync(process.execPath, [SCRIPT, ...args], { encoding: "utf8" });
const EXAMPLE = ["--people", "vp:1,director:2,senior:5,mid:4", "--minutes", "60", "--recurs", "weekly",
  "--prep", "10", "--decisions", "0", "--title", "Q3 Alignment Sync"];

test("meeting-cost: the receipt adds up", () => {
  const r = meetingCost({ people: parsePeople("vp:1,director:2,senior:5,mid:4"), minutes: 60, recurs: "weekly", prep: 10, decisions: 0 });
  assert.deepEqual(r.lines.map((l) => [l.grade, l.count, l.amount]),
    [["vp", 1, "£150.00"], ["director", 2, "£200.00"], ["senior", 5, "£275.00"], ["mid", 4, "£160.00"]]);
  assert.equal(r.minor.meeting, r.lines.reduce((n, l) => n + l.amountMinor, 0));
  assert.equal(r.minor.total, r.minor.meeting + r.minor.refocus + r.minor.prep);
  assert.equal(r.minor.annual, r.minor.total * PER_YEAR.weekly);
  assert.deepEqual([r.meeting, r.refocus, r.prep, r.total, r.annual], ["£785.00", "£196.25", "£130.83", "£1,112.08", "£51,156"]);
  assert.equal(r.email.cost, "£61.06");
  assert.equal(r.minor.saving, r.minor.total - r.minor.email);
  assert.equal(r.costPerDecision, "undefined");
  assert.equal(r.personHoursPerYear, 782);
});

test("meeting-cost: SKILL.md shows the same rates as the script", () => {
  const rows = [...SKILL.matchAll(/^\| `([a-z]+)` \| [^|]+ \| (\d+) \| (\d+) \| (\d+) \|$/gm)];
  assert.deepEqual(Object.fromEntries(rows.map((m) => [m[1], { GBP: +m[2], USD: +m[3], EUR: +m[4] }])), RATES);
});

test("meeting-cost: the SKILL.md example is the script's real output", () => {
  const r = cli(...EXAMPLE);
  assert.equal(r.status, 0, r.stderr);
  assert.ok(SKILL.includes(r.stdout), "re-run the example and paste its receipt into SKILL.md");
  for (const line of r.stdout.trimEnd().split("\n")) assert.ok(line.length <= 50, `too wide: ${line}`);
});

test("meeting-cost: grades, aliases and repeats", () => {
  assert.deepEqual(parsePeople("manager, CTO:1, senior x3, mid:2, mid:3"), [["lead", 1], ["exec", 1], ["senior", 3], ["mid", 5]]);
  assert.throws(() => parsePeople("wizard:1"), /unknown grade "wizard"/);
  assert.throws(() => parsePeople("mid:0"), /bad attendee count/);
  assert.throws(() => parsePeople(""), /no attendees/);
  assert.deepEqual(parseRates(["vp=180", "mid=50.5,senior:60"]), { vp: 180, mid: 50.5, senior: 60 });
  assert.throws(() => parseRates(["vp=lots"]), /bad rate/);
});

test("meeting-cost: rate overrides, currencies and decisions", () => {
  const r = meetingCost({ people: [["mid", 3]], minutes: 45, rates: { mid: 62.5 }, refocus: 0, decisions: 2 });
  assert.equal(r.lines[0].rate, "£62.50");
  assert.equal(r.minor.total, Math.round((6250 * 45 * 3) / 60));
  assert.equal(r.costPerDecision, money(Math.round(r.minor.total / 2)));
  assert.equal(r.refocus, "£0.00");
  const usd = meetingCost({ people: [["exec", 1]], minutes: 30, currency: "usd" });
  assert.equal(usd.lines[0].amount, "$175.00");
  assert.equal(usd.decisions, null);
  assert.equal(meetingCost({ people: [["mid", 1]], minutes: 60, currency: "EUR" }).meeting, "€45.00");
});

test("meeting-cost: bad input is refused with a reason", () => {
  const people = [["mid", 1]];
  assert.throws(() => meetingCost({ people, minutes: 0 }), /--minutes/);
  assert.throws(() => meetingCost({ people, minutes: 30, currency: "JPY" }), /unknown currency/);
  assert.throws(() => meetingCost({ people, minutes: 30, recurs: "hourly" }), /unknown recurrence/);
  assert.throws(() => meetingCost({ people, minutes: 30, prep: -5 }), /--prep/);
  assert.throws(() => meetingCost({ people, minutes: 30, decisions: 1.5 }), /--decisions/);
  assert.equal(meetingCost({ people, minutes: 30, recurs: "biweekly" }).recurs, "fortnightly");
});

test("meeting-cost: one-off receipts leave out the yearly lines", () => {
  const text = formatReceipt(meetingCost({ people: [["mid", 2]], minutes: 30 }));
  assert.match(text, /TOTAL, THIS MEETING/);
  assert.doesNotMatch(text, /a year/);
  assert.match(text, /That is \d+ flat whites/);
});

test("meeting-cost: the command line", () => {
  const json = JSON.parse(cli(...EXAMPLE, "--json").stdout);
  assert.equal(json.total, "£1,112.08");
  assert.equal(cli().status, 2);
  const bad = cli("--people", "wizard:1", "--minutes", "30");
  assert.equal(bad.status, 2);
  assert.match(bad.stderr, /unknown grade/);
  assert.match(cli("--people", "mid:1").stderr, /--minutes is required/);
});
