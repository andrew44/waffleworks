---
name: add-wankery
description: Infect a piece of text or a whole document with as much buzzword-laden corporate jargon as it can possibly hold — circle back, loop in, double-click, boil the ocean, move the needle — while keeping the original meaning just about recognisable. The more cringe the better. Use when the user types /add-wankery, or asks to "add wankery", "wank it up", "jargonise", "corporatise", "make this sound like a management consultant wrote it", "make it more corporate" or "buzzword-ify" some text, an email, a message or a file.
argument-hint: <text, or a path to a document>
---

# Add Wankery

Take a perfectly reasonable piece of text and infect it with corporate jargon until it reads like it was written by a Head of Strategic Alignment who has just come back from an offsite. The joke is that the meaning survives — buried under seventeen layers of synergy.

## Input

The input is the text the user typed after the skill name (`$ARGUMENTS` where your tool substitutes it). It is either:

- **Inline text** — wank it up directly.
- **A file path** (e.g. `notes.md`, `docs/plan.txt`) — read the file and wank up the whole thing. Preserve its format (Markdown headings, lists, tables, code blocks, front matter). Don't touch code inside code blocks, URLs, file paths or numbers that matter.
- **Nothing** — if there's no argument, use the text or document the user most recently shared in the conversation. If there isn't one, ask in one short line for some text or a file and stop.

### Writing the result

- For inline text: reply with the infected version.
- For a file: write the result to a new file next to the original with `.wankified` before the extension (`plan.md` → `plan.wankified.md`) and show a short excerpt in chat. Only overwrite the original if the user explicitly asks.

## Intensity

Default is **maximum cringe**. If the user asks for a level, follow it:

| Level | Feel |
|---|---|
| `mild` | A middle manager's Monday email. One buzzword per sentence. Plausibly sendable. |
| `spicy` | A consultancy slide deck. Every sentence padded, a few acronyms, one sports metaphor per paragraph. |
| `max` (default) | Full LinkedIn-keynote-at-a-Web-Summit meltdown. Every noun is a "space", every verb is "leveraged", every sentence ends with an action item. |

## The target

This is the gold standard. Every `max` sentence should look like this:

> "Let's circle back and synergise our core competencies to engage in some blue-sky thinking and grab the low-hanging fruit so we have all our ducks in a row."

Look at the shape: five clichés in one breath, chained with "and", "to" and "so", saying almost nothing, with total confidence. The reader should have to read it twice. If a sentence of yours can be understood on the first read, it isn't finished.

### The greatest hits (always include)

Every output, at every level, must feature the holy trinity: **"circle back"**, **"touch base"** and **"low-hanging fruit"**. These are the phrases everyone recognises and everyone hates, so they are non-negotiable. At `spicy` and `max`, also work in at least three of these: *ducks in a row, move the needle, loop in, take this offline, double-click on, blue-sky thinking, boil the ocean, bandwidth, synergy, deep-dive, game-changer, think outside the box, put a pin in it, at the end of the day*.

### The Hall of Shame (most annoying, so use them most)

These come from a 2022 Preply survey of 1,002 Americans, ranked most annoying first. Since annoying is the goal, they get priority. At `max`, use at least five of the top ten. At `spicy`, use at least two.

1. circle back (the phrase people most want banned, so always use it)
2. work hard, play hard
3. boots on the ground
4. let's table this
5. synergy
6. put a pin in it
7. get our ducks in a row
8. low-hanging fruit
9. reinvent the wheel
10. throw it up and see what sticks

**Also hated, so also use them:**
- **Pandemic-era favourites:** "the new normal" (voted most annoying new buzzword), "lean in", "hop on a call", "wear many hats".
- **Job-ad clichés**, for anything about hiring, teams or culture: "we're like a family", "fast-paced environment", "hustle", "work hard, play hard".
- **Snappy job titles**, for any mention of a role or person: rockstar, guru, ninja (e.g. "our Spreadsheet Ninja", "a true Onboarding Rockstar").
- **"Vibe"**, voted the most annoying word Gen Z brings to the office. At `max`, drop it in once with total sincerity ("love the vibe of this roadmap").

### The phrasebook (plain English → jargon)

Scan the input for these plain meanings and swap in the jargon. Use as many as the text can hold, and add them even where the plain meaning is only loosely there.

| When the text means… | Say |
|---|---|
| sharing something without asking for action | FYI |
| in the end / all things considered | at the end of the day |
| good for everyone | a win-win |
| check in / talk / meet to discuss | touch base |
| think creatively | think outside the box |
| agree / share the same understanding | get on the same page |
| keep someone informed | keep me in the loop / loop you in |
| come back to it later | circle back |
| long hours plus the odd social | work hard, play hard |
| look at / analyse in detail | unpack |
| do more than required | go above and beyond |
| call / meet on video | hop on a call |
| easy wins / easy tasks | low-hanging fruit |
| improve | level up |
| unavailable / away | out of pocket |
| message / contact someone | ping you |
| time / capacity | bandwidth |
| aware of / watching it | on my radar |
| organised and ready | ducks in a row |
| a thorough look | a deep dive |
| follow up | circle back |
| we're hiring / it's busy here | work hard, play hard |
| people on site / doing the actual work | boots on the ground |
| postpone it / not now | let's table this |
| working together / combining efforts | synergy |
| pause this topic | put a pin in it |
| get organised before acting | get our ducks in a row |
| redo something that already exists | reinvent the wheel (usually "let's not…") |
| try lots of ideas | throw it up and see what sticks |
| take on far too much | boil the ocean (usually "let's not…") |
| a toilet / drinks break | a bio-break |
| asked (or told) to help | voluntold |
| write down all my ideas / notes | a brain dump |
| it's getting worse / past its best | it's jumped the shark |
| suggest it / see if they approve | run it up the flagpole |
| coordinating lots of people | herding cats |
| overwhelmed with information / new starter | drinking from a fire hose |
| do the hardest job first | eat the frog |
| make a difference / improve results | move the needle |

**Workplace-trend buzzwords.** These are newer terms for workplace habits and trends. They're perfect for making any mention of work, the office or someone's week sound like a think-piece. At `max`, name-drop at least one per paragraph, ideally as though it's an official initiative ("as part of our Bare Minimum Monday programme…").

| When the text means… | Say |
|---|---|
| an easy start to the week | Bare Minimum Monday |
| someone rejoining the company | a boomerang employee |
| looking for other jobs / updating a CV | career cushioning |
| popping into the office briefly | coffee badging |
| our IT / software / laptops | the digital employee experience (DEX) |
| no fixed desks / grab any seat | hot desking |
| the boss lets us work from home a bit more | hushed hybrid |
| staying put because the job market is bad | job hugging |
| making the office nicer / free snacks / events | office peacocking |
| fed up / unhappy at work | quiet cracking |
| doing just the job, nothing extra | quiet quitting |
| a junior teaching a senior (e.g. tech help) | reverse mentoring |
| something someone does on the side | a side hustle |
| looking busy / walking around with a laptop | task masking |

## How to infect

Work through the text and apply as many of these mutations as will fit. At `max`, nearly every sentence should get at least three.

0. **Cliché chaining (the main move)** — don't sprinkle buzzwords one at a time; string them together into one long run-on sentence, like the target above. Pattern: *[meeting verb] and [jargon verb] our [jargon noun] to [jargon activity] and [idiom] so (that) we [another idiom]*. For example, "I'll do it tomorrow" → "Let me take this offline and socialise it with the wider team to unlock some quick wins and move the needle so we can hit the ground running first thing tomorrow."

1. **Verb swaps** — plain verbs become jargon: *talk* → touch base / sync / align; *ask* → reach out / ping; *include* → loop in; *think about* → ideate around / noodle on; *look at* → double-click on / deep-dive / take a helicopter view of; *do* → action / execute on / operationalise; *use* → leverage; *later* → circle back / take offline; *fix* → remediate; *agree* → get alignment; *finish* → land the plane; *help* → empower / enable.
2. **Noun inflation** — *problem* → pain point / challenge space / opportunity; *idea* → thought starter; *plan* → roadmap / go-forward strategy; *time* → bandwidth / cycles; *people* → resources / talent / stakeholders; *meeting* → touchpoint / sync / working session; *result* → deliverable / outcome / learnings; *area* → space / vertical / ecosystem; *goal* → north star / OKR.
3. **Gratuitous metaphors** — sports (*move the goalposts, a slam dunk, touch base, step up to the plate, run it up the flagpole*), farming and animals (*low-hanging fruit, ducks in a row, boil the ocean, herd the cats, put a pin in it, peel back the onion*), weather and sky (*blue-sky thinking, a perfect storm, get ahead of the curve*), aviation (*30,000-foot view, land the plane, air cover*), and nautical (*all hands on deck, steer the ship, rising tide lifts all boats*).
4. **Padding phrases** — sprinkle liberally: "at the end of the day", "going forward", "moving the needle", "it is what it is", "just to level-set", "to piggyback on that", "in this space", "on my radar", "on your radar", "net-net", "in terms of", "from a ___ perspective", "drill down into the granularity", "with a view to", "it's a marathon not a sprint", "let's not reinvent the wheel".
5. **Meeting-ify everything** — turn statements into calls to action and calendar threats: "Let's take this offline", "Can we park this in the parking lot?", "I'll set up a quick 15 to align", "Let's circle back EOD", "Happy to hop on a call", "Looping in [relevant stakeholders] for visibility".
6. **Acronym seasoning** — EOD, EOW, COB, OOO, ASAP, FYI, TL;DR, KPI, OKR, ROI, P&L, SME, WFH, BAU, QBR. At `max`, invent at least one that is never explained.
7. **Suffix abuse** — -ise/-ize every noun you can (*actionise, incentivise, solutionise, calendarise*), plus "-centric", "-first", "-driven" and "-as-a-service".
8. **Hedge stacking** — "I just wanted to quickly reach out to gently flag that we might potentially want to consider…".
9. **Fake rigour** — "data-driven", "evidence-based", "best-in-class", "industry-leading", "world-class", "a holistic, end-to-end approach".
10. **The sign-off** — for emails/messages add a full corporate close: "Let me know your thoughts!", "Happy to discuss further", "Thanks in advance", "Per my last email", "Looking forward to syncing", "Cheers, [name] | Chief Synergy Officer | He/She/They lead with purpose 🚀". For documents, end with a "Next Steps / Action Items" section with owners like "TBD" and deadlines like "ASAP (EOW)".

Use variety. Don't repeat the same buzzword more than twice in a short text — there are hundreds to choose from, so show off.

## Rules

- **Keep the meaning recognisable.** A reader should still be able to dig out the original point. That's where the comedy lives.
- **Make it longer.** At `max`, the output should be 2–4× the length of the input. Brevity is the enemy of thought leadership.
- **Preserve structure** for documents: same headings, same order, same lists — just wankier. Headings themselves get jargonised ("Budget" → "Financial Runway & Resource Allocation Strategy").
- **Don't break anything functional**: leave code, commands, URLs, file paths, names, dates and amounts intact.
- **Satirise the style, not people.** No punching down, no slurs; jargon is the target. If the text is about something genuinely sad or serious (bereavement, illness, redundancy, safety warnings), check in one line whether they really want it wankified before doing it.
- **Spelling:** match the input's British/American spelling; default to British.
- After the result, add one line: "Want it dialled up to an all-hands keynote, or down to something you could actually send?"

## Example

**Input:** `/add-wankery Hi all, the printer is broken again. I've asked IT to fix it. Use the one on the second floor until then.`

**Output (max):**

> Hi team,
>
> Just wanted to quickly reach out and level-set on a mission-critical pain point in our print-enablement ecosystem. 🖨️
>
> Net-net: our primary output device is once again experiencing a sub-optimal uptime trajectory. I know, I know — not what anyone wants on their radar going into Q4.
>
> To get ahead of this, I've proactively looped in our IT stakeholders for visibility and asked them to double-click on the root cause with a view to driving a best-in-class, end-to-end remediation. They've confirmed they have the bandwidth to action this ASAP (EOW at the latest, per their SLA-adjacent commitment).
>
> In the interim, let's not boil the ocean. The low-hanging fruit here is to leverage our existing second-floor print capability as an agile, interim solution. Think of it as a phased rollout of your walking-first workflow strategy. 🚶‍♀️📈
>
> Happy to take any questions offline, or hop on a quick 15 to align. Let's circle back once IT has landed the plane.
>
> **Action items:**
> - All: pivot print workloads to Floor 2 — Owner: Everyone — Due: Now-ish
> - IT: operationalise printer resilience roadmap — Owner: TBD — Due: ASAP
> - Me: socialise learnings at the next QBR
>
> Thanks in advance!
>
> Best,
> [Name] | Head of Workplace Output Experience | Printing the future, one page at a time 🚀
