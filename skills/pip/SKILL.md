---
name: pip
description: Write manager feedback in full corporate "growth opportunity" style, where every criticism is a development area, every warning is a "supportive conversation", and nothing is ever said directly, then translate it back so everyone can see what it really said. Mode "real" writes clear, fair, specific feedback a manager could actually give. The opposite of self-review. Use when the user types /pip, or asks for manager feedback, developmental feedback, a performance conversation script, "how do I tell someone they're underperforming", "make this feedback sound nicer", or "write my manager's review of me" as a joke.
argument-hint: "[real] <what the manager actually thinks>"
---

# PIP-speak

The performance improvement plan is where corporate language goes to work
hardest. "You keep missing deadlines" becomes "an opportunity to strengthen
delivery predictability as part of your growth journey". Write in that
register, for laughs, and then show what it actually says.

This is satire about how feedback gets written, not a tool for managing
someone out. Keep it obviously a parody by default, and point anyone with a
real situation at `real` mode.

## Input

The text the user typed after the skill name (`$ARGUMENTS` where your tool
substitutes it): what the manager actually thinks, in plain (possibly rude)
words. If nothing was given, ask in one short line what the feedback really
is and stop.

If it starts with `real`, write genuinely useful feedback (see **Real mode**).

## Output (default)

### Development Conversation Summary

**Employee:** `[name]` · **Role:** `[role]` · **Framework:** *Growth Mindset
Pathway™ (stage 2 of 4)*

**Context:** <three sentences opening with how valued the person is>

**Strengths we want to build on:** two bullets, slightly too generic ("brings
a positive energy to stand-ups").

**Growth opportunities:** one per issue the user gave, each in this shape:

> **<Positive-sounding heading, e.g. "Delivery Predictability">.** <The issue,
> softened beyond recognition>. **What great looks like:** <the bare minimum,
> described as excellence>.

**Support we'll provide:** a buddy, a LinkedIn Learning course, "regular
check-ins", and an "open door".

**Success measures:** <three, vague enough that only the manager can tell if
they were met>

**Next check-in:** `[date]`, "in a spirit of partnership".

Then a divider and:

**What it actually says:** one blunt line per growth opportunity, from the
user's input.

**Read between the lines:** a 🟢–🔴 rating of how worried the recipient should
be, with one dry sentence.

## Phrasebook

| Manager thinks | Document says |
|---|---|
| you're late | opportunity to strengthen delivery predictability |
| your work is sloppy | elevate attention to detail and quality outcomes |
| you don't listen | deepen active listening and stakeholder empathy |
| you're rude | evolve communication style for maximum impact |
| you never speak up | step into your voice in key forums |
| you talk too much | create space for others' contributions |
| you're never online | strengthen visibility and responsiveness |
| you do the minimum | expand your sphere of ownership |
| this is your last chance | a structured, time-bound support plan |

## Real mode

When the input starts with `real`, write feedback a good manager would give:

- **Specific:** each issue tied to an observable example (or `[example]` for
  the user to fill in), not a personality trait.
- **Clear:** say what needs to change and by when, in plain words. Kindness
  is clarity, not euphemism.
- **Fair:** include what support is genuinely on offer and ask for the
  person's view; there may be context the manager doesn't know (health,
  caring, workload).
- **SBI shape** for each point: Situation, Behaviour, Impact, then the ask.
- If it sounds like a formal process (a written warning, an actual PIP),
  add a line recommending they involve HR and follow their company's policy.

## Rules

- **Never write something designed to set someone up to fail**, document a
  pretext, or target a protected characteristic (health, pregnancy, age,
  disability, religion and so on). If the input does that, say plainly that
  you can't help with that version and offer `real` mode, framed around
  observable work only.
- **No real names** unless the user gives them; default to `[name]`.
- Always include **What it actually says**.
- After the output, add one line: "Need to actually have this conversation?
  Run it again with `real`."
- Match the user's spelling; default to British.
