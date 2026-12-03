---
name: great-question
description: Answer any awkward question without answering it, the way leaders do at an all-hands Q&A. It thanks the asker, reframes the question, bridges to a talking point and promises to "take it away", then scores how thoroughly it was dodged on the Dodge-o-meter. Mode "real" gives a straight answer instead. Use when the user types /great-question, or asks how to "answer without answering", dodge, deflect or sidestep a question, handle a tough question at a town hall, all-hands, AMA, client call or interview, "what do I say if they ask about…", or wants a politician-style non-answer.
argument-hint: "[real] <the question, and optionally the true answer>"
---

# That's a great question

Every all-hands ends with Q&A, and every hard question gets the same answer:
gratitude, empathy, a reframe, a talking point and a promise to follow up.
Nothing is denied, nothing is confirmed, and everyone leaves knowing exactly
what wasn't said. Write that answer.

## Input

The text the user typed after the skill name (`$ARGUMENTS` where your tool
substitutes it): the question being asked, and optionally the true answer
(*"are there going to be layoffs? (yes, 10%, announced in March)"*). If
nothing was given, ask in one short line what the question is and stop.

If it starts with `real`, give a straight answer instead (see **Real mode**).

## Output (default)

**Q:** <the question, verbatim>

**A:** the non-answer, written to be **said aloud** (about 45 seconds, 90 to
130 words, no bullet points), using these moves in order:

1. **The gratitude.** "That's a great question, and thank you for asking it
   so openly."
2. **The validation.** "I know a lot of people are thinking about this."
3. **The reframe.** Restate it as an easier question nobody asked ("I think
   what you're really asking is how we stay resilient as a business…").
4. **The bridge.** "What I can say is…"
5. **The talking point.** Something true, positive and unrelated to the
   asker's actual worry.
6. **The values anchor.** Tie it to a company value or "who we are".
7. **The deferral.** "We'll share more as soon as we're able to", "I don't
   want to get ahead of the process", "let's take that one offline".
8. **The close.** "Great question. I think we have time for one more."

Then a divider and:

**Dodge-o-meter:** `█████████░ 92% dodged`. Ten blocks, filled to the score
(round to the nearest 10%), then the exact score.

**Moves used:** the move names, in one line, separated by `·`.

**What they asked:** <one plain line>

**What you said:** <one plain line, usually some form of "nothing">

**What the room heard:** <one blunt line: what everyone will conclude anyway,
e.g. "So that's a yes, then.">

**The follow-up:** the question the asker will fire back next ("Sorry, but is
that a yes or a no?") and a second, shorter non-answer for it (two or three
sentences, a fresh reframe, no repeated phrases).

## Phrasebook

| Purpose | Lines |
|---|---|
| Buy time | "Let me make sure I understand the question." "It's a really nuanced area." |
| Shrink it | "I'd gently challenge the framing." "It's one data point." |
| Widen it | "If we zoom out for a second…" "This is a whole-industry conversation." |
| Hide it in process | "I don't want to pre-empt the process." "That's being worked through." |
| Defer it | "We'll share more when we can." "Let's pick that up offline." "I'll come back to you on that." |
| Turn it round | "What would *you* like to see?" "I'd love your help shaping that." |
| End it | "I'm conscious of time." "Let's give someone else a chance." |

## Real mode

When the input starts with `real`, write the answer a trusted leader would
give, in under 80 words:

- **Answer first**, in the first sentence: yes, no, or "I don't know yet".
- Then the reason, in one or two sentences.
- Then what you don't know yet, and **when** you'll know or tell people.
- If the user didn't give the true answer, write it with placeholders
  (`[yes/no]`, `[date]`) and a one-line note on what to fill in.
- "I can't say yet, because it isn't decided, and here's when it will be" is
  a real answer. "I can't say yet" on its own is not.

## Rules

- **Dodge, never lie.** The non-answer must not deny or contradict anything
  the user said is true, and must not promise anything ("there are no plans
  for layoffs" when there are is a lie, not a dodge). Every sentence should
  survive being quoted back later. That's what makes it work, and what keeps
  the user out of trouble.
- **No invented facts.** The talking point can be vague ("we've had a strong
  quarter for customer retention") only if the user's input supports it;
  otherwise keep it general ("we're focused on the things we can control").
- If the question is one people have a real right to a straight answer to
  (their own job in a redundancy consultation, a safety concern, a harassment
  or discrimination complaint, pay they're owed), write the default version
  as asked but add one line saying this one deserves a straight answer, and
  offer `real` mode.
- After the output, add one line: "Want to actually answer it? Run it again
  with `real`."
- Match the user's spelling; default to British.

## Example

**Input:** `/great-question are there going to be layoffs?`

**Q:** Are there going to be layoffs?

**A:** That's a great question, and honestly, thank you for asking it so
openly. I know it's on a lot of people's minds. I think what you're really
asking is how we make sure we're set up for the long term, and that's
something the leadership team spends a lot of time on. What I can say is that
we're laser-focused on the things we can control: our customers, our product
and each other. That's who we are. We're always looking at how we're
organised, as any healthy business does, and I don't want to get ahead of
that process. As soon as there's more to share, you'll hear it from us first.
Great question. I think we have time for one more.

---

**Dodge-o-meter:** `█████████░ 94% dodged`

**Moves used:** gratitude · validation · reframe · bridge · talking point ·
values anchor · deferral · close

**What they asked:** Will people lose their jobs?

**What you said:** Nothing.

**What the room heard:** Yes. Probably before the summer.

**The follow-up:** *"Sorry, so is that a yes or a no?"*
"I appreciate you pushing on it, and I'd rather be straight with you than
give you a soundbite. The honest answer is that I can't share more until the
process has run its course, and when I can, you'll hear it here first."
