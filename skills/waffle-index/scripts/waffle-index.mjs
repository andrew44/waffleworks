#!/usr/bin/env node
// Waffle Index: scores how corporate a piece of writing is. No dependencies: Node >= 20.
//
//   node waffle-index.mjs <file|-> [more files…] [--json] [--max <n>]
//
// Reads each file (or stdin for "-"), ignores code, front matter, HTML tags and URLs, and
// reports:
//   - the Waffle Index: buzzwords per 100 words, with hedges and passive constructions
//     counted at half weight, and the band it falls in;
//   - every buzzword found, with a plain-English swap;
//   - hedges, passive constructions (a heuristic), sentence length and the Gunning fog index;
//   - the sentence to fix first.
//
// --json prints the report as JSON: one object for one input, an array for several.
// --max <n> makes it a linter: exit 1 if any input scores above n (handy in CI).
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

// [label, pattern, plain-English swap]. Matched case-insensitively on word boundaries.
// Phrases that contain other entries come first: each match is blanked out once counted,
// so nothing is counted twice. Everyday technical words (align, unpack, pivot table,
// end-to-end, ecosystem, drill down, granular) are left out or narrowed, so the index can
// run over engineering docs without flagging plain technical writing.
export const LEXICON = [
  ["at the end of the day", "at the end of the day", "ultimately"],
  ["at this point in time", "at this point in time", "now"],
  ["30,000-foot view", "(?:30,?000|thirty[- ]thousand|50,?000)[- ]f(?:oo|ee)t view|helicopter view", "overview"],
  ["single pane of glass", "single pane of glass", "one screen"],
  ["run it up the flagpole", "run(?:ning)? (?:it|this|that) up the flagpole", "test the idea"],
  ["peel back the onion", "peel(?:ing)? (?:back )?the onion", "look deeper"],
  ["hit the ground running", "hit(?:ting)? the ground running", "start quickly"],
  ["put a pin in it", "put(?:ting)? a pin in (?:it|this|that)", "pause"],
  ["low-hanging fruit", "low[- ]hanging fruit", "easy jobs"],
  ["move the needle", "mov(?:e|es|ed|ing) the (?:needle|dial)", "make a difference"],
  ["boil the ocean", "boil(?:ing)? the ocean", "do everything at once"],
  ["ducks in a row", "ducks in a row", "organised"],
  ["blue-sky thinking", "blue[- ]sky thinking", "new ideas"],
  ["outside the box", "outside the box", "differently"],
  ["take it offline", "tak(?:e|es|ing) (?:it|this|that) offline", "talk later"],
  ["land the plane", "land(?:ing)? the plane", "finish"],
  ["bring to the table", "(?:bring|brings|bringing|brought) to the table", "offer"],
  ["on the same page", "on the same page", "agreed"],
  ["per my last email", "per my (?:last|previous) (?:email|message)", "as I said"],
  ["boots on the ground", "boots on the ground", "people"],
  ["excited to announce", "(?:excited|thrilled|delighted|proud) to (?:announce|share)", "announcing"],
  ["unlock value", "unlock(?:s|ed|ing)? (?:value|potential|growth|synergies)", "gain"],
  ["digital transformation", "digital transformations?", "modernising"],
  ["thought leadership", "thought leaders?(?:hip)?", "expertise"],
  ["thought partner", "thought partners?(?:ship)?", "adviser"],
  ["key takeaways", "key takeaways?", "main points"],
  ["value proposition", "value prop(?:osition)?s?", "why people buy it"],
  ["customer-centric", "(?:customer|client|user|people|human)[- ]centric(?:ity)?", "focused on customers"],
  ["best practice", "best practices?", "the usual way"],
  ["core competency", "core competenc(?:y|ies)", "strength"],
  ["growth mindset", "growth mindset", "willingness to learn"],
  ["paradigm shift", "paradigm shifts?", "big change"],
  ["mission-critical", "(?:mission|business)[- ]critical", "essential"],
  ["best-in-class", "best[- ]in[- ]class|best[- ]of[- ]breed", "very good"],
  ["world-class", "world[- ]class", "very good"],
  ["industry-leading", "(?:industry|market)[- ]leading", "good"],
  ["game-changer", "game[- ]chang(?:er|ers|ing)", "big improvement"],
  ["cutting-edge", "cutting[- ]edge|bleeding[- ]edge|state[- ]of[- ]the[- ]art", "new"],
  ["next-gen", "next[- ]gen(?:eration)?", "new"],
  ["future-proof", "future[- ]proof(?:ed|ing)?", "lasting"],
  ["fit for purpose", "fit for purpose", "works"],
  ["table stakes", "table stakes", "the minimum"],
  ["secret sauce", "secret sauce", "advantage"],
  ["win-win", "win[- ]win", "good for both"],
  ["net-net", "net[- ]net", "in short"],
  ["quick win", "quick wins?", "easy improvement"],
  ["pain point", "pain points?", "problem"],
  ["deep dive", "deep[- ]div(?:e|es|ed|ing)", "close look"],
  ["double-click", "double[- ]click(?:ing|ed)? (?:on|into)", "look closer at"],
  ["circle back", "circl(?:e|es|ed|ing) back", "come back to"],
  ["touch base", "touch(?:ing|ed)? base", "talk"],
  ["reach out", "reach(?:es|ing|ed)? out", "contact"],
  ["loop in", "loop(?:s|ed|ing)? (?:you|them|me|us|him|her|everyone) in", "include"],
  ["level-set", "level[- ]set(?:ting)?", "agree the basics"],
  ["hard stop", "hard stop", "I have to leave at"],
  ["tiger team", "tiger teams?", "small team"],
  ["north star", "north[- ]star", "main goal"],
  ["going forward", "(?:going|moving) forward", "from now on"],
  ["for visibility", "for (?:your )?visibility", "FYI"],
  ["please advise", "please advise", "let me know"],
  ["the ask", "the (?:big )?ask", "the request"],
  ["the X space", "in the [a-z]+ space", "in <X>"],
  ["swim lane", "swim[- ]?lanes?", "area"],
  ["workstream", "work[- ]?streams?", "area of work"],
  ["AI-first", "ai[- ](?:first|native|powered|driven)", "say what it does"],
  ["agentic", "agentic", "automated"],
  ["data-driven", "data[- ]driven", "based on data"],
  ["value-add", "value[- ]add(?:ed|s)?|add(?:s|ed|ing)? value", "help"],
  ["synergy", "synerg(?:y|ies|ise|ize|ised|ized|istic(?:ally)?)", "working together"],
  ["leverage", "leverag(?:e|es|ed|ing)", "use"],
  ["alignment", "alignment|align(?:ed)? on", "agreement"],
  ["bandwidth", "bandwidth(?! limit| throttl)", "time"],
  ["holistic", "holistic(?:ally)?", "whole"],
  ["stakeholders", "stakeholders?", "people involved"],
  ["deliverables", "deliverables?", "results"],
  ["actionable", "actionable", "practical"],
  ["actioned", "action(?:ed|ing)|action (?:it|this|that)", "done"],
  ["empower", "empower(?:s|ed|ing|ment)?", "let"],
  ["enablement", "enablement", "help"],
  ["robust", "robust(?:ly|ness)?", "strong"],
  ["seamless", "seamless(?:ly)?", "smooth"],
  ["streamline", "streamlin(?:e|es|ed|ing)", "simplify"],
  ["scalable", "scalab(?:le|ility)", "can grow"],
  ["journey", "journeys?", "process"],
  ["learnings", "learnings", "lessons"],
  ["de-risk", "de-?risk(?:s|ed|ing)?", "make safer"],
  ["operationalise", "operationali[sz](?:e|es|ed|ing|ation)", "put into practice"],
  ["ideate", "ideat(?:e|es|ed|ing|ion)", "think up ideas"],
  ["impactful", "impactful", "effective"],
  ["transformational", "transformational", "big"],
  ["reimagine", "re-?imagin(?:e|es|ed|ing)", "redesign"],
  ["laser-focused", "laser[- ]focus(?:ed)?", "focused"],
  ["wheelhouse", "wheelhouse", "speciality"],
  ["headwinds", "headwinds?", "difficulties"],
  ["omnichannel", "omni-?channel", "across channels"],
  ["upskill", "up-?skill(?:s|ed|ing)?", "train"],
  ["uplevel", "up-?level(?:s|led|ling|ed|ing)?", "improve"],
  ["evangelise", "evangeli[sz](?:e|es|ed|ing)|evangelists?", "promote"],
  ["socialise", "sociali[sz](?:e|es|ed|ing) (?:it|this|that|the)", "share"],
  ["co-create", "co-?creat(?:e|es|ed|ing|ion)", "make together"],
  ["solutioning", "solution(?:ing|ed)", "solving"],
  ["incentivise", "incentivi[sz](?:e|es|ed|ing)", "encourage"],
  ["utilise", "utili[sz](?:e|es|ed|ing|ation)", "use"],
  ["facilitate", "facilitat(?:e|es|ed|ing)", "help"],
  ["cadence", "cadences?", "schedule"],
  ["mindshare", "mind[- ]?share", "attention"],
  ["ballpark", "ballpark", "rough"],
  ["optics", "optics", "how it looks"],
  ["silos", "silo(?:s|ed)", "separate teams"],
  ["sunset", "sunsett(?:ing|ed)|sunset (?:the|this|it|our|a)", "switch off"],
  ["right-size", "right[- ]?siz(?:e|ed|ing)", "cut"],
  ["disruptive", "disruptive|disruptors?", "new"],
  ["innovative", "innovative|innovation", "new"],
  ["strategic", "strategic(?:ally)?", "important"],
  ["proactive", "proactive(?:ly)?", "early"],
  ["passionate", "passionate(?:ly)?", "care about"],
  ["humbled", "humbled", "pleased"],
  ["lean in", "lean(?:s|ing)? in(?:to)?", "commit"],
  ["pivot", "pivot(?:s|ed|ing)? (?:to|away)", "change direction"],
  ["rockstar", "rock ?stars?|ninjas?|gurus?", "expert"],
  ["as per", "as per", "as"],
].map(([label, src, plain]) => ({ label, plain, re: new RegExp(`\\b(?:${src})\\b`, "gi") }));

// Phrases that soften a claim until it can't be held against anyone.
export const HEDGES = [
  "broadly", "in principle", "at this stage", "at this time", "to some extent", "to a certain extent",
  "arguably", "potentially", "it could be argued", "subject to", "where appropriate", "as appropriate",
  "in due course", "somewhat", "relatively", "largely", "in the region of", "more or less", "in many ways",
  "it may be that", "we believe", "we feel", "it would appear", "it seems", "perhaps", "possibly",
  "for now", "for the time being", "on balance", "as things stand", "hopefully", "where possible",
  "if possible", "in some cases", "TBC",
].map((label) => ({ label, re: new RegExp(`\\b${label.replace(/ /g, "\\s+")}\\b`, "gi") }));

// A form of "to be", maybe an adverb, then a past participle. A heuristic: it misses some
// passives and catches some adjectives ("was tired"), so the report calls it approximate.
const IRREGULAR = "made|taken|given|done|seen|shown|known|held|sent|told|built|found|left|put|set|kept|brought|bought|"
  + "caught|chosen|drawn|driven|fallen|forgotten|frozen|hidden|led|lost|meant|paid|run|said|sold|spent|thought|"
  + "understood|won|written|begun|broken|spoken|taught|felt|heard|cut|shut|agreed";
export const PASSIVE = new RegExp(
  `\\b(?:(?:has|have|had|will|would|could|should|must|may|might|can)\\s+)?(?:am|is|are|was|were|be|been|being)\\s+`
  + `(?:(?:been|being)\\s+)?(?:[a-z]+ly\\s+)?(?:[a-z]+ed|${IRREGULAR})\\b`, "gi");

// Bands, by Waffle Index. The titles match the synergy tax's promotion ladder.
export const BANDS = [
  [0, "Plain English", "Junior Associate", "Suspiciously clear. Are you new here?"],
  [1, "Light drizzle", "Senior Manager", "A few buzzwords, but people will understand you."],
  [3, "Business casual", "Director of Alignment", "Readable, with a lanyard on."],
  [6, "Steering committee", "VP, Synergy", "Your point is in there somewhere."],
  [10, "All-hands email", "Chief Synergy Officer", "Everyone will nod. Nobody will know what you said."],
  [20, "Pure waffle", "Thought Leader (LinkedIn verified)", "This is no longer writing. It's weather."],
];

export function band(index) {
  let b = BANDS[0];
  for (const row of BANDS) if (index >= row[0]) b = row;
  const [from, name, title, verdict] = b;
  return { from, name, title, verdict };
}

/** Prose only: drops front matter, fenced and inline code, HTML tags, URLs and link targets. */
export function prose(text) {
  return String(text ?? "")
    .replace(/^﻿?---\r?\n[\s\S]*?\r?\n---\r?\n/, "")
    .replace(/```[\s\S]*?(?:```|$)/g, "\n")
    .replace(/~~~[\s\S]*?(?:~~~|$)/g, "\n")
    .replace(/`[^`\n]*`/g, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<\/?[a-z][^>]*>/gi, " ")
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\bhttps?:\/\/\S+|\bwww\.\S+|\S+@\S+\.\w+/g, " ");
}

const WORD = /[A-Za-z][A-Za-z'’-]*/g;
export const countWords = (text) => (String(text).match(WORD) ?? []).length;

/** Sentences: split on . ! ? and on line breaks between headings, list items and table rows. */
export function sentences(text) {
  return String(text)
    .split(/\n\s*\n|\n(?=\s*(?:[-*+>#|]|\d+[.)])\s)|(?<=[.!?])["'”’)]*\s+/)
    .map((s) => s.replace(/^\s*(?:[-*+>#|]+|\d+[.)])\s*/, "").replace(/\s+/g, " ").trim())
    .filter((s) => countWords(s) > 0);
}

/** Syllables in a word, by vowel groups (an estimate, as every fog index is). */
export function syllables(word) {
  let w = word.toLowerCase().replace(/[^a-z]/g, "");
  if (w.length <= 3) return 1;
  w = w.replace(/(?:[^laeiouy]es|[^laeiouy]ed|[^laeiouy]e)$/, "").replace(/^y/, "");
  return Math.max(1, (w.match(/[aeiouy]{1,2}/g) ?? []).length);
}

/** Gunning fog: 0.4 × (words per sentence + 100 × share of words with 3+ syllables). */
export function fog(words, sentenceCount, complex) {
  if (!words || !sentenceCount) return 0;
  return 0.4 * (words / sentenceCount + (100 * complex) / words);
}

export function readability(f) {
  if (f < 8) return "tabloid";
  if (f < 12) return "broadsheet";
  if (f < 17) return "annual report";
  return "terms and conditions";
}

/** Count every lexicon entry, blanking each match so overlapping entries aren't counted twice. */
export function findBuzzwords(text) {
  let rest = String(text);
  const hits = [];
  for (const { label, plain, re } of LEXICON) {
    let count = 0;
    rest = rest.replace(re, (m) => {
      count++;
      return " ".repeat(m.length);
    });
    if (count) hits.push({ label, count, plain });
  }
  hits.sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
  return hits;
}

export function findHedges(text) {
  const hits = [];
  for (const { label, re } of HEDGES) {
    const count = (String(text).match(re) ?? []).length;
    if (count) hits.push({ label, count });
  }
  return hits.sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
}

export function findPassives(text) {
  return (String(text).match(PASSIVE) ?? []).map((m) => m.replace(/\s+/g, " "));
}

const total = (hits) => hits.reduce((n, h) => n + h.count, 0);
const round1 = (n) => Math.round(n * 10) / 10;

/** The Waffle Index: buzzwords per 100 words, hedges and passives at half weight. */
export function waffleIndex({ words, buzzwords, hedges, passives }) {
  return words ? round1(((buzzwords + 0.5 * (hedges + passives)) * 100) / words) : 0;
}

/** Score a piece of text. `name` is only used for the report's label. */
export function score(text, name = "text") {
  const body = prose(text);
  const list = sentences(body);
  const words = countWords(body);
  const buzz = findBuzzwords(body);
  const hedges = findHedges(body);
  const passives = findPassives(body);
  const complex = (body.match(WORD) ?? []).filter((w) => syllables(w) >= 3).length;
  const f = round1(fog(words, list.length, complex));
  const index = waffleIndex({ words, buzzwords: total(buzz), hedges: total(hedges), passives: passives.length });

  let worst = null;
  for (const s of list) {
    const n = countWords(s);
    if (n < 4) continue;
    const hits = total(findBuzzwords(s)) + 0.5 * (total(findHedges(s)) + findPassives(s).length);
    if (hits >= 1 && (!worst || hits / n > worst.hits / worst.words || (hits / n === worst.hits / worst.words && hits > worst.hits))) {
      worst = { text: s, hits, words: n };
    }
  }

  return {
    name,
    words,
    sentences: list.length,
    averageSentence: list.length ? round1(words / list.length) : 0,
    buzzwords: { total: total(buzz), distinct: buzz.length, hits: buzz },
    hedges: { total: total(hedges), hits: hedges },
    passives: { total: passives.length, examples: [...new Set(passives.map((p) => p.toLowerCase()))].slice(0, 5) },
    fog: f,
    readability: readability(f),
    index,
    band: band(index),
    fixFirst: worst && { text: worst.text, waffle: worst.hits, words: worst.words },
  };
}

/** Ten blocks, one per two points of Waffle Index; full at 20 ("Pure waffle"). */
export function meter(index) {
  const filled = Math.max(0, Math.min(10, Math.round(index / 2)));
  return "█".repeat(filled) + "░".repeat(10 - filled);
}

export function formatReport(r, max) {
  if (!r.words) return `${r.name}: nothing to score (no prose found).`;
  const out = [];
  out.push(`${r.name}`);
  out.push(`  Waffle Index ${r.index.toFixed(1)} per 100 words  ${meter(r.index)}  ${r.band.name} · written like a ${r.band.title}`);
  out.push(`  ${r.band.verdict}`);
  out.push(`  Words ${r.words} · sentences ${r.sentences} · average sentence ${r.averageSentence} words · fog ${r.fog} (${r.readability})`);
  const swaps = r.buzzwords.hits.map((h) => `${h.label}${h.count > 1 ? ` ×${h.count}` : ""} → ${h.plain}`);
  out.push(`  Buzzwords ${r.buzzwords.total} (${r.buzzwords.distinct} distinct)${swaps.length ? `: ${swaps.join("; ")}` : ""}`);
  if (r.hedges.total) out.push(`  Hedges ${r.hedges.total}: ${r.hedges.hits.map((h) => `${h.label}${h.count > 1 ? ` ×${h.count}` : ""}`).join(", ")}`);
  if (r.passives.total) out.push(`  Passive constructions (approx.) ${r.passives.total}: ${r.passives.examples.map((p) => `"${p}"`).join(", ")}`);
  if (r.fixFirst) {
    const t = r.fixFirst.text.length > 160 ? `${r.fixFirst.text.slice(0, 157)}…` : r.fixFirst.text;
    out.push(`  Fix first: "${t}"`);
  }
  if (max !== undefined) out.push(`  ${r.index <= max ? "PASS" : "FAIL"} (${r.index.toFixed(1)} ${r.index <= max ? "≤" : ">"} ${max})`);
  return out.join("\n");
}

const USAGE = "usage: waffle-index.mjs <file|-> [more files…] [--json] [--max <n>]";

export function main(argv, { read = (p) => readFileSync(p === "-" ? 0 : p, "utf8"), log = console.log } = {}) {
  const args = [...argv];
  let json = false;
  let max;
  const inputs = [];
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--json") json = true;
    else if (args[i] === "--max") max = Number(args[++i]);
    else if (args[i] === "-h" || args[i] === "--help") return log(USAGE), 0;
    else inputs.push(args[i]);
  }
  if (!inputs.length || (max !== undefined && !Number.isFinite(max))) {
    console.error(USAGE);
    return 2;
  }
  const reports = inputs.map((p) => score(read(p), p === "-" ? "stdin" : p));
  const failed = max !== undefined && reports.some((r) => r.index > max);
  if (json) {
    const withPass = reports.map((r) => (max === undefined ? r : { ...r, max, pass: r.index <= max }));
    log(JSON.stringify(withPass.length === 1 ? withPass[0] : withPass, null, 2));
  } else {
    log(reports.map((r) => formatReport(r, max)).join("\n\n"));
  }
  return failed ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    process.exitCode = main(process.argv.slice(2));
  } catch (e) {
    console.error(`error: ${e.message}`);
    process.exitCode = 2;
  }
}
