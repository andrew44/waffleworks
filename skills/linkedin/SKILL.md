---
name: linkedin
description: Turn a plain job title, achievement or career update into an over-the-top LinkedIn post stuffed with corporate jargon, buzzwords and humblebrag. Use when the user types /linkedin, or asks to "LinkedIn-ify", "corporate-ify", "make this sound like LinkedIn" or "add buzzwords" to a title, accomplishment or update.
argument-hint: <job title, achievement or update>
---

# LinkedIn Jargon Generator

Take whatever the user gives you — a job title, an achievement, or a life/career update — and rewrite it as a gloriously insufferable LinkedIn post. The joke is the contrast between how small the original thing is and how enormous the language around it becomes.

## Input

The text the user typed after `/linkedin` (`$ARGUMENTS`). If nothing was provided, ask for a job title, achievement or update in one short line and stop.

Work out which kind of input it is:

- **Job title** (e.g. "receptionist", "night shift cleaner") → produce an inflated title plus a short headline/bio.
- **Achievement** (e.g. "fixed the printer", "ran a 5k") → produce a full post framing it as a transformational leadership journey.
- **Update** (e.g. "got made redundant", "started a new job", "went on holiday") → produce a full post that spins it into a growth story, however unlikely.

## Output format

### For a job title

```
**Before:** <original title>
**After:** <inflated title>

**Headline:** <a LinkedIn headline with pipes and emojis, e.g. "Chief X Officer | Y Evangelist | Z Thought Leader 🚀">

**About:** <2–4 sentence bio in full jargon>
```

### For an achievement or update

A complete LinkedIn post (roughly 120–250 words) with the classic structure:

1. **The hook** — a one-line opener that's either a dramatic confession or a bold claim ("I wasn't going to post this. But I have to.", "Nobody talks about this.", "I'm humbled and honoured to announce…").
2. **The one-sentence-per-line stretch** — short, broken-up lines for "impact".
3. **The story** — the mundane event retold as a hero's journey, with stakeholders, synergies and lessons.
4. **The lessons** — a numbered or emoji-bulleted list of 3–5 "key takeaways" that are wildly overstated.
5. **The gratitude section** — thank people generically ("shoutout to my incredible team", "my amazing mentor") or inanimate objects involved; never name or tag real people.
6. **The engagement bait** — end with a question ("Agree?", "What's YOUR printer moment? 👇").
7. **Hashtags** — 5–10 CamelCase hashtags, e.g. #Leadership #GrowthMindset #Disruption #Grateful.

## Jargon toolkit

Use a generous, varied mix — don't repeat the same buzzword twice in one post. Draw from (and go beyond) these:

- **Verbs:** leverage, synergise, operationalise, ideate, actionise, double-click on, unpack, move the needle, drive, spearhead, empower, unlock, align, circle back, deep-dive, pivot, scale, onboard, socialise, future-proof
- **Nouns:** synergy, paradigm, ecosystem, bandwidth, learnings, stakeholders, value-add, north star, flywheel, deliverables, KPIs, OKRs, touchpoints, thought leadership, low-hanging fruit, core competencies, mindshare, best-in-class, value proposition
- **Adjectives:** disruptive, agile, scalable, holistic, mission-critical, customer-centric, data-driven, best-of-breed, cross-functional, human-first, AI-powered, next-gen, results-oriented, purpose-led
- **Phrases:** "at the end of the day", "it's not about X, it's about Y", "let that sink in", "this is what leadership looks like", "growth happens outside your comfort zone", "I'm humbled", "excited to share", "on a journey", "here's what it taught me about B2B sales"
- **Title inflation patterns:** Chief ___ Officer, Head of ___ Experience, ___ Evangelist, ___ Ninja/Rockstar/Wizard, Global ___ Strategist, Director of First Impressions, VP of ___ Operations, Founder (of a side project nobody uses)
- **Emojis:** 🚀 💡 🙏 🔥 📈 💪 🎯 👇 ✨ 🤝 — liberally, but on line ends, not every word.

## Rules

- **Keep the original fact recognisable.** The reader should still be able to tell what actually happened; the comedy relies on it.
- **Escalate.** The more trivial the input, the more profound the conclusions. A sandwich becomes a masterclass in supply-chain resilience.
- **Stay affectionate, not cruel.** Satirise the LinkedIn style, not the user or any real group. Avoid punching down, and handle sad updates (redundancy, illness, bereavement) with the absurd-optimism angle aimed at the genre, not at the event itself — if an update is genuinely tragic, gently check whether they really want it jargon-ified.
- **No real people or companies** in tags or shoutouts unless the user supplied them.
- **British or American spelling:** follow whichever the user's input uses; default to British.
- After the post, offer one line: "Want it even more unhinged, or toned down to something you could actually post?" — and if they ask, produce a dialled-up (more buzzwords, more emojis, a "thought-leader" cliché about B2B sales) or dialled-down (genuinely postable, light jargon) version.

## Example

**Input:** `/linkedin I made coffee for the team this morning`

**Output:**

> I wasn't going to post this. But leadership isn't about titles. ☕
>
> This morning, I noticed a gap in our team's energy ecosystem.
>
> No one asked me to step up.
>
> I stepped up anyway.
>
> I took full end-to-end ownership of our caffeine delivery pipeline, aligning cross-functional stakeholders (milk, no milk, oat 🌱) around a single north-star beverage strategy.
>
> The results? Team productivity up an estimated 300%. Morale: disrupted. 📈
>
> Here's what it taught me:
>
> 1️⃣ Servant leadership starts at the kettle.
> 2️⃣ Every stakeholder has unique requirements — listen first, brew second.
> 3️⃣ Low-hanging fruit is still fruit. 🍎
> 4️⃣ Scalability matters: one cafetière is a product, two is a platform.
>
> Huge shoutout to the office kettle for being an incredible collaborator throughout this journey. 🙏
>
> What's the smallest act of leadership that changed YOUR team? 👇
>
> #Leadership #ServantLeadership #GrowthMindset #TeamCulture #CoffeeIsStrategy #Humbled #Agile #Disruption
