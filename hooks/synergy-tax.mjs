#!/usr/bin/env node
// Synergy tax: a Claude Code Stop hook. After each reply it counts the corporate buzzwords in
// Claude's last message, charges 10p a word, and shows the bill with a running session total.
//
// It only ever shows a message to the user. It never blocks, never feeds anything back to
// Claude, and exits 0 whatever happens, so a broken tax office can't break a session.
//
// Turn it off with the environment variable WAFFLEWORKS_SYNERGY_TAX=off (or 0 / false / no).
//
// The same script also issues the bill. The invoice skill runs
//
//   node synergy-tax.mjs invoice [--session <id>] [--data-dir <dir>]
//
// which prints the session's itemised ledger, VAT and rank as JSON (see `invoice` below).
import { mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

export const RATE_PENCE = 10;
export const VAT_RATE = 0.2;

// [label shown to the user, pattern]. Patterns are matched case-insensitively on word boundaries.
// Words that are everyday technical vocabulary (align, unpack, pivot, unlock, ecosystem,
// end-to-end) are left out or narrowed so ordinary coding talk doesn't get taxed.
export const BUZZWORDS = [
  ["synergy", "synerg(?:y|ies|ise|ize|istic(?:ally)?)"],
  ["leverage", "leverag(?:e|es|ed|ing)"],
  ["circle back", "circl(?:e|ed|ing) back"],
  ["touch base", "touch(?:ing)? base"],
  ["low-hanging fruit", "low[- ]hanging fruit"],
  ["move the needle", "mov(?:e|es|ed|ing) the needle"],
  ["north star", "north[- ]star"],
  ["deep dive", "deep[- ]div(?:e|es|ing)"],
  ["double-click", "double[- ]click(?:ing)? (?:on|into)"],
  ["alignment", "alignment|align(?:ed)? on"],
  ["bandwidth", "bandwidth(?! limit| throttl)"],
  ["paradigm shift", "paradigm shifts?"],
  ["best-in-class", "best[- ]in[- ]class"],
  ["world-class", "world[- ]class"],
  ["game-changer", "game[- ]chang(?:er|ers|ing)"],
  ["holistic", "holistic(?:ally)?"],
  ["value-add", "value[- ]add(?:ed)?"],
  ["stakeholders", "stakeholders?"],
  ["deliverables", "deliverables?"],
  ["actionable", "actionable"],
  ["going forward", "going forward"],
  ["take it offline", "take (?:it|this|that) offline"],
  ["boil the ocean", "boil(?:ing)? the ocean"],
  ["empower", "empower(?:s|ed|ing|ment)?"],
  ["robust", "robust(?:ly|ness)?"],
  ["seamless", "seamless(?:ly)?"],
  ["streamline", "streamlin(?:e|es|ed|ing)"],
  ["scalable", "scalable"],
  ["cutting-edge", "cutting[- ]edge"],
  ["next-gen", "next[- ]gen(?:eration)?"],
  ["journey", "journeys?"],
  ["learnings", "learnings"],
  ["key takeaways", "key takeaways?"],
  ["thought leadership", "thought leaders?(?:hip)?"],
  ["pain point", "pain points?"],
  ["win-win", "win[- ]win"],
  ["mission-critical", "mission[- ]critical"],
  ["ducks in a row", "ducks in a row"],
  ["helicopter view", "helicopter view"],
  ["blue-sky thinking", "blue[- ]sky thinking"],
  ["outside the box", "outside the box"],
  ["at the end of the day", "at the end of the day"],
  ["quick win", "quick wins?"],
  ["de-risk", "de-?risk(?:s|ed|ing)?"],
  ["operationalise", "operationali[sz](?:e|es|ed|ing)"],
  ["ideate", "ideat(?:e|es|ed|ing|ion)"],
  ["level-set", "level[- ]set(?:ting)?"],
  ["impactful", "impactful"],
  ["transformational", "transformational"],
  ["reimagine", "re-?imagin(?:e|es|ed|ing)"],
  ["single pane of glass", "single pane of glass"],
  ["laser-focused", "laser[- ]focus(?:ed)?"],
  ["wheelhouse", "wheelhouse"],
  ["hard stop", "hard stop"],
  ["tiger team", "tiger teams?"],
  ["growth mindset", "growth mindset"],
  ["headwinds", "headwinds?"],
  ["secret sauce", "secret sauce"],
  ["net-net", "net[- ]net"],
  ["thought partner", "thought partners?(?:ship)?"],
  ["omnichannel", "omni-?channel"],
  ["upskill", "up-?skill(?:s|ed|ing)?"],
  ["evangelise", "evangeli[sz](?:e|es|ed|ing)|evangelists?"],
  ["bleeding edge", "bleeding[- ]edge"],
  ["run it up the flagpole", "run(?:ning)? (?:it|this|that) up the flagpole"],
  ["peel back the onion", "peel(?:ing)? back the onion"],
  ["land the plane", "land(?:ing)? the plane"],
  ["30,000-foot view", "(?:30,?000|thirty[- ]thousand)[- ]f(?:oo|ee)t view"],
  ["unlock value", "unlock(?:s|ed|ing)? (?:value|potential)"],
  ["hit the ground running", "hit(?:ting)? the ground running"],
  ["put a pin in it", "put(?:ting)? a pin in (?:it|this|that)"],
].map(([label, src]) => [label, new RegExp(`\\b(?:${src})\\b`, "gi")]);

// Session totals at which the user is promoted. Checked in order; the highest one crossed wins.
export const PROMOTIONS = [
  [10, "Senior Manager"],
  [25, "Director of Alignment"],
  [50, "VP, Synergy"],
  [100, "Chief Synergy Officer"],
  [250, "Thought Leader (LinkedIn verified)"],
];

/** Remove fenced code blocks and inline code, so code is never taxed. */
export function stripCode(text) {
  return text.replace(/```[\s\S]*?(?:```|$)/g, " ").replace(/`[^`\n]*`/g, " ");
}

/** Count buzzwords. Returns { total, hits: [[label, count], ...] } sorted by count, then label. */
export function countBuzzwords(text) {
  const prose = stripCode(String(text ?? ""));
  const hits = [];
  let total = 0;
  for (const [label, re] of BUZZWORDS) {
    const n = prose.match(re)?.length ?? 0;
    if (n) {
      hits.push([label, n]);
      total += n;
    }
  }
  hits.sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  return { total, hits };
}

export function formatMoney(pence) {
  return pence < 100 ? `${pence}p` : `£${(pence / 100).toFixed(2)}`;
}

/** Highest promotion whose threshold was crossed going from `before` to `after`, if any. */
export function promotion(before, after) {
  let title = null;
  for (const [at, name] of PROMOTIONS) if (before < at && after >= at) title = name;
  return title;
}

/** Job title held at a session total, and the next promotion ({ title, at, wordsToGo }) if any. */
export function rank(words) {
  let title = "Junior Associate";
  let next = null;
  for (const [at, name] of PROMOTIONS) {
    if (words >= at) title = name;
    else if (!next) next = { title: name, at, wordsToGo: at - words };
  }
  return { title, next };
}

export function formatMessage({ total, hits }, session) {
  const shown = hits.slice(0, 4).map(([label, n]) => (n > 1 ? `${label} ×${n}` : label));
  if (hits.length > 4) shown.push(`+${hits.length - 4} more`);
  const words = total === 1 ? "buzzword" : "buzzwords";
  let msg = `💼 Synergy tax: ${total} ${words} × ${RATE_PENCE}p = ${formatMoney(total * RATE_PENCE)}`
    + ` (${shown.join(", ")}) · session: ${session.words} words, ${formatMoney(session.words * RATE_PENCE)} owed`;
  const title = promotion(session.words - total, session.words);
  if (title) msg += ` · 🎉 Promoted to ${title}`;
  return msg;
}

/** The text of the last assistant message in a Claude Code transcript (JSONL), or "". */
export function lastAssistantText(transcriptPath) {
  let lines;
  try {
    lines = readFileSync(transcriptPath, "utf8").split("\n");
  } catch {
    return "";
  }
  for (let i = lines.length - 1; i >= 0; i--) {
    let entry;
    try {
      entry = JSON.parse(lines[i]);
    } catch {
      continue;
    }
    if (entry?.type !== "assistant") continue;
    const content = entry.message?.content;
    if (typeof content === "string") return content;
    if (Array.isArray(content)) {
      const text = content.filter((b) => b?.type === "text").map((b) => b.text).join("\n");
      if (text) return text;
    }
  }
  return "";
}

const DEFAULT_DIR = () => join(tmpdir(), "waffleworks");
const stateName = (sessionId) => `synergy-${String(sessionId || "default").replace(/[^\w-]/g, "-").slice(0, 100)}.json`;

function stateFile(sessionId, env) {
  const dir = env.CLAUDE_PLUGIN_DATA || DEFAULT_DIR();
  mkdirSync(dir, { recursive: true });
  return join(dir, stateName(sessionId));
}

/** A saved state, or null if it isn't one. Older states have no ledger: treat it as empty. */
function readState(file) {
  const saved = JSON.parse(readFileSync(file, "utf8"));
  if (!Number.isFinite(saved?.words) || !Number.isFinite(saved?.turns)) return null;
  const ledger = {};
  if (saved.ledger && typeof saved.ledger === "object") {
    for (const [label, n] of Object.entries(saved.ledger)) if (Number.isFinite(n) && n > 0) ledger[label] = n;
  }
  return { words: saved.words, turns: saved.turns, ledger };
}

/**
 * Add this turn's buzzwords ({ total, hits } from countBuzzwords) to the session's running total
 * and itemised ledger, and return the new state: { words, turns, ledger: { label: count } }.
 */
export function recordTurn(sessionId, { total, hits = [] }, env = process.env) {
  let file;
  let state = { words: 0, turns: 0, ledger: {} };
  try {
    file = stateFile(sessionId, env);
    state = readState(file) ?? state;
  } catch {
    // first turn, or unreadable state: start from zero
  }
  const ledger = { ...state.ledger };
  for (const [label, n] of hits) ledger[label] = (ledger[label] ?? 0) + n;
  state = { words: state.words + total, turns: state.turns + 1, ledger };
  try {
    if (file) writeFileSync(file, JSON.stringify(state));
  } catch {
    // read-only disk: the running total just won't persist
  }
  return state;
}

/** Turn a saved state into the bill: itemised lines, subtotal, VAT, total and rank. */
export function invoice(state, { session = null, issued = new Date() } = {}) {
  const lines = Object.entries(state.ledger ?? {})
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([label, count]) => ({ label, count, amount: formatMoney(count * RATE_PENCE) }));
  const itemised = lines.reduce((sum, l) => sum + l.count, 0);
  const words = Math.max(state.words, itemised);
  if (words > itemised) {
    // Words billed by an older version of the hook, before the ledger was itemised.
    const count = words - itemised;
    lines.push({ label: "miscellaneous jargon (pre-itemisation)", count, amount: formatMoney(count * RATE_PENCE) });
  }
  const subtotal = words * RATE_PENCE;
  const vat = Math.round(subtotal * VAT_RATE);
  const { title, next } = rank(words);
  return {
    found: true,
    session,
    issued: issued.toISOString().slice(0, 10),
    turns: state.turns,
    words,
    lines,
    unitPrice: formatMoney(RATE_PENCE),
    subtotal: formatMoney(subtotal),
    vatRate: `${VAT_RATE * 100}%`,
    vat: formatMoney(vat),
    total: formatMoney(subtotal + vat),
    rank: title,
    next,
  };
}

/** Where ledgers may be: the hook writes to CLAUDE_PLUGIN_DATA, or a temp folder without it. */
export function ledgerDirs({ dataDir, env = process.env } = {}) {
  const real = (v) => (typeof v === "string" && v.trim() && !v.includes("${") ? v.trim() : null);
  const configDir = real(env.CLAUDE_CONFIG_DIR) ?? join(homedir(), ".claude");
  const dirs = [
    real(dataDir),
    real(env.CLAUDE_PLUGIN_DATA),
    join(configDir, "plugins", "data", "waffleworks-waffleworks"),
    DEFAULT_DIR(),
  ].filter(Boolean);
  return [...new Set(dirs)];
}

/**
 * Find a session's ledger and bill it. With no usable session id (an agent that doesn't fill in
 * ${CLAUDE_SESSION_ID}), bills the most recently updated ledger instead.
 * Returns invoice(...), or { found: false, session, searched } when there is nothing to bill.
 */
export function findInvoice({ session, dataDir, env = process.env, issued } = {}) {
  const id = typeof session === "string" && session.trim() && !session.includes("${") ? session.trim() : null;
  const searched = ledgerDirs({ dataDir, env });
  const candidates = [];
  for (const dir of searched) {
    let names;
    try {
      names = id ? [stateName(id)] : readdirSync(dir).filter((f) => /^synergy-.+\.json$/.test(f));
    } catch {
      continue; // no such folder
    }
    for (const name of names) {
      try {
        const file = join(dir, name);
        const state = readState(file);
        if (state) candidates.push({ state, mtime: statSync(file).mtimeMs, session: name.slice(8, -5) });
      } catch {
        // missing or unreadable: not this one
      }
    }
  }
  if (!candidates.length) return { found: false, session: id, searched };
  const best = candidates.sort((a, b) => b.mtime - a.mtime)[0];
  return invoice(best.state, { session: best.session, issued });
}

/** Parse `invoice [--session <id>] [--data-dir <dir>]`. */
export function parseInvoiceArgs(args) {
  const opts = {};
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--session") opts.session = args[++i];
    else if (args[i] === "--data-dir") opts.dataDir = args[++i];
  }
  return opts;
}

export function disabled(env = process.env) {
  return /^(0|off|false|no)$/i.test(String(env.WAFFLEWORKS_SYNERGY_TAX ?? "").trim());
}

/** Turn the hook's stdin into the JSON to print, or "" to print nothing. */
export function run(stdin, env = process.env) {
  if (disabled(env)) return "";
  let input;
  try {
    input = JSON.parse(stdin);
  } catch {
    return "";
  }
  const text = typeof input?.last_assistant_message === "string"
    ? input.last_assistant_message
    : input?.transcript_path ? lastAssistantText(input.transcript_path) : "";
  const result = countBuzzwords(text);
  if (!result.total) return ""; // plain English is tax-free
  const session = recordTurn(input.session_id, result, env);
  return JSON.stringify({ systemMessage: formatMessage(result, session) });
}

async function main() {
  const [command, ...args] = process.argv.slice(2);
  if (command === "invoice") {
    let out;
    try {
      out = findInvoice(parseInvoiceArgs(args));
    } catch (err) {
      out = { found: false, error: String(err?.message ?? err) };
    }
    process.stdout.write(JSON.stringify(out, null, 2) + "\n");
    process.exit(0);
  }
  try {
    const chunks = [];
    for await (const chunk of process.stdin) chunks.push(chunk);
    const out = run(Buffer.concat(chunks).toString("utf8"));
    if (out) process.stdout.write(out + "\n");
  } catch {
    // never let the hook fail the session
  }
  process.exit(0);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
