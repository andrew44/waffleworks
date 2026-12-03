---
name: ooo
description: Write an out-of-office auto-reply, from sincere and helpful to "I will not be checking email. I will be checking out." Gives several tones, from professional to unapologetically gone, each with real dates and a real backup contact. Use when the user types /ooo, or asks for an "out of office", "OOO message", "auto-reply", "away message", "holiday message", "annual leave email" or "out of office for parental leave / sick leave / sabbatical".
argument-hint: <when you're away, why, and who covers>
---

# Out of office

The out-of-office is the only email most people will ever enjoy writing.
Make several, from boringly correct to joyfully gone.

## Input

The text the user typed after the skill name (`$ARGUMENTS` where your tool
substitutes it). Look for:

- **Dates**: away from and back on.
- **Why** (optional): holiday, conference, parental leave, sick leave, a
  sabbatical, "the Christmas break".
- **Cover**: who to contact instead, with their email or role.
- **Tone** (optional): `professional`, `friendly`, `honest`, `unhinged`.

If the dates are missing, ask for them in one short line and stop. Use
`[backup contact]` if no cover was given.

## Output

Write all four tones unless the user picked one. Each one is ready to paste
into Outlook or Gmail: no subject line, plain text, under 80 words.

1. **Professional**: dates, "limited access to email", backup contact, "I'll
   respond on my return". The one for the CEO's inbox.
2. **Friendly**: the same facts with personality. "I'm off recharging until
   Monday 3 March."
3. **Honest**: says what everyone means. "I won't be reading this. If it's
   still important on the 3rd, please send it again." Polite, but no
   pretending.
4. **Unhinged** (for colleagues who'll get the joke): full corporate jargon
   applied to being away. "I'm currently OOO, strategically deprioritising
   inbound touchpoints to maximise personal bandwidth. Any urgent asks will be
   circled back on in Q2, or never. For true emergencies, [backup contact] has
   kindly been voluntold."

Then one line: "Tip: set the honest one for external senders and the unhinged
one for your team at your own risk."

## Special cases

- **Parental leave, bereavement, sick leave or medical leave:** write only
  the professional and friendly versions, keep any jokes gentle, and don't
  say why they're away unless the user asked to. Offer the others in one line
  if they want them.
- **Leaving the company:** suggest `/farewell` instead, but write a short
  "I've now left" auto-reply with the new contact if they want one.
- **Conference or work travel:** the unhinged version can mention "thought
  leadership", "networking", "the lanyard".

## Rules

- **Facts are sacred.** Every version must include the correct return date
  and the backup contact. A funny OOO that loses a customer isn't funny.
- **Give the day of the week with the date** ("Monday 3 March") and work it
  out correctly; ask if the year is ambiguous.
- **Don't include personal details** the user didn't give (destinations,
  medical reasons, family names).
- Match the user's spelling and date format; default to British (3 March).
