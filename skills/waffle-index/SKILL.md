---
name: waffle-index
description: Measure how corporate a piece of writing is. Scores an email, doc, README or all-hands message on the Waffle Index (buzzwords per 100 words, with hedges and passive voice at half weight), with its fog index, a plain-English swap for every buzzword and the sentence to fix first, then rewrites that sentence. Can compare a before and after, or set up a CI check that fails the build when docs get too waffly. Use when the user types /waffle-index, or asks "how corporate is this", "how much jargon is in this", "score this email", "is this too waffly", "check this for buzzwords", "lint our docs for jargon", "jargon score", "readability score", or "did add-waffle make it worse".
argument-hint: "[compare|ci] <text, or one or more file paths>"
---

# Waffle Index

`/add-waffle` makes writing worse and `/decode` makes it better. This one
measures it, with a real script that gives the same answer every time.

## Input

The text the user typed after the skill name (`$ARGUMENTS` where your tool
substitutes it): text to score, or one or more file paths. If nothing was
given, score the most recent workplace text the user shared in the
conversation; if there isn't any, ask in one short line for the text and stop.

An optional first word sets the mode:

- *(none)*: score it.
- `compare`: score two texts (a before and an after, e.g. a draft and its
  `/decode` or `/add-waffle` version) and show the change.
- `ci`: set up a check that fails a build when docs go over a score (see
  **CI mode**).

## Step 1: run the scorer

The scorer is `scripts/waffle-index.mjs`, relative to the folder this file is
in (in Claude Code, `${CLAUDE_PLUGIN_ROOT}/skills/waffle-index/scripts/waffle-index.mjs`).
It needs Node 20 or later and has no dependencies.

For files the user named, pass their paths. For pasted text, write it to a
file in a temporary or scratch directory (not the user's project) and pass
that path:

```bash
node <skill folder>/scripts/waffle-index.mjs <file> [<file2>] --json
```

It ignores code blocks, inline code, front matter, HTML tags and URLs, and
prints JSON with:

- `index`: the Waffle Index, and `band`: `{ name, title, verdict }`.
- `buzzwords.hits`: `{ label, count, plain }` for each buzzword, with its
  plain-English swap; `hedges.hits`; `passives.examples`.
- `words`, `sentences`, `averageSentence`, `fog` and `readability`.
- `fixFirst`: the sentence with the most waffle per word, or `null`.

With two files it prints an array. **Use the numbers exactly as given.** If
Node isn't available, estimate by hand: count buzzwords, hedges and passive
constructions per 100 words, using the bands below, and mark every number as
an estimate.

| Waffle Index | Band | Written like a |
|---|---|---|
| 0 to 1 | Plain English | Junior Associate |
| 1 to 3 | Light drizzle | Senior Manager |
| 3 to 6 | Business casual | Director of Alignment |
| 6 to 10 | Steering committee | VP, Synergy |
| 10 to 20 | All-hands email | Chief Synergy Officer |
| 20+ | Pure waffle | Thought Leader (LinkedIn verified) |

## Step 2: the scorecard

**Waffle Index: <index>** `<meter>` **<band.name>**, written like a
<band.title>. <band.verdict>

The meter is ten blocks, one filled per two points, full at 20:
`███████░░░`.

| | |
|---|---|
| Words | <words> in <sentences> sentences (average <averageSentence>) |
| Fog index | <fog> (<readability>): roughly the years of education needed to read it in one go |
| Buzzwords | <buzzwords.total> (<buzzwords.distinct> different) |
| Hedges | <hedges.total>: <the labels> |
| Passive voice | <passives.total> (approx.): <examples, in quotes> |

**Swap list:** a table of Buzzword · Times · Say instead, from
`buzzwords.hits`, most-used first (at most ten rows; say how many more there
are).

**Fix first:** the `fixFirst` sentence, quoted, then your plain-English
rewrite of it, keeping its meaning. If `fixFirst` is `null`, say "Nothing to
fix. Either this is plain English or it's a spreadsheet."

Then one dry line fitting the band ("At 14.2 this is an all-hands email.
Nobody will disagree with it, because nobody will be sure what it said.").

## Compare mode

Score both texts in one run. Show a two-column scorecard (Before · After) with
the index, band, words, fog and buzzwords, then one line on the change:
"Down 11.4 points: from All-hands email to Light drizzle, and 40% shorter." If
the after is worse, congratulate them on their promotion.

## CI mode

For keeping waffle out of a repository's docs:

1. Ask which files to check (default `README.md` and `docs/**/*.md`) and the
   highest score to allow (suggest 5, "Business casual", for docs; 3 for a
   README).
2. With the user's go-ahead, copy `scripts/waffle-index.mjs` into their repo
   (suggest `tools/waffle-index.mjs`). It's a single file with no
   dependencies.
3. Give them the command, and a CI step to paste. For GitHub Actions:

   ```yaml
   - name: Waffle check
     run: node tools/waffle-index.mjs README.md docs/*.md --max 5
   ```

   With `--max`, the script prints PASS or FAIL for each file and exits 1 if
   any file scores over the limit.
4. Run it once on their files now and show the results, so they know whether
   the first build will pass.

Don't commit, push or edit their CI config unless they ask you to.

## Rules

- **The script's numbers are the score.** Don't adjust them, and don't round
  them differently. Your judgement goes in the rewrite and the dry line.
- **It's a heuristic.** Passive-voice detection is approximate and the fog
  index is an estimate; say so if the user leans on them. Technical terms
  are mostly ignored, but a doc about synergy will score high.
- **Score the writing, not the writer.** No comments on the author.
- After the scorecard, add one line: "Want it lower? Try `/decode`. Higher?
  `/add-waffle`. A bill for it? `/invoice`."
- Match the user's spelling; default to British.

## Example

**Input:** `/waffle-index Going forward, we will leverage our best-in-class synergies to unlock value across the customer journey. A decision has been made to streamline the Platform function, and we're broadly on track at this stage.`

**Waffle Index: 25.8** `██████████` **Pure waffle**, written like a Thought
Leader (LinkedIn verified). This is no longer writing. It's weather.

| | |
|---|---|
| Words | 33 in 2 sentences (average 16.5) |
| Fog index | 12.7 (annual report) |
| Buzzwords | 7 (7 different) |
| Hedges | 2: at this stage, broadly |
| Passive voice | 1 (approx.): "has been made" |

| Buzzword | Times | Say instead |
|---|---:|---|
| best-in-class | 1 | very good |
| going forward | 1 | from now on |
| journey | 1 | process |
| leverage | 1 | use |
| streamline | 1 | simplify |
| synergy | 1 | working together |
| unlock value | 1 | gain |

**Fix first:** "Going forward, we will leverage our best-in-class synergies
to unlock value across the customer journey."
→ "From now on, we'll work together better so customers get more from us."

Seven buzzwords in 33 words. The Platform team will read only the second
sentence, and they'll read it correctly.
