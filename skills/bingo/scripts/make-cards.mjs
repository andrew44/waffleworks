#!/usr/bin/env node
// Build N unique 5x5 bingo cards from a word list. No dependencies: Node >= 20.
//
//   node make-cards.mjs <words.json> <count> <out.pdf> [--html <out.html>] [--slack <out.txt>]
//                       [--md <out.md>] [--theme dark|light] [--paper a4|letter] [--seed <n>]
//
// The main output's type follows its extension (.pdf or .html). The PDF is greyscale and
// print-ready, one card per page. The HTML is for playing on screen, with a light/dark
// switch and per-card "Copy for Teams / Slack" buttons. --slack writes every card as
// Slack-ready text.
//
// words.json: { "title": "...", "topic": [...], "jargon": [...] }
// Each card has one or two blank squares in every row and every column (6-9 blanks in a
// random pattern), so every line holds 3 or 4 words. The words are about two-thirds
// topic terms and one-third jargon. No two cards share the same set of words.
import { readFileSync, writeFileSync } from "node:fs";
import { PAPER, Page, buildPdf, textWidth, wrap } from "./pdf.mjs";

const SIZE = 5;
const MAX_WORDS = SIZE * SIZE - (SIZE + 1); // at least 6 blanks, so at most 19 words
const MAX_EXTRA_BLANKS = 4; // on top of one per row and column: 6-9 blanks in all

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(arr, rand) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const dedupe = (list) => {
  const seen = new Set();
  return list.map((w) => String(w).trim()).filter((w) => {
    const k = w.toLowerCase();
    if (!w || seen.has(k)) return false;
    seen.add(k);
    return true;
  });
};

export function validate(spec) {
  const topic = dedupe(spec.topic ?? []);
  const jargonAll = dedupe(spec.jargon ?? []);
  const topicKeys = new Set(topic.map((w) => w.toLowerCase()));
  const jargon = jargonAll.filter((w) => !topicKeys.has(w.toLowerCase()));
  const total = topic.length + jargon.length;
  if (total < MAX_WORDS + 6) {
    throw new Error(`need at least ${MAX_WORDS + 6} distinct words (have ${total}) so cards can differ`);
  }
  return { ...spec, topic, jargon };
}

/**
 * A random blank pattern for one card: 25 booleans, row by row, with 1 or 2 blanks in
 * every row and every column, and at least one row and one column with 2.
 * Built from one permutation (a blank in every row and column) plus a few cells from a
 * second permutation, which can add at most one more blank to any row or column.
 */
export function blankPattern(rand) {
  const first = shuffle([...Array(SIZE).keys()], rand);
  let second;
  do second = shuffle([...Array(SIZE).keys()], rand); while (second.every((c, r) => c === first[r]));
  const extras = shuffle([...Array(SIZE).keys()].filter((r) => second[r] !== first[r]), rand);
  const nExtra = 1 + Math.floor(rand() * MAX_EXTRA_BLANKS);
  const blank = Array(SIZE * SIZE).fill(false);
  for (let r = 0; r < SIZE; r++) blank[r * SIZE + first[r]] = true;
  for (const r of extras.slice(0, nExtra)) blank[r * SIZE + second[r]] = true;
  return blank;
}

/** Make `count` cards. Each card is 25 cells, row by row; null marks a blank square. */
export function makeCards(spec, count, seed = Date.now()) {
  const { topic, jargon } = validate(spec);
  const rand = mulberry32(seed);

  const cards = [];
  const seen = new Set();
  let attempts = 0;
  while (cards.length < count) {
    if (++attempts > count * 200) {
      throw new Error(`couldn't make ${count} different cards from this list; add more words`);
    }
    const blank = blankPattern(rand);
    const nWords = blank.filter((b) => !b).length;
    // Aim for ~2/3 topic, ~1/3 jargon, limited by what each pool can supply.
    let nJargon = Math.min(jargon.length, Math.round(nWords / 3));
    let nTopic = nWords - nJargon;
    if (nTopic > topic.length) { nTopic = topic.length; nJargon = nWords - nTopic; }
    const picks = shuffle([
      ...shuffle(topic, rand).slice(0, nTopic),
      ...shuffle(jargon, rand).slice(0, nJargon),
    ], rand);
    const key = [...picks].map((w) => w.toLowerCase()).sort().join("\u0000");
    if (seen.has(key)) continue;
    seen.add(key);
    let k = 0;
    cards.push(blank.map((b) => (b ? null : picks[k++])));
  }
  return cards;
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

const STAMPS = ["OUT OF SCOPE", "PARKED", "TBC", "OOO", "N/A", "DESCOPED", "REDACTED", "ON MUTE", "OFFLINE", "NO BANDWIDTH", "BLOCKED", "WIP"];
const LETTER_COLOURS = ["#ff4fa3", "#ffd23f", "#3dffa8", "#3ad8ff", "#b47cff"];

function hash(str) {
  let h = 2166136261;
  for (const ch of str) h = Math.imul(h ^ ch.codePointAt(0), 16777619) >>> 0;
  return h;
}

/** A decorative barcode as inline SVG, seeded so each card gets its own. */
function barcode(seedText) {
  const rand = mulberry32(hash(seedText));
  let x = 0, bars = "";
  while (x < 150) {
    const w = 1 + Math.floor(rand() * 3);
    if (rand() > 0.35) bars += `<rect x="${x}" y="0" width="${w}" height="34"/>`;
    x += w + 1;
  }
  return `<svg class="barcode" viewBox="0 0 150 34" preserveAspectRatio="none" aria-hidden="true">${bars}</svg>`;
}

const stampFor = (i, j) => STAMPS[(i * 7 + j * 3) % STAMPS.length];

/** Hard-wrap text into lines of at most `width` characters, breaking long words. */
function wrapChars(text, width) {
  const lines = [];
  let cur = "";
  for (let word of String(text).split(/\s+/).filter(Boolean)) {
    while (word.length > width) {
      if (cur) { lines.push(cur); cur = ""; }
      lines.push(word.slice(0, width - 1) + "-");
      word = word.slice(width - 1);
    }
    const next = cur ? `${cur} ${word}` : word;
    if (next.length <= width) cur = next; else { lines.push(cur); cur = word; }
  }
  if (cur) lines.push(cur);
  return lines;
}

/**
 * One card as text for Slack (or any chat app): a bold title line, then a box-drawn grid in
 * a code block so the columns line up in a monospaced font.
 */
export function toSlackText(spec, cells, i, total) {
  const title = spec.title || "Buzzword Bingo";
  const W = 14;
  const centre = (s) => {
    const left = Math.floor((W - s.length) / 2);
    return " ".repeat(left) + s + " ".repeat(W - s.length - left);
  };
  const rule = (l, m, r) => l + Array(5).fill("─".repeat(W + 2)).join(m) + r;
  const out = [rule("┌", "┬", "┐"), "│" + "BINGO".split("").map((l) => ` ${centre(l)} `).join("│") + "│", rule("├", "┼", "┤")];
  for (let r = 0; r < 5; r++) {
    const row = cells.slice(r * 5, r * 5 + 5).map((c, k) =>
      c === null ? ["", `[${stampFor(i, r * 5 + k)}]`.slice(0, W), ""] : wrapChars(String(c).replace(/‑/g, "-"), W));
    const h = Math.max(3, ...row.map((x) => x.length));
    for (let ln = 0; ln < h; ln++) {
      out.push("│" + row.map((x) => {
        const pad = Math.floor((h - x.length) / 2);
        return ` ${centre(x[ln - pad] ?? "")} `;
      }).join("│") + "│");
    }
    out.push(r < 4 ? rule("├", "┼", "┤") : rule("└", "┴", "┘"));
  }
  return `*${title}* · Card ${i + 1} of ${total}\n\`\`\`\n${out.join("\n")}\n\`\`\`\n` +
    `_Mark a square when it's said out loud. Complete a row or column to win. Shout "synergy!" (on mute)._`;
}

/** One card as a rich HTML table, which Microsoft Teams (and Outlook) keep when pasted. */
export function toTeamsHtml(spec, cells, i, total) {
  const title = spec.title || "Buzzword Bingo";
  const td = "border:1px solid #9a98b0;width:112px;height:64px;padding:6px;text-align:center;vertical-align:middle;font-family:Segoe UI,Arial,sans-serif;";
  const head = "BINGO".split("").map((l) =>
    `<th style="${td}height:36px;background:#15132b;color:#ffffff;font-size:20px;font-weight:800;">${l}</th>`).join("");
  const rows = [0, 1, 2, 3, 4].map((r) => "<tr>" + cells.slice(r * 5, r * 5 + 5).map((c, k) => c === null
    ? `<td style="${td}background:#ececef;color:#c2186b;font-family:Consolas,monospace;font-size:10px;font-weight:700;letter-spacing:1px;">${stampFor(i, r * 5 + k)}</td>`
    : `<td style="${td}font-size:13px;font-weight:600;color:#15132b;">${esc(c)}</td>`).join("") + "</tr>").join("");
  return `<p><b>${esc(title)}</b> · Card ${i + 1} of ${total}</p>` +
    `<table style="border-collapse:collapse;"><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table>` +
    `<p><i>Mark a square when it's said out loud. Complete a row or column to win. Shout "synergy!" (on mute).</i></p>`;
}

export function toHtml(spec, cards, { theme = "dark" } = {}) {
  const title = spec.title || "Buzzword Bingo";
  const pad = (n) => String(n).padStart(3, "0");
  const callList = dedupe([...cards.flat().filter(Boolean)]).sort((a, b) => a.localeCompare(b));
  const card = (cells, i) => {
    const serial = `${pad(i + 1)} / ${pad(cards.length)}`;
    const squares = cells.map((c, j) => {
      if (c === null) {
        const stamp = stampFor(i, j);
        const tilt = ((hash(`${i}-${j}`) % 17) - 8);
        return `<div class="sq blank" data-blank="1"><span class="stamp" style="--tilt:${tilt}deg">${stamp}</span></div>`;
      }
      const text = esc(c).replace(/-/g, "‑");
      const size = c.length > 24 ? " xl" : c.length > 15 ? " l" : "";
      return `<button type="button" class="sq${size}" aria-pressed="false"><span>${text}</span></button>`;
    }).join("");
    return `
<article class="card" data-card="${i + 1}">
  <div class="perf" aria-hidden="true"></div>
  <header class="top">
    <div class="titles">
      <p class="eyebrow">Official Buzzword Compliance Instrument</p>
      <h1>${esc(title)}</h1>
    </div>
    <div class="serial">
      <span class="label">Card №</span>
      <span class="num">${serial}</span>
      ${barcode(`${title}#${i}`)}
    </div>
  </header>
  <div class="letters" aria-hidden="true">${["B", "I", "N", "G", "O"].map((l, k) => `<span style="--c:${LETTER_COLOURS[k]}">${l}</span>`).join("")}</div>
  <div class="grid">${squares}</div>
  <footer class="bottom">
    <div class="player">Player <span class="line"></span></div>
    <p class="rules"><b>How to play:</b> mark a square when it's said out loud. Complete any row or column to win. Shout "synergy!" (on mute, if you value your career).</p>
    <p class="small">Valid for one (1) meeting. Non‑transferable. Synergy not guaranteed. Terms subject to change at the supplier's discretion.</p>
  </footer>
  <div class="win" aria-live="polite"><span>BINGO!</span><small>Unmute. Say it with your chest.</small></div>
</article>
<div class="share">
  <span>Card ${i + 1}: send it to a player</span>
  <button type="button" class="copy" data-kind="teams">Copy for Teams</button>
  <button type="button" class="copy" data-kind="slack">Copy for Slack</button>
  <template class="teams-html">${toTeamsHtml({ title }, cells, i, cards.length)}</template>
  <textarea class="slack-text" hidden>${esc(toSlackText({ title }, cells, i, cards.length))}</textarea>
</div>`;
  };

  return `<!doctype html>
<html lang="en" data-theme="${theme === "light" ? "light" : "dark"}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,800&family=JetBrains+Mono:wght@500;700&display=swap" rel="stylesheet">
<style>
  :root {
    --night: #12102a; --night-2: #1d1a42; --paper: #fffdf7; --ink: #15132b; --muted: #6b6886;
    --pink: #ff4fa3; --yellow: #ffd23f; --green: #3dffa8; --cyan: #3ad8ff; --violet: #b47cff;
    --display: "Bricolage Grotesque", "Arial Black", system-ui, sans-serif;
    --mono: "JetBrains Mono", ui-monospace, "SFMono-Regular", Menlo, monospace;
  }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  html { background: #0a0918; }
  body {
    margin: 0; padding: 32px 16px 64px; color: var(--ink); font: 15px/1.3 var(--display);
    background:
      radial-gradient(900px 500px at 10% -10%, rgba(255, 79, 163, .25), transparent 60%),
      radial-gradient(800px 500px at 110% 10%, rgba(58, 216, 255, .22), transparent 60%),
      radial-gradient(700px 600px at 50% 120%, rgba(180, 124, 255, .25), transparent 60%),
      #0a0918;
    min-height: 100vh;
  }
  .toolbar { max-width: 760px; margin: 0 auto 20px; display: flex; flex-wrap: wrap; gap: 10px 16px; align-items: center; justify-content: space-between; color: #c9c6ee; font: 500 12.5px/1.4 var(--mono); }
  .toolbar p { margin: 0; flex: 1 1 320px; }
  .toolbar b { color: var(--yellow); }
  .toolbar div { display: flex; gap: 8px; }
  .toolbar button, .share button {
    border: 0; border-radius: 999px; padding: 8px 14px; cursor: pointer;
    font: 700 12px/1 var(--mono); letter-spacing: .04em; color: var(--night); background: var(--yellow);
  }
  .toolbar button:hover, .share button:hover { filter: brightness(1.08); }
  .toolbar button:focus-visible, .share button:focus-visible { outline: 3px solid var(--cyan); outline-offset: 2px; }
  #theme { background: #fff; }
  .share { max-width: 760px; margin: -34px auto 48px; display: flex; flex-wrap: wrap; gap: 8px; align-items: center; justify-content: flex-end; color: #a9a6d6; font: 500 12px/1.3 var(--mono); }
  .share span { margin-right: auto; }
  .share button[data-kind="teams"] { background: #9ea2ff; }
  .share button[data-kind="slack"] { background: var(--green); }
  .share button.done { background: #fff; }

  .card {
    position: relative; max-width: 760px; margin: 0 auto 48px; padding: 26px 26px 22px;
    background: linear-gradient(160deg, var(--night-2), var(--night) 55%);
    border-radius: 28px; color: #fff; overflow: hidden;
    box-shadow: 0 30px 80px rgba(0, 0, 0, .55), 0 0 0 1px rgba(255, 255, 255, .08) inset;
    break-inside: avoid; break-after: page; page-break-after: always;
  }
  .card::before {
    content: ""; position: absolute; inset: 0; pointer-events: none; opacity: .5;
    background: radial-gradient(circle at 1px 1px, rgba(255, 255, 255, .09) 1px, transparent 0) 0 0 / 14px 14px;
  }
  .perf { position: absolute; left: 0; right: 0; top: 112px; height: 0; border-top: 2px dashed rgba(255, 255, 255, .14); }
  .perf::before, .perf::after { content: ""; position: absolute; top: -13px; width: 24px; height: 24px; border-radius: 50%; background: #0a0918; }
  .perf::before { left: -12px; } .perf::after { right: -12px; }

  .top { position: relative; display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; height: 86px; }
  .eyebrow { margin: 0 0 6px; font: 700 11px/1 var(--mono); letter-spacing: .18em; text-transform: uppercase; color: var(--green); }
  h1 { margin: 0; font-weight: 800; font-size: clamp(22px, 4.2vw, 34px); line-height: 1.02; letter-spacing: -.02em; max-width: 14em; }
  .serial { flex: none; display: grid; justify-items: end; gap: 3px; font-family: var(--mono); }
  .serial .label { font-size: 10px; letter-spacing: .2em; text-transform: uppercase; color: #a9a6d6; }
  .serial .num { font-size: 17px; font-weight: 700; color: var(--yellow); }
  .barcode { width: 120px; height: 26px; fill: rgba(255, 255, 255, .85); }

  .letters { position: relative; display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 8px; margin: 28px 0 10px; }
  .letters span {
    display: grid; place-items: center; height: 58px; border-radius: 14px; background: var(--c);
    color: var(--night); font-weight: 800; font-size: 40px; line-height: 1;
    box-shadow: 0 6px 0 rgba(0, 0, 0, .35), 0 0 24px color-mix(in srgb, var(--c) 55%, transparent);
  }

  .grid { position: relative; display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 8px; }
  .sq {
    position: relative; aspect-ratio: 1; display: grid; place-items: center; padding: 8px;
    border: 0; border-radius: 14px; background: var(--paper); color: var(--ink); text-align: center;
    font: 600 clamp(11px, 1.9vw, 15px)/1.15 var(--display); letter-spacing: -.005em;
    box-shadow: 0 4px 0 #d8d3c4; cursor: pointer; transition: transform .12s ease, box-shadow .12s ease;
    overflow-wrap: break-word;
  }
  .sq.l { font-size: clamp(10px, 1.7vw, 13.5px); }
  .sq.xl { font-size: clamp(9.5px, 1.5vw, 12px); }
  button.sq:hover { transform: translateY(-2px); box-shadow: 0 6px 0 #d8d3c4; }
  button.sq:focus-visible { outline: 3px solid var(--cyan); outline-offset: 2px; }
  .sq span { position: relative; z-index: 1; }
  .sq.marked::after {
    content: ""; position: absolute; inset: 12%; border-radius: 50%;
    background: radial-gradient(circle at 35% 30%, color-mix(in srgb, var(--pink) 75%, white), var(--pink) 70%);
    opacity: .78; mix-blend-mode: multiply; animation: daub .22s ease-out;
  }
  @keyframes daub { from { transform: scale(.3); opacity: 0; } to { transform: scale(1); opacity: .78; } }

  .blank {
    background: repeating-linear-gradient(135deg, rgba(255, 255, 255, .06) 0 7px, transparent 7px 14px), rgba(255, 255, 255, .04);
    box-shadow: inset 0 0 0 2px rgba(255, 255, 255, .12); cursor: default;
  }
  .stamp {
    transform: rotate(var(--tilt)); padding: 4px 6px; border: 2px solid rgba(255, 79, 163, .75); border-radius: 6px;
    color: rgba(255, 79, 163, .9); font: 700 clamp(8px, 1.35vw, 11px)/1.1 var(--mono); letter-spacing: .08em;
  }

  .bottom { position: relative; margin-top: 18px; display: grid; gap: 8px; }
  .player { display: flex; align-items: flex-end; gap: 10px; font: 700 11px/1 var(--mono); letter-spacing: .18em; text-transform: uppercase; color: #a9a6d6; }
  .player .line { flex: 1; border-bottom: 1.5px solid rgba(255, 255, 255, .35); height: 14px; }
  .rules { margin: 4px 0 0; font-size: 13px; color: #e6e4ff; }
  .rules b { color: var(--yellow); }
  .small { margin: 0; font: 500 10px/1.4 var(--mono); color: #8d8ab8; }

  .win {
    position: absolute; inset: 0; z-index: 10; display: grid; place-content: center; justify-items: center; gap: 8px;
    background: rgba(10, 9, 24, .72); backdrop-filter: blur(3px); opacity: 0; pointer-events: none; transition: opacity .25s;
  }
  .win span {
    font: 800 clamp(64px, 16vw, 132px)/.9 var(--display); letter-spacing: -.04em;
    background: linear-gradient(90deg, var(--pink), var(--yellow), var(--green), var(--cyan), var(--violet));
    -webkit-background-clip: text; background-clip: text; color: transparent; transform: rotate(-6deg);
  }
  .win small { font: 700 13px/1 var(--mono); letter-spacing: .12em; text-transform: uppercase; color: #fff; }
  .card.won .win { opacity: 1; pointer-events: auto; cursor: pointer; }
  .card.won .win span { animation: pop .5s cubic-bezier(.2, 1.6, .4, 1); }
  @keyframes pop { from { transform: rotate(-6deg) scale(.2); } to { transform: rotate(-6deg) scale(1); } }

  .calls { max-width: 760px; margin: 0 auto; padding: 26px; border-radius: 28px; background: var(--paper); color: var(--ink); }
  .calls h2 { margin: 0 0 4px; font-size: 26px; letter-spacing: -.02em; }
  .calls p { margin: 0 0 16px; color: var(--muted); font: 500 12px/1.4 var(--mono); }
  .calls ol { columns: 3 180px; column-gap: 24px; margin: 0; padding-left: 22px; font-size: 13px; }
  .calls li { break-inside: avoid; padding: 2px 0; }
  .calls li::marker { font: 700 11px var(--mono); color: var(--pink); }

  /* Light theme: same layout, paper-white cards with ink outlines. */
  [data-theme="light"] { --night: #ffffff; --night-2: #ffffff; }
  [data-theme="light"], [data-theme="light"] body { background: #f3f1ea; }
  [data-theme="light"] body { background-image: none; }
  [data-theme="light"] .toolbar, [data-theme="light"] .share { color: #4c4a66; }
  [data-theme="light"] .toolbar b { color: #c2186b; }
  [data-theme="light"] #theme { background: var(--ink); color: #fff; }
  [data-theme="light"] .card { color: var(--ink); box-shadow: 0 0 0 2px var(--ink), 0 18px 40px rgba(21, 19, 43, .14); }
  [data-theme="light"] .card::before { background: radial-gradient(circle at 1px 1px, rgba(21, 19, 43, .08) 1px, transparent 0) 0 0 / 14px 14px; }
  [data-theme="light"] .perf { border-top-color: rgba(21, 19, 43, .3); }
  [data-theme="light"] .perf::before, [data-theme="light"] .perf::after { background: #f3f1ea; box-shadow: 0 0 0 2px var(--ink); }
  [data-theme="light"] .eyebrow { color: #0f8a5a; }
  [data-theme="light"] .serial .label, [data-theme="light"] .player { color: var(--muted); }
  [data-theme="light"] .serial .num { color: #c2186b; }
  [data-theme="light"] .barcode { fill: var(--ink); }
  [data-theme="light"] .letters span { color: var(--ink); box-shadow: 0 4px 0 var(--ink), inset 0 0 0 2px var(--ink); }
  [data-theme="light"] .sq { box-shadow: 0 4px 0 var(--ink), inset 0 0 0 2px var(--ink); }
  [data-theme="light"] button.sq:hover { box-shadow: 0 6px 0 var(--ink), inset 0 0 0 2px var(--ink); }
  [data-theme="light"] .blank { background: repeating-linear-gradient(135deg, rgba(21, 19, 43, .07) 0 7px, transparent 7px 14px), #f6f5f1; box-shadow: inset 0 0 0 2px rgba(21, 19, 43, .18); }
  [data-theme="light"] .stamp { color: #c2186b; border-color: #c2186b; }
  [data-theme="light"] .player .line { border-bottom-color: rgba(21, 19, 43, .4); }
  [data-theme="light"] .rules { color: var(--ink); }
  [data-theme="light"] .rules b { color: #c2186b; }
  [data-theme="light"] .small { color: var(--muted); }
  [data-theme="light"] .calls { box-shadow: 0 0 0 2px var(--ink); }

  @media (max-width: 560px) {
    .card { padding: 18px 14px 16px; border-radius: 20px; }
    .top { height: auto; flex-direction: column; } .serial { justify-items: start; } .perf { display: none; }
    .letters { gap: 5px; margin-top: 16px; } .letters span { height: 44px; font-size: 28px; border-radius: 10px; }
    .grid { gap: 5px; } .sq { padding: 3px; border-radius: 10px; font-size: 9.5px; letter-spacing: -.02em; hyphens: auto; }
    .sq.l { font-size: 9px; } .sq.xl { font-size: 8px; } .stamp { font-size: 6.5px; letter-spacing: .02em; padding: 2px 3px; }
  }
  @page { size: A4; margin: 10mm; }
  @media print {
    html, body { background: #fff !important; padding: 0; }
    .toolbar, .share, .win { display: none; }
    .card { margin: 0 auto; box-shadow: none; max-width: 190mm; }
    .perf::before, .perf::after { background: #fff; }
    .sq { font-size: 12.5px; box-shadow: 0 3px 0 #d8d3c4; } .sq.l { font-size: 11.5px; } .sq.xl { font-size: 10.5px; }
    .stamp { font-size: 9px; }
    .calls { break-before: page; padding: 0; }
  }
</style>
</head>
<body>
<nav class="toolbar">
  <p><b>Click a square</b> to mark it. Use <b>Copy for Teams / Slack</b> under a card to send it to a player.</p>
  <div>
    <button type="button" id="theme">Light mode</button>
    <button type="button" id="print">Print</button>
  </div>
</nav>
${cards.map(card).join("\n")}
<section class="calls">
  <h2>Caller's list</h2>
  <p>${callList.length} squares in play across ${cards.length} card${cards.length === 1 ? "" : "s"}. Tick them off as they're said.</p>
  <ol>${callList.map((w) => `<li>${esc(w)}</li>`).join("")}</ol>
</section>
<script>
  const root = document.documentElement, themeBtn = document.getElementById("theme");
  const setTheme = (t) => {
    root.dataset.theme = t;
    themeBtn.textContent = t === "light" ? "Dark mode" : "Light mode";
    try { localStorage.setItem("bingo-theme", t); } catch {}
  };
  try { const saved = localStorage.getItem("bingo-theme"); if (saved) setTheme(saved); } catch {}
  setTheme(root.dataset.theme);
  themeBtn.addEventListener("click", () => setTheme(root.dataset.theme === "light" ? "dark" : "light"));
  // Printing always uses the light theme, to save ink.
  let before = null;
  addEventListener("beforeprint", () => { before = root.dataset.theme; root.dataset.theme = "light"; });
  addEventListener("afterprint", () => { if (before) root.dataset.theme = before; });
  document.getElementById("print").addEventListener("click", () => print());

  // Copy a card for Teams (rich table) or Slack (monospaced grid in a code block).
  function copyWithSelection(content, rich) {
    const el = document.createElement(rich ? "div" : "textarea");
    if (rich) { el.innerHTML = content; el.contentEditable = "true"; } else el.value = content;
    Object.assign(el.style, { position: "fixed", left: "-9999px", top: "0" });
    document.body.append(el);
    let ok = false;
    if (rich) {
      const range = document.createRange(); range.selectNodeContents(el);
      const sel = getSelection(); sel.removeAllRanges(); sel.addRange(range);
      ok = document.execCommand("copy"); sel.removeAllRanges();
    } else { el.select(); ok = document.execCommand("copy"); }
    el.remove();
    return ok;
  }
  async function copy(kind, share) {
    const text = share.querySelector(".slack-text").value;
    if (kind === "slack") {
      try { await navigator.clipboard.writeText(text); return true; } catch { return copyWithSelection(text, false); }
    }
    const html = share.querySelector(".teams-html").innerHTML;
    try {
      await navigator.clipboard.write([new ClipboardItem({
        "text/html": new Blob([html], { type: "text/html" }),
        "text/plain": new Blob([text], { type: "text/plain" }),
      })]);
      return true;
    } catch { return copyWithSelection(html, true); }
  }
  document.querySelectorAll(".share .copy").forEach((btn) => {
    const label = btn.textContent;
    btn.addEventListener("click", async () => {
      const ok = await copy(btn.dataset.kind, btn.closest(".share"));
      btn.textContent = ok ? "Copied! Now paste" : "Couldn't copy";
      btn.classList.toggle("done", ok);
      setTimeout(() => { btn.textContent = label; btn.classList.remove("done"); }, 1800);
    });
  });

  document.querySelectorAll(".card").forEach((card) => {
    const sqs = [...card.querySelectorAll(".grid > .sq")];
    const done = (i) => sqs[i].dataset.blank || sqs[i].classList.contains("marked");
    const line = (idx) => idx.every(done);
    const check = () => {
      let win = false;
      for (let k = 0; k < 5; k++) {
        if (line([0, 1, 2, 3, 4].map((c) => k * 5 + c)) || line([0, 1, 2, 3, 4].map((r) => r * 5 + k))) win = true;
      }
      card.classList.toggle("won", win);
    };
    sqs.forEach((sq) => {
      if (sq.dataset.blank) return;
      sq.addEventListener("click", () => {
        const on = sq.classList.toggle("marked");
        sq.setAttribute("aria-pressed", String(on));
        check();
      });
    });
    card.querySelector(".win").addEventListener("click", () => card.classList.remove("won"));
  });
</script>
</body>
</html>
`;
}

export function toMarkdown(spec, cards) {
  const cell = (c) => (c === null ? "░░" : c).replace(/\|/g, "\\|");
  return cards.map((cells, i) => {
    const rows = [0, 1, 2, 3, 4].map((r) => `| ${cells.slice(r * 5, r * 5 + 5).map(cell).join(" | ")} |`);
    return `### ${spec.title || "Bingo"}: card ${i + 1} of ${cards.length}\n\n| B | I | N | G | O |\n|---|---|---|---|---|\n${rows.join("\n")}\n`;
  }).join("\n");
}

/** Greyscale, print-ready PDF: one card per page, then the caller's list. */
export function toPdf(spec, cards, { paper = "a4" } = {}) {
  const [W, H] = PAPER[paper] ?? PAPER.a4;
  const title = spec.title || "Buzzword Bingo";
  const pad = (x) => String(x).padStart(3, "0");
  const M = 34, P = 20, GAP = 6;
  const pages = [];

  for (let i = 0; i < cards.length; i++) {
    const pg = new Page(W, H);
    const left = M + P, right = W - M - P, CW = right - left;
    // Everything except the grid takes about this much height.
    const fixed = 2 * P + 78 + 16 + 40 + 10 + 84;
    const gridW = Math.min(CW, H - 2 * M - fixed);
    const S = (gridW - 4 * GAP) / 5;
    const gx = left + (CW - gridW) / 2;

    // Card frame.
    pg.lineWidth(1.6).gray(1, 0).roundRect(M, M, W - 2 * M, H - 2 * M, 18, "B");

    // Header.
    let top = M + P;
    pg.gray(0.35).text("OFFICIAL BUZZWORD COMPLIANCE INSTRUMENT", left, top + 8, { font: "mono", size: 7.5, spacing: 1.2 });
    const titleMax = CW - 140;
    let ts = 28;
    while (ts > 15 && textWidth(title, "bold", ts) > titleMax) ts -= 0.5;
    const titleLines = textWidth(title, "bold", ts) <= titleMax ? [title] : (wrap(title, "bold", ts, titleMax) ?? [title]).slice(0, 2);
    titleLines.forEach((l, k) => pg.gray(0).text(l, left, top + 34 + k * ts * 1.05, { font: "bold", size: titleLines.length > 1 ? ts * 0.8 : ts }));
    pg.gray(0.4).text("CARD NO.", right, top + 8, { font: "mono", size: 7, spacing: 1.5, align: "right" });
    pg.gray(0).text(`${pad(i + 1)} / ${pad(cards.length)}`, right, top + 26, { font: "mono", size: 15, align: "right" });
    const rand = mulberry32(hash(`${title}#${i}`));
    let bx = right - 110;
    while (bx < right) {
      const w = 0.8 + Math.floor(rand() * 3) * 0.8;
      if (rand() > 0.35) pg.gray(0).rect(bx, top + 34, Math.min(w, right - bx), 22);
      bx += w + 0.9;
    }

    // Perforation.
    top += 78;
    pg.save().gray(0.55).lineWidth(1).dash(4, 3).line(M, top, W - M, top).restore();
    for (const cx of [M, W - M]) {
      pg.save().gray(1, 0).lineWidth(1.6).roundRect(cx - 9, top - 9, 18, 18, 9, "B").restore();
    }
    pg.save().gray(1).rect(M - 12, top - 10, 11, 20).rect(W - M + 1.6, top - 10, 11, 20).restore();

    // B I N G O tiles.
    top += 16;
    "BINGO".split("").forEach((l, k) => {
      const x = gx + k * (S + GAP);
      pg.gray(0).roundRect(x, top, S, 40, 9, "f");
      pg.gray(1).text(l, x + S / 2, top + 30, { font: "bold", size: 28, align: "center" });
    });

    // Grid.
    top += 40 + 10;
    cards[i].forEach((c, j) => {
      const x = gx + (j % 5) * (S + GAP), y = top + Math.floor(j / 5) * (S + GAP);
      if (c === null) {
        pg.save().lineWidth(0.8).gray(0.94, 0.65).roundRect(x, y, S, S, 9, "B");
        pg.roundRectPath(x, y, S, S, 9).push("W n").gray(0.8).lineWidth(1.4);
        for (let d = -S; d < S; d += 7) pg.line(x + d, y + S, x + d + S, y);
        pg.restore();
        const stamp = STAMPS[(i * 7 + j * 3) % STAMPS.length];
        let ss = 9;
        while (ss > 5.5 && textWidth(stamp, "mono", ss) + 0.6 * (stamp.length - 1) > S - 22) ss -= 0.5;
        const sw = textWidth(stamp, "mono", ss) + 0.6 * (stamp.length - 1) + 10, sh = ss + 9;
        const tilt = (hash(`${i}-${j}`) % 17) - 8;
        pg.save().rotate(-tilt, x + S / 2, y + S / 2).lineWidth(1.3).gray(1, 0.25)
          .roundRect(x + (S - sw) / 2, y + (S - sh) / 2, sw, sh, 3, "B")
          .gray(0.25).text(stamp, x + S / 2, y + S / 2 + ss * 0.36, { font: "mono", size: ss, spacing: 0.6, align: "center" })
          .restore();
        return;
      }
      pg.gray(0.78).roundRect(x, y + 3, S, S, 9, "f");
      pg.lineWidth(1.2).gray(1, 0).roundRect(x, y, S, S, 9, "B");
      const text = String(c).replace(/‑/g, "-");
      const inner = S - 14;
      let size = 13.5, lines = null;
      for (; size >= 7; size -= 0.5) {
        lines = wrap(text, "bold", size, inner);
        if (lines && lines.length * size * 1.15 <= inner) break;
      }
      if (!lines) { // a single very long word: break it by characters
        size = 7; lines = [];
        let cur = "";
        for (const ch of text) {
          if (textWidth(cur + ch, "bold", size) > inner) { lines.push(cur); cur = ch.trim(); } else cur += ch;
        }
        if (cur) lines.push(cur);
      }
      const lh = size * 1.15, blockH = lines.length * lh;
      lines.forEach((l, k) => pg.gray(0).text(l, x + S / 2, y + (S - blockH) / 2 + k * lh + size * 0.86, { font: "bold", size, align: "center" }));
    });

    // Footer.
    top += gridW + 22;
    pg.gray(0.35).text("PLAYER", left, top, { font: "mono", size: 8, spacing: 1.5 });
    pg.save().gray(0.5).lineWidth(0.8).line(left + 52, top + 1, right, top + 1).restore();
    top += 18;
    const lead = "How to play: ";
    const rules = "mark a square when it's said out loud. Complete any row or column to win. Shout “synergy!” (on mute, if you value your career).";
    pg.gray(0).text(lead, left, top, { font: "bold", size: 9.5 });
    let x = left + textWidth(lead, "bold", 9.5), line = "";
    const flush = () => { pg.gray(0.1).text(line, x, top, { size: 9.5 }); top += 13; x = left; line = ""; };
    for (const w of rules.split(" ")) {
      const next = line ? `${line} ${w}` : w;
      if (textWidth(next, "regular", 9.5) > right - x) flush(), line = w; else line = next;
    }
    if (line) flush();
    top += 3;
    for (const l of wrap("Valid for one (1) meeting. Non-transferable. Synergy not guaranteed. Terms subject to change at the supplier's discretion.", "mono", 6.8, CW) ?? []) {
      pg.gray(0.45).text(l, left, top, { font: "mono", size: 6.8 });
      top += 9;
    }
    pages.push(pg);
  }

  // Caller's list, with tick boxes, flowing over as many pages as needed.
  const calls = dedupe([...cards.flat().filter(Boolean)]).sort((a, b) => a.localeCompare(b));
  const colW = (W - 2 * M) / 3, lh = 15, startTop = M + 64, maxRows = Math.floor((H - M - startTop) / lh);
  for (let k = 0; k < calls.length || k === 0; k += maxRows * 3) {
    const pg = new Page(W, H);
    pg.gray(0).text(k === 0 ? "Caller's list" : "Caller's list (continued)", M, M + 22, { font: "bold", size: 24 });
    pg.gray(0.4).text(`${calls.length} squares in play across ${cards.length} card${cards.length === 1 ? "" : "s"}. Tick them off as they're said.`, M, M + 40, { font: "mono", size: 8 });
    calls.slice(k, k + maxRows * 3).forEach((w, idx) => {
      const col = Math.floor(idx / maxRows), row = idx % maxRows;
      const cx = M + col * colW, cy = startTop + row * lh;
      pg.save().lineWidth(0.8).gray(1, 0.3).roundRect(cx, cy - 8.5, 9, 9, 1.5, "B").restore();
      let label = w, size = 9;
      while (size > 6.5 && textWidth(label, "regular", size) > colW - 20) size -= 0.5;
      pg.gray(0).text(label, cx + 14, cy, { size });
    });
    pages.push(pg);
  }
  return buildPdf(pages, { title });
}

function main(argv) {
  const args = [...argv];
  const opt = (name) => {
    const i = args.indexOf(name);
    if (i === -1) return undefined;
    const v = args[i + 1];
    args.splice(i, 2);
    return v;
  };
  const seed = opt("--seed");
  const md = opt("--md");
  const html = opt("--html");
  const slack = opt("--slack");
  const theme = (opt("--theme") ?? "dark").toLowerCase();
  const paper = (opt("--paper") ?? "a4").toLowerCase();
  const [wordsPath, countArg, outPath] = args;
  const count = Number(countArg);
  if (!wordsPath || !/\.(pdf|html?)$/i.test(outPath ?? "") || !Number.isInteger(count) || count < 1 || count > 500 || !PAPER[paper] || !["dark", "light"].includes(theme)) {
    console.error("usage: make-cards.mjs <words.json> <count 1-500> <out.pdf|out.html> [--html <out.html>] [--slack <out.txt>] [--md <out.md>] [--theme dark|light] [--paper a4|letter] [--seed <n>]");
    process.exit(2);
  }
  const spec = JSON.parse(readFileSync(wordsPath, "utf8"));
  const cards = makeCards(spec, count, seed === undefined ? Date.now() : Number(seed));
  const written = [outPath];
  writeFileSync(outPath, /\.pdf$/i.test(outPath) ? toPdf(spec, cards, { paper }) : toHtml(spec, cards, { theme }));
  if (html) { writeFileSync(html, toHtml(spec, cards, { theme })); written.push(html); }
  if (slack) {
    writeFileSync(slack, cards.map((c, i) => toSlackText(spec, c, i, cards.length)).join("\n\n\n") + "\n");
    written.push(slack);
  }
  if (md) { writeFileSync(md, toMarkdown(spec, cards)); written.push(md); }
  const used = new Set(cards.flat().filter(Boolean)).size;
  console.log(`Wrote ${count} card(s) to ${written.join(", ")} using ${used} different squares.`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  try { main(process.argv.slice(2)); } catch (e) { console.error(`error: ${e.message}`); process.exit(1); }
}
