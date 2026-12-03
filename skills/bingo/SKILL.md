---
name: bingo
description: Make any number of printable 5x5 bingo cards for a topic the user gives, filled with a random mix of that topic's real terms (for "Contact Center as a Service" think geo-redundancy, generative AI, skills-based routing, WFM) plus the buzzwords and corporate jargon you hear in supplier RFP demos and vendor meetings ("single pane of glass", "it's on the roadmap", "out of the box"). Every card is different. Asks how many cards, the topic, and whether to print them (greyscale PDF, A4 or Letter) or share them in Microsoft Teams / Slack (one-click copy for each card). Use when the user types /bingo, or asks for "bingo cards", "buzzword bingo", "meeting bingo", "demo bingo", "RFP bingo" or "conference bingo".
argument-hint: "[number of cards] [topic] [print|teams|slack]"
---

# Bingo

Turn any vendor demo, RFP presentation, all-hands or conference keynote into
a competitive sport. Each player gets a different card of things they're bound
to hear. Every row and column has one or two blank squares, so each line holds
three or four words; the first to complete a row or column wins.

## 1. Ask

The text the user typed after the skill name (`$ARGUMENTS` where your tool
substitutes it) may already answer some of these, e.g. `/bingo 8 Contact
Center as a Service for Teams`. Ask for whatever is missing, all in **one**
message, and stop:

> Three quick ones:
> 1. **How many cards?** (one per player)
> 2. **What's the topic?** e.g. "Contact Center as a Service", "our ERP
>    migration kick-off", "AWS re:Invent keynote". Supplier demo, internal
>    meeting or conference?
> 3. **Print or chat?** *Print* gets you a greyscale PDF, one card per page.
>    *Teams / Slack* gets you a page with a copy button under each card, so you
>    can paste one straight into each player's chat. Or both.

Defaults when the user doesn't say: a **supplier demo / RFP meeting** setting,
and A4 paper (US Letter for the US or Canada). Cap at 500 cards.

## 2. Build the word list

Write a JSON file (in a temporary or scratch directory, not the user's project)
shaped like `examples/ccaas.json` in this skill's folder:

```json
{
  "title": "<Topic> Bingo",
  "topic": ["...40-60 terms..."],
  "jargon": ["...20-30 phrases..."]
}
```

**`topic`: 40–60 real terms for the subject.** These carry the game, so make
them specific and recognisable to someone who works in that area: product
features, technical terms, standards, metrics, acronyms, buzzy capabilities,
and the claims every vendor in that market makes. For Contact Center as a
Service that's things like *geo-redundancy, generative AI, agent assist,
omnichannel, skills-based routing, workforce management, sentiment analysis,
average handle time, PCI DSS compliance, 99.999% uptime, CRM integration,
callback in queue*. Read `examples/ccaas.json` for the level of detail to
aim for. Use the user's spelling (Center or Centre) and keep each square
short: one to four words, 30 characters at most.

Avoid naming specific vendors or competitors in squares, unless the user asks
for them (e.g. "a square for every time they mention Salesforce").

**`jargon`: 20–30 phrases you'd hear in the meeting.** For a supplier demo or
RFP, mix:

- **Sales-speak:** single pane of glass, out of the box, best-of-breed,
  seamless integration, future-proof, it's fully configurable, low-code /
  no-code, Magic Quadrant, total cost of ownership, rip and replace, land and
  expand, reference customer, digital transformation, customer-centric
- **Dodges:** it's on the roadmap, phase 2, let me take that one away, we have
  a partner for that, that's a great question
- **Classic jargon:** circle back, touch base, low-hanging fruit, move the
  needle, quick win, hit the ground running
- **Demo moments:** demo gods, "this is a sandbox environment", "you're on
  mute", "it worked this morning"

For an internal meeting or a conference, swap in fitting phrases (e.g. "north
star", "let's take this offline", "a shout-out to the team", "the new
normal", "AI-first", "a fireside chat").

The script needs at least 25 distinct words in total and gives better variety
with 60+.

## 3. Make the cards

Run the card builder, `scripts/make-cards.mjs` relative to the folder this
file is in (in Claude Code, `${CLAUDE_PLUGIN_ROOT}/skills/bingo/scripts/make-cards.mjs`).
It needs Node 20 or later and has no dependencies:

Pick the outputs from the user's answer to question 3:

| They chose | Run with | Lead with |
|---|---|---|
| Print | `<slug>-bingo.pdf` (add `--paper letter` for US Letter, `--theme light` if they also want the screen version light) | the PDF |
| Teams / Slack | `<slug>-bingo.html --slack <slug>-bingo-slack.txt` | the HTML page |
| Both | `<slug>-bingo.pdf --html <slug>-bingo.html --slack <slug>-bingo-slack.txt` | the PDF, then the HTML |

```bash
node <skill folder>/scripts/make-cards.mjs words.json <count> <main output> [flags from the table]
```

The main output's type follows its extension (`.pdf` or `.html`).

Each card gets 6 to 9 blank squares in a random pattern, with one or two in
every row and every column, so every row and column has three or four words
(and every card has at least one three-word row and column). The 16 to 19
words are about two-thirds topic terms and one-third jargon. No two cards are
the same. It writes:

- **`<slug>-bingo.pdf`**: the one to print. Greyscale only (no colour
  at all, so it prints crisply on any black-and-white printer and saves the
  colour ink), one card per page, ending with a caller's list with tick boxes.
  A4 by default; add `--paper letter` for US Letter (use it when the user is in
  the US or Canada, or asks for Letter).
- **`<slug>-bingo.html`**: for sharing and playing on screen. Ticket-style
  cards with a neon BINGO header, serial number, barcode, and joke stamps on the
  blank squares ("OUT OF SCOPE", "PARKED", "ON MUTE"). It has:
  - **Copy for Teams** under each card: copies the card as a formatted table,
    which Teams (and Outlook) keep when pasted.
  - **Copy for Slack** under each card: copies the card as a monospaced grid in
    a code block, because Slack doesn't render pasted tables.
  - A **Light mode / Dark mode** switch (dark by default; `--theme light` to
    start light) and a **Print** button, which always prints light.
  - Click-to-mark squares, with a BINGO! celebration on a completed row or
    column.

  Fonts come from Google Fonts, with system fonts as the offline fallback.
- **`<slug>-bingo-slack.txt`** (with `--slack`): every card as Slack-ready
  text, for when the user wants to copy from a file or from your reply.
- **`<slug>-bingo.md`** (only if asked, with `--md <file>`): the same
  cards as Markdown tables.

Write the output files to the user's current directory (or wherever they
asked). If Node isn't available, build the cards yourself in Markdown with the
same rules: one or two blanks in every row and column (so 3 or 4 words per
line, with at least one 3-word line), a different pattern on each card, no duplicate words on a card, and no two cards identical.
Show blanks as `░░`, and tell the user the PDF needs Node 20+.

## 4. Reply

Keep it short:

- How many cards, the topic, and the file paths, in the "Lead with" order
  above ("print this one" / "open this and use the copy buttons").
- Card 1 inline, so they can see it worked: for chat, the Slack text for card 1
  (from the `--slack` file), ready to copy from your reply; for print, a
  Markdown table.
- One line of house rules, e.g. "Mark a square when it's said out loud. First
  to finish a row or column unmutes and says 'synergy' with a straight face."
- One line: "Want more cards, a nerdier mix or a meeting to escape instead?
  Try `/could-have-been-an-email`."

## Rules

- **Every card must be different**, and no square may appear twice on one
  card. The script guarantees this; if you're building cards by hand, check.
- **Real terms, not made-up ones.** The topic squares should be things that
  are actually likely to be said. That's what makes it playable.
- **Keep it workplace safe.** No squares mocking the supplier's staff, accents
  or anyone's appearance. The jargon is the target.
- If the topic is genuinely sensitive (a redundancy briefing, a safety
  incident review), check in one line whether they really want bingo cards for
  it.
