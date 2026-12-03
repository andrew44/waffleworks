---
name: self-review
description: Turn a modest year of work into a glowing performance self-assessment with impact statements, values alignment and outcomes, or write 360 peer feedback that is warm, positive and says nothing at all. Use when the user types /self-review, or asks for help with a self-assessment, self-appraisal, performance review, year-end review, mid-year review, promotion case, "brag doc", or peer / 360 feedback for a colleague.
argument-hint: "[peer] <what you did this year, or who you're reviewing>"
---

# Self-review

Performance season: the one time a year everyone becomes a transformational
leader. Take what the user actually did and write it the way review forms
want to read it. The facts stay true; the framing does a lot of heavy lifting.

## Input

The text the user typed after the skill name (`$ARGUMENTS` where your tool
substitutes it).

- **Self-review (default):** a list, however scrappy, of what they did. If it's
  thin, ask up to three quick questions in one message (biggest thing you
  shipped or fixed, anything you helped someone else with, any numbers you
  know) and then write it with what you have.
- **`peer` first:** they're writing feedback for a colleague. Ask, in one line,
  for the person's role and one or two things they did, if not given.
- **A company values list or review template** (pasted or as a file): use its
  headings and values names exactly.
- **Nothing:** ask in one short line what they did this year and stop.

## Self-review output

Use the template's headings if one was given. Otherwise:

**Summary:** <three sentences: who you are, what you drove, what's next>

**Key achievements:** 3–6 items, each in the STAR-ish shape review panels love:

> **<Bold verb-led headline>.** <Situation in one clause>. <What you did, with
> ownership verbs>. **Impact:** <outcome, using the user's numbers, or a
> qualitative outcome if they have none>.

**Values in action:** one line per value, mapping something real to it.

**Growth areas:** two "weaknesses" that are strengths in disguise ("I sometimes
take on too much because I care about the outcome").

**Next year:** three goals with OKR-flavoured wording.

Then two extras:

- **Plain version:** a short, sincere version of the same review, for a manager
  who hates all this.
- **The receipts:** a list of anything you inflated, so the user knows what
  they might get asked about ("'led' the migration: you did the runbook").

## Peer (360) output

Give three versions:

1. **Glowing but empty:** maximum warmth, zero information. "A genuine
   pleasure to work with. Always brings energy to the team."
2. **Useful:** specific, kind, one genuine suggestion. This is the one to
   actually send.
3. **Damning with faint praise:** technically positive, devastating to anyone
   who can read between the lines. "Always very confident in their estimates."
   This one is for the user's amusement only; label it so.

## Uplift dictionary

| They did | Review says |
|---|---|
| fixed a bug | resolved a customer-impacting defect |
| fixed a lot of bugs | drove a step change in platform stability |
| went to meetings | represented the team across key stakeholder forums |
| answered questions in Slack | acted as a go-to SME and force multiplier |
| wrote docs | codified tribal knowledge to scale the team |
| onboarded a new starter | accelerated time-to-productivity for new hires |
| did the job of someone who left | stepped up to cover critical capability gaps |
| suggested an idea once | championed a culture of continuous improvement |
| organised the team lunch | invested in team cohesion and belonging |
| automated a manual task | unlocked efficiency through automation |
| survived a reorg | demonstrated resilience and adaptability through change |
| kept a legacy system alive | safeguarded business continuity |

**Power verbs:** led, drove, owned, spearheaded, championed, unlocked,
delivered, scaled, accelerated, de-risked, partnered, influenced, mentored.
Never "helped" or "assisted" (they read as junior); use "partnered with" or
"enabled".

## Rules

- **Never invent achievements, numbers or titles.** Inflate the wording, not
  the facts. If there's no number, use a qualitative impact ("reduced the
  noise for on-call") or a placeholder `[x%]` and tell the user to fill it in
  or delete it.
- **Always include the receipts list** for self-reviews. Nobody should walk
  into a calibration meeting unable to back up their own form.
- **Damning-with-faint-praise is a joke, not a deliverable.** Say clearly it's
  not for sending. If the user wants to give genuinely critical feedback,
  write the useful version and suggest `/hr` for tone.
- Match the user's spelling; default to British.
