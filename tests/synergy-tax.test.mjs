// Tests for the synergy tax Stop hook (hooks/synergy-tax.mjs).
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ROOT } from "./helpers.mjs";
import { countBuzzwords, findInvoice, formatMoney, invoice, parseInvoiceArgs, promotion, rank, run, stripCode } from "../hooks/synergy-tax.mjs";

const SCRIPT = join(ROOT, "hooks", "synergy-tax.mjs");
const freshEnv = (extra = {}) => ({ ...process.env, CLAUDE_PLUGIN_DATA: mkdtempSync(join(tmpdir(), "synergy-")), WAFFLEWORKS_SYNERGY_TAX: "", ...extra });
const hook = (input, env) => spawnSync(process.execPath, [SCRIPT], {
  input: typeof input === "string" ? input : JSON.stringify(input), env, encoding: "utf8",
});

test("counts buzzwords, including repeats and inflections", () => {
  const { total, hits } = countBuzzwords("We leveraged synergies to circle back, then Leverage it going forward.");
  assert.equal(total, 5);
  assert.deepEqual(hits[0], ["leverage", 2]);
  assert.ok(hits.some(([label]) => label === "synergy"));
});

test("plain English and ordinary coding talk are tax-free", () => {
  for (const text of [
    "Fixed the null check in login.ts and added a test.",
    "Align the buttons, unpack the tuple, unlock the mutex and run the end-to-end suite.",
    "The npm ecosystem has a pivot table library.",
    "Styled it with Tailwind, then ran the build at 30,000 feet on the plane.",
  ]) assert.equal(countBuzzwords(text).total, 0, text);
});

test("code blocks and inline code are not taxed", () => {
  assert.equal(stripCode("a `leverage()` b").includes("leverage"), false);
  assert.equal(countBuzzwords("Done.\n```js\nconst synergy = leverage(robust);\n```\n").total, 0);
  assert.equal(countBuzzwords("Robust. ```unterminated synergy").total, 1);
});

test("money and promotions", () => {
  assert.equal(formatMoney(40), "40p");
  assert.equal(formatMoney(170), "£1.70");
  assert.equal(promotion(9, 10), "Senior Manager");
  assert.equal(promotion(10, 12), null);
  assert.equal(promotion(0, 60), "VP, Synergy", "jumping several thresholds gives the highest");
});

test("hook prints a systemMessage and never blocks", () => {
  const r = hook({ session_id: "s1", last_assistant_message: "Let's circle back and leverage this." }, freshEnv());
  assert.equal(r.status, 0);
  const out = JSON.parse(r.stdout);
  assert.deepEqual(Object.keys(out), ["systemMessage"], "only a user-facing message: no decision, no reason");
  assert.match(out.systemMessage, /Synergy tax: 2 buzzwords × 10p = 20p/);
  assert.match(out.systemMessage, /circle back/);
  assert.match(out.systemMessage, /session: 2 words, 20p owed/);
});

test("keeps a running total per session", () => {
  const env = freshEnv();
  hook({ session_id: "s1", last_assistant_message: "synergy synergy synergy" }, env);
  const second = JSON.parse(hook({ session_id: "s1", last_assistant_message: "robust" }, env).stdout);
  assert.match(second.systemMessage, /session: 4 words, 40p owed/);
  const other = JSON.parse(hook({ session_id: "s2", last_assistant_message: "robust" }, env).stdout);
  assert.match(other.systemMessage, /session: 1 words?, 10p owed/, "sessions are counted separately");
  const state = JSON.parse(readFileSync(join(env.CLAUDE_PLUGIN_DATA, "synergy-s1.json"), "utf8"));
  assert.deepEqual(state, { words: 4, turns: 2, ledger: { synergy: 3, robust: 1 } });
});

test("says nothing when there's nothing to tax", () => {
  const r = hook({ session_id: "s1", last_assistant_message: "Done. Tests pass." }, freshEnv());
  assert.equal(r.status, 0);
  assert.equal(r.stdout, "");
});

test("can be turned off", () => {
  for (const v of ["off", "0", "false", "NO"]) {
    const r = hook({ session_id: "s1", last_assistant_message: "synergy" }, freshEnv({ WAFFLEWORKS_SYNERGY_TAX: v }));
    assert.equal(r.stdout, "", v);
  }
});

test("bad or empty input exits 0 silently", () => {
  for (const input of ["", "not json", "null", "{}", "[]"]) {
    const r = hook(input, freshEnv());
    assert.equal(r.status, 0, input);
    assert.equal(r.stdout, "", input);
  }
});

test("falls back to the transcript when last_assistant_message is missing", () => {
  const dir = mkdtempSync(join(tmpdir(), "synergy-t-"));
  const transcript = join(dir, "t.jsonl");
  writeFileSync(transcript, [
    { type: "user", message: { content: "make it robust" } },
    { type: "assistant", message: { content: [{ type: "text", text: "A seamless, robust fix." }, { type: "tool_use", name: "Edit" }] } },
    "not json",
  ].map((l) => (typeof l === "string" ? l : JSON.stringify(l))).join("\n"));
  const out = JSON.parse(run(JSON.stringify({ session_id: "t", transcript_path: transcript }), { CLAUDE_PLUGIN_DATA: dir }));
  assert.match(out.systemMessage, /2 buzzwords/);
  assert.equal(run(JSON.stringify({ session_id: "t", transcript_path: join(dir, "missing.jsonl") }), { CLAUDE_PLUGIN_DATA: dir }), "");
});

test("hooks.json runs the script on Stop through the plugin root", () => {
  const cfg = JSON.parse(readFileSync(join(ROOT, "hooks", "hooks.json"), "utf8"));
  const cmds = cfg.hooks.Stop.flatMap((g) => g.hooks).map((h) => h.command);
  assert.deepEqual(cmds, ['node "${CLAUDE_PLUGIN_ROOT}/hooks/synergy-tax.mjs"']);
});

test("newer buzzwords are taxed too", () => {
  const { total, hits } = countBuzzwords(
    "With a growth mindset and a 30,000-foot view we can land the plane, unlock value and hit the ground running.");
  assert.equal(total, 5);
  assert.deepEqual(hits.map(([label]) => label).sort(),
    ["30,000-foot view", "growth mindset", "hit the ground running", "land the plane", "unlock value"]);
});

test("ranks and the next promotion", () => {
  assert.deepEqual(rank(0), { title: "Junior Associate", next: { title: "Senior Manager", at: 10, wordsToGo: 10 } });
  assert.deepEqual(rank(37), { title: "Director of Alignment", next: { title: "VP, Synergy", at: 50, wordsToGo: 13 } });
  assert.deepEqual(rank(999), { title: "Thought Leader (LinkedIn verified)", next: null });
});

test("the invoice itemises the ledger and adds up", () => {
  const bill = invoice({ words: 37, turns: 12, ledger: { robust: 4, leverage: 9, "north star": 4, synergy: 3, stakeholders: 7,
    seamless: 3, "circle back": 5, "low-hanging fruit": 1, "30,000-foot view": 1 } },
  { session: "4f2a9c11", issued: new Date("2026-11-25T12:00:00Z") });
  assert.equal(bill.found, true);
  assert.equal(bill.issued, "2026-11-25");
  assert.deepEqual(bill.lines.slice(0, 5).map((l) => [l.label, l.count, l.amount]), [
    ["leverage", 9, "90p"], ["stakeholders", 7, "70p"], ["circle back", 5, "50p"], ["north star", 4, "40p"], ["robust", 4, "40p"],
  ], "sorted by count, then label");
  assert.equal(bill.lines.reduce((n, l) => n + l.count, 0), 37);
  assert.deepEqual([bill.subtotal, bill.vatRate, bill.vat, bill.total], ["£3.70", "20%", "74p", "£4.44"]);
  assert.equal(bill.rank, "Director of Alignment");
  assert.deepEqual(bill.next, { title: "VP, Synergy", at: 50, wordsToGo: 13 });
});

test("words billed before the ledger existed get their own line", () => {
  const bill = invoice({ words: 12, turns: 3, ledger: { synergy: 2 } });
  assert.deepEqual(bill.lines.map((l) => [l.label, l.count]), [["synergy", 2], ["miscellaneous jargon (pre-itemisation)", 10]]);
  assert.equal(bill.total, "£1.44");
  assert.equal(bill.rank, "Senior Manager");
});

test("invoice finds the session's ledger the hook wrote", () => {
  const env = freshEnv();
  hook({ session_id: "abc", last_assistant_message: "Leverage the synergy. Leverage it robustly." }, env);
  const bill = findInvoice({ session: "abc", env: { CLAUDE_PLUGIN_DATA: env.CLAUDE_PLUGIN_DATA, CLAUDE_CONFIG_DIR: env.CLAUDE_PLUGIN_DATA } });
  assert.equal(bill.found, true);
  assert.equal(bill.session, "abc");
  assert.deepEqual(bill.lines.map((l) => [l.label, l.count]), [["leverage", 2], ["robust", 1], ["synergy", 1]]);
  assert.equal(bill.total, "48p");
});

test("invoice falls back to the newest ledger when the session id isn't filled in", () => {
  const dir = mkdtempSync(join(tmpdir(), "synergy-i-"));
  writeFileSync(join(dir, "synergy-old.json"), JSON.stringify({ words: 1, turns: 1, ledger: { robust: 1 } }));
  const newer = join(dir, "synergy-new.json");
  writeFileSync(newer, JSON.stringify({ words: 2, turns: 1, ledger: { synergy: 2 } }));
  const later = new Date(Date.now() + 60_000);
  utimesSync(newer, later, later);
  for (const session of [undefined, "", "${CLAUDE_SESSION_ID}"]) {
    const bill = findInvoice({ session, dataDir: dir, env: { CLAUDE_CONFIG_DIR: dir } });
    assert.equal(bill.session, "new", String(session));
    assert.equal(bill.words, 2);
  }
});

test("invoice reports nothing to bill without a ledger", () => {
  const dir = mkdtempSync(join(tmpdir(), "synergy-n-"));
  const bill = findInvoice({ session: "nope", dataDir: dir, env: { CLAUDE_CONFIG_DIR: dir } });
  assert.equal(bill.found, false);
  assert.equal(bill.session, "nope");
  assert.ok(bill.searched.includes(dir));
  assert.ok(!findInvoice({ dataDir: "${CLAUDE_PLUGIN_DATA}", env: { CLAUDE_CONFIG_DIR: dir } })
    .searched.includes("${CLAUDE_PLUGIN_DATA}"), "unfilled variables are ignored");
});

test("invoice command line prints JSON and exits 0", () => {
  assert.deepEqual(parseInvoiceArgs(["--session", "s1", "--data-dir", "/x"]), { session: "s1", dataDir: "/x" });
  const env = freshEnv();
  hook({ session_id: "cli", last_assistant_message: "Let's circle back." }, env);
  const r = spawnSync(process.execPath, [SCRIPT, "invoice", "--session", "cli", "--data-dir", env.CLAUDE_PLUGIN_DATA],
    { env, encoding: "utf8" });
  assert.equal(r.status, 0);
  const bill = JSON.parse(r.stdout);
  assert.equal(bill.found, true);
  assert.equal(bill.total, "12p");
  const none = spawnSync(process.execPath, [SCRIPT, "invoice", "--session", "missing", "--data-dir", env.CLAUDE_PLUGIN_DATA],
    { env, encoding: "utf8" });
  assert.equal(none.status, 0);
  assert.equal(JSON.parse(none.stdout).found, false);
});
