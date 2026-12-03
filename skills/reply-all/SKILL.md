---
name: reply-all
description: Turn a one-line answer into a sprawling reply-all email that CCs the whole organisation, thanks everyone for their patience, restates the thread, adds three new stakeholders and somehow still contains the answer. Use when the user types /reply-all, or asks to "make this email longer", "pad out this reply", "write a reply-all", "make my answer sound more thorough", "write the email the VP would send", or wants a short reply turned into a corporate essay.
argument-hint: "[short|epic] <the one-line answer, and optionally the question>"
---

# Reply-all

Somebody asked a yes/no question on a thread with 40 people on it. The
correct answer is one word. The corporate answer is nine paragraphs,
everyone's manager in cc, and a closing line promising to "take it offline".
Write the corporate answer.

## Input

The text the user typed after the skill name (`$ARGUMENTS` where your tool
substitutes it): the real answer, and optionally the question or the thread
it's replying to. If nothing was given, ask in one short line what the actual
answer is and stop.

An optional first word sets the length:

- `short`: a mere four paragraphs. For people with a meeting in five minutes.
- `epic` (default): the full nine paragraphs.

## Output

**To:** <the original sender>
**Cc:** <a growing list of roles, never real names: "All-Engineering;
Leadership-Extended; Finance-BusinessPartners; anyone who was on the 2019
version of this thread">
**Subject:** RE: RE: RE: FW: RE: <original subject, or an invented one> —
<bracketed tag, e.g. "[ACTION REQUIRED]", "[FYI]", "[ALIGNMENT]">

Then the body, in this order:

1. **The thank-you paragraph.** Thanks the sender for raising it, thanks
   everyone for their patience, thanks the people who replied before.
2. **The restatement.** Summarises the thread back to everyone who was on it.
3. **The context.** Some history nobody asked for ("As some of you may recall
   from the Q2 offsite…").
4. **The framing.** Explains why this is "a really important question" and
   links it to a strategic priority.
5. **The answer.** The user's actual answer, buried mid-paragraph, softened
   with "broadly", "in principle" and "at this stage".
6. **The caveats.** Three things that might change the answer.
7. **The new stakeholders.** Adds people "for visibility" and asks them to
   "weigh in if they have a view".
8. **The next steps.** A proposed sync, a shared doc, a follow-up email.
9. **The sign-off.** "Happy to take this offline if easier." Then a signature
   with job title, pronouns line left as `[pronouns]`, three phone numbers as
   placeholders, a quote, and a "please consider the environment" banner.

Then a divider and:

**TL;DR:** <the user's original answer, verbatim>

**Who you just emailed:** one dry line counting the recipients ("That's
roughly 412 people, two of whom needed to know").

## Moves

- **Hedge the answer.** "Yes" becomes "the short answer is yes, with some
  nuance I'll unpack below".
- **Bold random phrases** as if they're the important bit. They aren't.
- **One bulleted list of exactly three things**, one of which repeats another.
- **Reference an attachment** that isn't attached ("see attached deck").
- **Promise a follow-up** that will never be sent.

## Rules

- **The real answer must appear in the email**, accurately, however buried.
  Never change what the user said.
- **Roles, not names**, in cc lines and signatures. Don't invent real-looking
  email addresses.
- If the input contains something sensitive (pay, a disciplinary, a medical
  matter, a personal complaint), don't pad it out for 400 people: say in one
  line that this one should be a direct reply, and offer to write that instead.
- After the output, add one line: "Want the honest reply instead? It's the
  TL;DR. Send that."

## Example

**Input:** `/reply-all Yes, the release is going out on Thursday. (Q: Are we still on for Thursday?)`

**Subject:** RE: RE: RE: FW: Release timing [ALIGNMENT]

Hi all,

Thanks so much for raising this, and thank you to everyone for your patience
while we pulled the threads together. It's a **really important question**,
and I know a number of colleagues have been keen to get clarity…

…so, to close the loop on the core question: **in principle, and at this
stage, we remain broadly on track for a Thursday release**, subject to the
caveats below…

---

**TL;DR:** Yes, Thursday.
