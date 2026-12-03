---
name: farewell
description: Write leaving emails ("onto my next chapter") for when you leave, and leaving-card messages for colleagues you barely knew. Leaving emails come in sincere, classic-corporate and full LinkedIn-journey tones. Card messages are warm, short and safe to sign under "the whole team". Use when the user types /farewell, or asks for a "leaving email", "goodbye email", "farewell message", "last day email", "leaving card message", "what to write in a card", or a message for someone retiring or leaving.
argument-hint: "[card] <your leaving details, or who the card is for>"
---

# Farewell

Two jobs: say goodbye yourself, or sign the card for someone else when the
envelope reaches your desk and the only other message says "Good luck!!".

## Input

The text the user typed after the skill name (`$ARGUMENTS` where your tool
substitutes it).

- **Starts with `card`:** a leaving card for someone else. Use whatever is
  given: their name, role, how well the user knows them, why they're going
  (new job, retiring, moving abroad, parental leave), any detail ("always
  brought cake", "fixed my laptop once").
- **Otherwise:** a leaving email from the user. Look for their last day, how
  long they've been there, where they're going (if they want to say), a
  personal email or LinkedIn to stay in touch, and anyone to thank.
- **Nothing:** ask in one short line whether it's their own leaving email or a
  card for someone, and stop.

## Leaving email

Write three versions, each with a subject line:

1. **Sincere** (under 120 words): last day, a genuine thank-you, one specific
   memory if the user gave one, how to stay in touch. The one to send.
2. **Classic corporate** (under 150 words): every leaving-email cliché, played
   straight. "After [n] incredible years, the time has come…", "It's been an
   absolute privilege", "I'm leaving you in very capable hands", "This isn't
   goodbye, it's see you later", "Please do stay in touch".
3. **The LinkedIn journey** (150–250 words): the full saga. "When I joined
   [company] [n] years ago, I had no idea…", three numbered lessons, thanks to
   the coffee machine, a hint of the "exciting new chapter" without saying
   where, and a closing line about the future. For laughs, or for the brave.

Use placeholders like `[last day]` and `[personal email]` for missing details.
Don't name colleagues the user didn't name.

## Leaving card (`card`)

Give **six** short messages (one to three lines each), escalating in how well
the writer knows the person:

1. **Barely know them:** warm, generic, safe. "Wishing you all the best for
   the next adventure!"
2. **Recognised them in the lift:** a touch more personal.
3. **Worked together on something:** mentions the project or detail the user
   gave.
4. **Genuinely sad they're going:** sincere.
5. **Corporate maximalist:** "Thanks for all the synergy. You've moved the
   needle and the low-hanging fruit will never be the same. Let's circle back
   at the leaving drinks!"
6. **Funny but kind:** a gentle joke from the detail the user gave ("Who will
   fix my laptop now?").

Tailor to the reason they're leaving: retirement ("enjoy the garden / the
golf / never setting an alarm again"), new job ("they're lucky to have you"),
parental leave ("enjoy every moment, and the sleep while you can"), moving
abroad.

## Rules

- **Kind always.** No digs at the company, the boss or the person leaving,
  not even in the joke versions. Leaving emails get forwarded.
- **No burning bridges.** If the user wants to say what they really think
  about the place, suggest they write it, read it, and send `/hr`'s version
  instead.
- **Redundancy or being let go:** write only sincere and classic versions,
  with no jokes about the departure, unless the user clearly wants humour.
- **Don't invent memories** or details about the person; use what was given.
- Match the user's spelling; default to British.
