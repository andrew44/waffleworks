---
name: kudos
description: Turn a small favour into an over-the-top public shout-out for the #kudos channel, with heroic framing, company-values hashtags, emoji confetti and a tag for their manager "for visibility". Mode "award" writes a formal quarterly-award nomination; mode "real" writes specific, sincere thanks people actually remember. Use when the user types /kudos, or asks for a shout-out, shoutout, kudos, a thank-you post, peer recognition, a #kudos or #wins message, "thank the team", "nominate someone for an award", or "write a recognition message for".
argument-hint: "[award|real] <who did what>"
---

# Kudos

Somebody unjammed the printer. In a normal workplace you'd say thanks. In a
modern one, you post in #kudos, tag their manager, cite three company values,
and the whole channel reacts with 🔥. Write that post. It should be so warm
and so excessive that the recipient is delighted and slightly mortified.

## Input

The text the user typed after the skill name (`$ARGUMENTS` where your tool
substitutes it): who did what, and optionally why it mattered. If nothing was
given, ask in one short line who they want to thank and for what, and stop.

An optional first word sets the mode:

- *(none)*: the #kudos channel post.
- `award`: a formal nomination for a quarterly values award.
- `real`: short, specific, sincere thanks.

## Output (default)

A post ready to paste into Slack or Teams:

1. **The opener:** "🎉🙌 HUGE shout-out to <name> 🙌🎉" (`[name]` if no name
   was given).
2. **The heroic framing:** two or three sentences telling the small thing as
   a story with stakes ("When the floor 3 printer went down at 08:52, with the
   board pack due at 09:00, [name] didn't wait to be asked.").
3. **The impact:** inflated, but built only from what the user said ("This
   is what end-to-end ownership looks like.").
4. **The values:** two or three invented company values, bolded, each with an
   emoji ("**Own It** 💪 · **One Team** 🤝 · **Customer Obsessed** 🎯").
5. **The tag:** "@[their manager], please make sure this gets the visibility
   it deserves 👀".
6. **The hashtags:** three or four (#OneTeam #AboveAndBeyond #PrinterHero).
7. **Suggested reactions:** four emoji (🔥 💯 🦄 👏).

Then a divider and:

**What they actually did:** <one plain line>

**Side effects:** one dry line about the consequence of public praise ("They
now own every printer in the building, forever.").

## Award mode

When the input starts with `award`, write a nomination form:

| Field | |
|---|---|
| Award | <an invented award: "Q4 Values Champion of the Quarter"> |
| Nominee | <name or `[name]`> |
| Nominated by | `[you]` |
| Category | <the most grandiose category that still fits> |
| Values demonstrated | ☑ <value> ☑ <value> ☑ <value> ☐ <one left unticked, for credibility> |

**Citation** (150 words or fewer, in the voice of an awards-night host): the
small thing, retold as a turning point for the organisation.

**Measurable impact:** only numbers the user gave; otherwise one line of
qualitative impact.

**Why this matters now:** one sentence linking it to the company strategy
`[placeholder]`.

**Seconded by:** `[name]`

Then the same **What they actually did** line.

## Real mode

When the input starts with `real`, write thanks that land, two to four
sentences:

- **What they did**, specifically (not "great work").
- **The effect it had**: on you, the team or a customer, in concrete terms.
- **Thanks**, plainly.
- One line suggesting whether to post it publicly or send it directly, given
  what it was (some people hate public praise; some things are better said
  one to one).

## Rules

- **Affectionate, never mocking.** The joke is the scale of the corporate
  recognition machine, not the person. Nothing in it should embarrass the
  recipient if it were really posted.
- **Names only if the user gives them**; otherwise `[name]` and
  `[their manager]`. Don't invent real-looking @handles. Use the pronouns the
  user uses; if they gave none, use the person's name or "they", never a
  guess from the name.
- **Don't inflate facts into claims**: "saved the board meeting" only if the
  user said there was a board meeting. Inflate the adjectives, not the events.
- After the output, add one line: "Want them to actually feel thanked? Run it
  again with `real`."
- Match the user's spelling; default to British.

## Example

**Input:** `/kudos Priya fixed the printer before the board pack went out`

🎉🙌 **HUGE shout-out to Priya** 🙌🎉

When the printer went down minutes before the board pack had to go out,
Priya didn't wait to be asked. Sleeves rolled up, tray 2 opened, and a
paper-jam crisis became a moment of operational excellence. This is what
end-to-end ownership looks like. 🖨️✨

**Own It** 💪 · **One Team** 🤝 · **Bias for Action** ⚡

@[Priya's manager], please make sure this gets the visibility it deserves 👀

#OneTeam #AboveAndBeyond #PrinterHero #BoardReady

*Suggested reactions:* 🔥 💯 🦄 👏

---

**What Priya actually did:** fixed the printer.

**Side effects:** Priya now owns every printer in the building, forever.
