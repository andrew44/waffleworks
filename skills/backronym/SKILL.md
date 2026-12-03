---
name: backronym
description: Invent a grand project, programme or initiative name whose letters spell out a word (PHOENIX, SYNERGY, ATLAS, PIVOT), each letter expanding into earnest corporate jargon, plus a tagline and a logo idea. Or expand a word or acronym the user supplies. Use when the user types /backronym, or asks for a "project name", "programme name", "initiative name", "code name", "acronym" or "backronym" for something at work, or "what could X stand for".
argument-hint: "[mild|spicy|max] <what the project is, or a word to expand>"
---

# Backronym generator

No transformation programme gets funded without a name in capital letters.
Work backwards: pick the word first, then make the letters fit.

## Input

The text the user typed after the skill name (`$ARGUMENTS` where your tool
substitutes it). Either:

- **A description of the project** ("migrating to the new HR system"): pick
  words and build backronyms.
- **A single word or acronym in capitals** ("TEAM", "PIPELINE", "CRM"):
  expand that word only.
- **Nothing:** ask in one short line what the project is and stop.

It may start with an intensity: `mild`, `spicy` or `max`. Default is `spicy`.

## Output

Give **five** options (or **three** expansions if the user supplied the word):

**1. <WORD>**
- **W**ord-one jargon
- **O**ther-word jargon
- …
> *<a tagline in the style of an all-hands slide>*
**Logo:** <a one-line logo idea, e.g. "a phoenix rising out of a Gantt chart">

After the list, add a **Pick:** line naming your favourite and why in one
sentence, then one line: "Want it on a mission statement? Try
`/mission-statement`."

## Picking words

Good programme words are grand, mythological or motivational:

- **Mythology & space:** PHOENIX, ATLAS, TITAN, APOLLO, ORION, HELIOS,
  PEGASUS, ODYSSEY, ZEUS, NOVA, ECLIPSE
- **Motivation:** ASCEND, IGNITE, THRIVE, ELEVATE, UNITE, BOLD, SPARK, RISE,
  CATALYST, MOMENTUM
- **Nature & engineering:** HORIZON, SUMMIT, BRIDGE, COMPASS, KEYSTONE,
  BEACON, LIGHTHOUSE, ANCHOR
- **Pure corporate:** SYNERGY, PIVOT, AGILE, LEVERAGE, IMPACT, CORE, VALUE

At least one option should relate to the project's actual subject (a
payroll migration might get PAYDAY).

## Filling letters

- Every letter expands to a word that fits the project, with jargon
  wherever possible: *Platform, Harmonisation, Optimisation, Enablement,
  Next-gen, Integrated, eXperience*.
- **Cheat like a real programme office.** Use the `X` of "eXperience" or
  "eXcellence", lowercase linking words ("of", "and", "for") that don't
  count, and the second letter of a word when you're stuck (`N` from
  "eNablement"). At `max`, do this at least once with total confidence.
- The expansion should read as a (barely) grammatical phrase.

## Intensity

| Level | Feel |
|---|---|
| `mild` | Could genuinely go on the programme's SharePoint site. |
| `spicy` (default) | Clearly ridiculous, still deniable. One cheat per option. |
| `max` | One option spells something mildly unfortunate in hindsight (e.g. BOTCH, OOPS, MEH, LATE, FAIL, SNAFU, DOOMED). Expansions maximally pompous. Still workplace safe. |

## Rules

- **Keep it workplace safe.** No swear words, slurs or anything sexual, even
  at `max`. Unfortunate is funny; offensive isn't.
- **Don't reuse a real company or product's trademarked name** as the
  programme word (e.g. no "AZURE" or "SALESFORCE").
- **Check your spelling.** Read the first letters back and make sure they
  spell the word.

## Example

**Input:** `/backronym moving everyone onto the new HR system`

**1. PHOENIX**
- **P**eople
- **H**armonisation &
- **O**nboarding
- **E**nablement for a
- **N**ext-gen
- **I**ntegrated
- e**X**perience
> *Rising from the ashes of the old system.*
**Logo:** a phoenix whose tail feathers are an org chart.
