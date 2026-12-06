#!/usr/bin/env node
// Meeting cost: prints an itemised receipt for a meeting. No dependencies: Node >= 20.
//
//   node meeting-cost.mjs --people "<grade>:<count>,…" --minutes <n>
//        [--recurs once|daily|weekly|fortnightly|monthly|quarterly] [--prep <min>] [--refocus <min>]
//        [--currency GBP|USD|EUR] [--rate <grade>=<hourly>,…] [--decisions <n>] [--title "<title>"] [--json]
//
// Each attendee is costed at an assumed fully loaded hourly rate for their grade (salary plus
// employer costs, not take-home pay), for the meeting itself, any prep, and a refocus
// allowance: the time it takes to get back into real work afterwards (15 minutes by default).
// Recurring meetings are annualised, allowing for holidays. It also prices the email that
// could have replaced the meeting. All money is worked out in pence or cents, so it adds up.
import { pathToFileURL } from "node:url";

// Assumed fully loaded cost per hour, by grade, in whole units of each currency.
// The meeting-cost SKILL.md shows this same table; the tests check they match.
export const RATES = {
  intern: { GBP: 15, USD: 20, EUR: 17 },
  junior: { GBP: 25, USD: 35, EUR: 30 },
  mid: { GBP: 40, USD: 55, EUR: 45 },
  senior: { GBP: 55, USD: 75, EUR: 65 },
  lead: { GBP: 70, USD: 95, EUR: 80 },
  director: { GBP: 100, USD: 140, EUR: 115 },
  vp: { GBP: 150, USD: 210, EUR: 175 },
  exec: { GBP: 250, USD: 350, EUR: 290 },
  contractor: { GBP: 75, USD: 100, EUR: 85 },
  consultant: { GBP: 150, USD: 200, EUR: 175 },
};

export const LABELS = {
  intern: "Intern", junior: "Junior", mid: "Mid-level", senior: "Senior", lead: "Lead / manager",
  director: "Director", vp: "VP", exec: "Executive", contractor: "Contractor", consultant: "Consultant",
};

export const ALIASES = {
  graduate: "junior", grad: "junior", associate: "junior", manager: "lead", principal: "lead", staff: "lead",
  head: "director", svp: "vp", evp: "vp", cxo: "exec", "c-suite": "exec", ceo: "exec", cto: "exec",
  cfo: "exec", coo: "exec", cio: "exec", cmo: "exec", partner: "exec", freelancer: "contractor",
};

// Meetings a year, allowing for holidays and the weeks nobody meets.
export const PER_YEAR = { once: 1, daily: 230, weekly: 46, fortnightly: 23, monthly: 11, quarterly: 4 };
const RECUR_ALIASES = { biweekly: "fortnightly", "bi-weekly": "fortnightly", annual: "once", adhoc: "once", "one-off": "once" };

export const EMAIL = { writeMinutes: 20, readMinutes: 3 };
export const DEFAULT_REFOCUS = 15;

export const COMPARISONS = [
  { item: "flat whites", price: { GBP: 360, USD: 550, EUR: 380 } },
  { item: "second monitors", price: { GBP: 18000, USD: 20000, EUR: 19000 } },
];

const LOCALES = { GBP: "en-GB", USD: "en-US", EUR: "en-IE" };

/** Format pence or cents as money: £1,234.56, or £12,345 with `whole`. */
export function money(minor, currency = "GBP", { whole = false } = {}) {
  const digits = whole ? 0 : 2;
  return new Intl.NumberFormat(LOCALES[currency], {
    style: "currency", currency, minimumFractionDigits: digits, maximumFractionDigits: digits,
  }).format((whole ? Math.round(minor / 100) * 100 : minor) / 100);
}

export function grade(name) {
  const key = String(name).trim().toLowerCase().replace(/\s+/g, "-");
  const g = RATES[key] ? key : ALIASES[key];
  if (!g) throw new Error(`unknown grade "${name}"; use one of: ${Object.keys(RATES).join(", ")}`);
  return g;
}

/** "vp:1, director:2, mid" → [["vp", 1], ["director", 2], ["mid", 1]], merging repeats. */
export function parsePeople(spec) {
  const counts = new Map();
  for (const part of String(spec ?? "").split(",").map((s) => s.trim()).filter(Boolean)) {
    const [name, n = "1"] = part.split(/\s*[:=×x*]\s*(?=\d+$)/);
    const count = Number(n);
    if (!Number.isInteger(count) || count < 1) throw new Error(`bad attendee count in "${part}"`);
    const g = grade(name);
    counts.set(g, (counts.get(g) ?? 0) + count);
  }
  if (!counts.size) throw new Error('no attendees: pass --people "grade:count,…"');
  return [...counts];
}

/** "vp=180,mid=50" → { vp: 180, mid: 50 } (hourly, in whole units). */
export function parseRates(specs) {
  const out = {};
  for (const part of [specs].flat().filter(Boolean).flatMap((s) => String(s).split(","))) {
    const m = part.trim().match(/^([\w -]+?)\s*[=:]\s*(\d+(?:\.\d{1,2})?)$/);
    if (!m) throw new Error(`bad rate "${part}"; use grade=hourly, e.g. vp=180`);
    out[grade(m[1])] = Number(m[2]);
  }
  return out;
}

export function recurrence(name = "once") {
  const key = String(name).trim().toLowerCase();
  const r = PER_YEAR[key] ? key : RECUR_ALIASES[key];
  if (!r) throw new Error(`unknown recurrence "${name}"; use one of: ${Object.keys(PER_YEAR).join(", ")}`);
  return r;
}

const costOf = (hourlyMinor, minutes, count = 1) => Math.round((hourlyMinor * minutes * count) / 60);

/**
 * Work out the receipt. `people` is [[grade, count], …]; `rates` overrides hourly rates by grade.
 * Returns formatted money for display and a `minor` object (pence or cents) for anything that
 * needs to add things up.
 */
export function meetingCost({
  people, minutes, recurs = "once", prep = 0, refocus = DEFAULT_REFOCUS, currency = "GBP",
  rates = {}, decisions, title = "Meeting",
}) {
  currency = String(currency).toUpperCase();
  if (!LOCALES[currency]) throw new Error(`unknown currency "${currency}"; use GBP, USD or EUR`);
  if (!Number.isFinite(minutes) || minutes <= 0 || minutes > 24 * 60) throw new Error("--minutes must be between 1 and 1440");
  for (const [name, v] of [["prep", prep], ["refocus", refocus]]) {
    if (!Number.isFinite(v) || v < 0 || v > 24 * 60) throw new Error(`--${name} must be between 0 and 1440 minutes`);
  }
  if (decisions !== undefined && (!Number.isInteger(decisions) || decisions < 0)) throw new Error("--decisions must be a whole number");
  const recur = recurrence(recurs);
  const hourly = (g) => Math.round((rates[g] ?? RATES[g][currency]) * 100);

  const lines = people.map(([g, count]) => {
    const amount = costOf(hourly(g), minutes, count);
    return { grade: g, label: LABELS[g], count, rate: money(hourly(g), currency), amount: money(amount, currency), amountMinor: amount };
  });
  const attendees = people.reduce((n, [, c]) => n + c, 0);
  const meeting = lines.reduce((n, l) => n + l.amountMinor, 0);
  const refocusMinor = people.reduce((n, [g, c]) => n + costOf(hourly(g), refocus, c), 0);
  const prepMinor = people.reduce((n, [g, c]) => n + costOf(hourly(g), prep, c), 0);
  const total = meeting + refocusMinor + prepMinor;
  const perYear = PER_YEAR[recur];
  const annual = total * perYear;
  const personHours = Math.round((attendees * (minutes + refocus + prep) * perYear) / 6) / 10;

  // The email instead: the average attendee writes it, everyone reads it.
  const averageHourly = people.reduce((n, [g, c]) => n + hourly(g) * c, 0) / attendees;
  const emailMinor = costOf(averageHourly, EMAIL.writeMinutes)
    + people.reduce((n, [g, c]) => n + costOf(hourly(g), EMAIL.readMinutes, c), 0);
  const savingMinor = Math.max(0, total - emailMinor);

  const comparisons = COMPARISONS.map(({ item, price }) => ({ item, count: Math.floor(annual / price[currency]) }));

  return {
    title, currency, minutes, recurs: recur, attendees, prepMinutes: prep, refocusMinutes: refocus,
    lines,
    meeting: money(meeting, currency),
    refocus: money(refocusMinor, currency),
    prep: money(prepMinor, currency),
    total: money(total, currency),
    perYear,
    annual: money(annual, currency, { whole: true }),
    personHoursPerYear: personHours,
    email: { writeMinutes: EMAIL.writeMinutes, readMinutes: EMAIL.readMinutes, cost: money(emailMinor, currency), saving: money(savingMinor, currency) },
    decisions: decisions ?? null,
    costPerDecision: decisions === undefined ? null : decisions === 0 ? "undefined" : money(Math.round(total / decisions), currency),
    comparisons,
    minor: { meeting, refocus: refocusMinor, prep: prepMinor, total, annual, email: emailMinor, saving: savingMinor },
  };
}

const W = 50;
const row = (left, right = "") => {
  if (!right) return ` ${left}`;
  const gap = W - 2 - left.length - right.length;
  return ` ${left}${" ".repeat(Math.max(1, gap))}${right}`;
};
const centre = (s) => " ".repeat(Math.max(0, Math.floor((W - s.length) / 2))) + s;
const plural = (n, one, many = `${one}s`) => `${n.toLocaleString("en-GB")} ${n === 1 ? one : many}`;

/** The receipt, as monospaced text. */
export function formatReceipt(r) {
  const rule = "=".repeat(W);
  const thin = "-".repeat(W);
  const out = [rule, centre("MEETING RECEIPT"), centre(`${r.title} · ${r.recurs === "once" ? "one-off" : r.recurs}`), rule];
  const amountWidth = Math.max(...r.lines.map((l) => l.amount.length));
  for (const l of r.lines) out.push(row(`${l.count} × ${l.label}`, `${l.rate}/h × ${r.minutes}m  ${l.amount.padStart(amountWidth)}`));
  out.push(thin);
  out.push(row(`Meeting (${plural(r.attendees, "person", "people")} × ${r.minutes}m)`, r.meeting));
  if (r.refocusMinutes) out.push(row(`Refocus allowance (${r.refocusMinutes}m each)`, r.refocus));
  if (r.prepMinutes) out.push(row(`Prep (${r.prepMinutes}m each)`, r.prep));
  out.push(thin);
  out.push(row("TOTAL, THIS MEETING", r.total));
  if (r.perYear > 1) {
    out.push(row(`${r.recurs[0].toUpperCase()}${r.recurs.slice(1)}, ${r.perYear} a year`, r.annual));
    out.push(row("Person-hours a year", r.personHoursPerYear.toLocaleString("en-GB")));
  }
  out.push(thin);
  if (r.decisions !== null) {
    out.push(row("Decisions made", String(r.decisions)));
    out.push(row("Cost per decision", r.costPerDecision));
  }
  out.push(row(`As an email (${r.email.writeMinutes}m to write, ${r.email.readMinutes}m to read)`, r.email.cost));
  out.push(row("You'd save", r.email.saving));
  out.push(thin);
  const [coffee, monitors] = r.comparisons;
  out.push(row(`${r.perYear > 1 ? "A year of this" : "That"} is ${plural(coffee.count, "flat white")}`));
  out.push(row(`or ${plural(monitors.count, "second monitor")}.`));
  out.push(rule, centre("THANK YOU FOR YOUR ALIGNMENT"), centre("Rates are assumptions, not payroll."), rule);
  return out.join("\n");
}

/** Parse the command line into meetingCost() options, plus { json }. */
export function parseArgs(argv) {
  const opts = { rates: [] };
  let json = false;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const next = () => {
      if (i + 1 >= argv.length) throw new Error(`${a} needs a value`);
      return argv[++i];
    };
    if (a === "--json") json = true;
    else if (a === "--people") opts.people = parsePeople(next());
    else if (a === "--minutes") opts.minutes = Number(next());
    else if (a === "--recurs") opts.recurs = next();
    else if (a === "--prep") opts.prep = Number(next());
    else if (a === "--refocus") opts.refocus = Number(next());
    else if (a === "--currency") opts.currency = next();
    else if (a === "--rate") opts.rates.push(next());
    else if (a === "--decisions") opts.decisions = Number(next());
    else if (a === "--title") opts.title = next();
    else throw new Error(`unknown option ${a}`);
  }
  if (!opts.people) throw new Error('--people is required, e.g. --people "director:1,senior:3,mid:4"');
  if (opts.minutes === undefined) throw new Error("--minutes is required");
  opts.rates = parseRates(opts.rates);
  return { opts, json };
}

const USAGE = 'usage: meeting-cost.mjs --people "<grade>:<count>,…" --minutes <n> [--recurs once|daily|weekly|fortnightly|monthly|quarterly]'
  + ' [--prep <min>] [--refocus <min>] [--currency GBP|USD|EUR] [--rate <grade>=<hourly>,…] [--decisions <n>] [--title "<title>"] [--json]'
  + `\ngrades: ${Object.keys(RATES).join(", ")}`;

export function main(argv, log = console.log) {
  if (!argv.length || argv.includes("-h") || argv.includes("--help")) {
    log(USAGE);
    return argv.length ? 0 : 2;
  }
  const { opts, json } = parseArgs(argv);
  const r = meetingCost(opts);
  log(json ? JSON.stringify(r, null, 2) : formatReceipt(r));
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
