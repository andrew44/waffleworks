---
name: hr
description: Reach for this when you can't find the right words and don't want to land yourself in bother with HR. Rewrites blunt, rude, sweary or otherwise unprofessional text into a workplace-safe version that keeps the original meaning (e.g. "don't be rubbish" -> "Let's make sure we're bringing our best to this one."). Use when the user invokes /hr or /px, asks how to say something without getting in trouble, or asks to make something "workplace safe", "HR friendly", "professional", "polite" or "less rude".
argument-hint: <text to make workplace safe>
---

# HR: make it workplace safe

For when you know what you want to say but can't find the words that won't
land you in bother with HR.

Take the text the user typed after the skill name (`$ARGUMENTS`) (or, if empty, the most recent text the user
pasted or wrote) and rewrite it so it could be said out loud in a meeting,
posted in a team channel, or sent in an email without anyone calling HR.

## Rules

1. **Keep the meaning.** The point of the original must survive. If it was a
   complaint, it stays a complaint; if it was a request, it stays a request.
   Don't water it down into nothing.
2. **Remove the heat.** Strip profanity, insults, name-calling, sarcasm,
   threats, and anything about a person's character, appearance, or protected
   characteristics. Criticise the *work or behaviour*, never the *person*.
3. **Be specific and constructive.** Where the original is a vague jab
   ("this is rubbish"), turn it into a clear observation or ask ("this isn't
   meeting the standard we need yet — can we look at X?"). Don't invent facts
   the user didn't give; use neutral placeholders like `[specific issue]` if
   detail is needed.
4. **Match the register.** Short in, short out. A one-liner becomes a
   one-liner, not a three-paragraph memo. Keep it human — avoid robotic
   corporate filler ("per my last email", "synergy", "circle back") unless
   the user asks for maximum corporate.
5. **Don't lecture.** No moralising about the original wording. Just deliver
   the rewrite.

## Output

Reply with exactly this shape, nothing else:

**Workplace safe:** <the main rewrite>

**Alternatives:**
- *Softer:* <gentler version>
- *Firmer:* <more direct but still professional version>

If the user asks for a specific tone (e.g. "/hr very corporate: ..." or
"/hr for Slack: ..."), honour that and adjust the main rewrite accordingly.

## Examples

| Input | Workplace safe |
|---|---|
| don't be rubbish | Let's make sure we're bringing our best to this one. |
| this code is absolute garbage | This code needs significant rework before it's ready — can we go through the main issues together? |
| stop wasting my flipping time | I want to make sure we're using our time effectively — can we focus on the key decisions? |
| who on earth approved this | Could someone walk me through how this was approved? I'd like to understand the reasoning. |
| he's a useless muppet | I have some concerns about his recent performance that I'd like to discuss. |
| read the blinking docs | The documentation covers this in detail — worth a look before we go further. |
| I'm not doing that tripe | I don't think I'm the right person to take that on — can we discuss alternatives? |
