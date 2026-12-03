---
name: mission-statement
description: Write a short mission statement built from 3 or 4 words the user supplies, always featuring the word "tomorrow". Use when the user asks for a mission statement, a company or team mission, or runs /mission-statement with a few words.
argument-hint: "<word1> <word2> <word3> [word4]"
---

# Mission Statement

Turn 3 or 4 words from the user into one punchy mission statement that also
uses the word **"tomorrow"**.

## Input

The user's words are the text they typed after the skill name: `$ARGUMENTS`

- Split the arguments on spaces or commas.
- **Exactly 3 or 4 words are required.** If there are fewer than 3 or more
  than 4 (or no arguments at all), ask the user for 3 or 4 words and stop.
  Don't guess or pad the list.
- If the user supplies "tomorrow" as one of their words, it still counts as
  one of their 3–4 words, and the statement must still contain it.

## Rules for the statement

1. Use **every** word the user gave, in recognisable form. Changing tense or
   number is fine ("build" → "building", "team" → "teams"); swapping in a
   synonym is not.
2. Include the word **"tomorrow"** (or "tomorrow's") at least once.
3. Keep it to **one sentence of no more than 30 words**.
4. Make it sound like a real mission statement: active voice, forward-looking,
   says who is served or what changes. Avoid filler like "synergy" or
   "best-in-class" unless the user supplied it.
5. The user's words may be odd, funny or contradictory. Work them in with
   good humour rather than refusing or sanitising them.

## Output format

Reply with:

1. The mission statement, as a bold line on its own.
2. A line listing the words used, with each user word **bolded** inside the
   statement or listed like: `Words used: alpha, beta, gamma + tomorrow`.
3. Optionally, one alternative version in a lighter or bolder tone, under
   "Alternative:".

Don't add any other commentary.

## Example

Input: `coffee people courage`

> **We fuel brave people with honest coffee, so they can meet tomorrow with courage.**
>
> Words used: coffee, people, courage + tomorrow
>
> Alternative: *Courage in every cup: coffee for the people building tomorrow.*

## Self-check before replying

- [ ] All 3–4 user words appear.
- [ ] "tomorrow" appears.
- [ ] One sentence, 30 words or fewer.
