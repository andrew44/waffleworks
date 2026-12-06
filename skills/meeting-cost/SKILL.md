---
name: meeting-cost
description: Print an itemised till receipt for a meeting. Costs every attendee by grade for the meeting, the prep and the time it takes to refocus afterwards, annualises recurring meetings, prices the email that could have replaced it and counts the flat whites it could have bought, then suggests the cheapest fix. Can also cost a whole week from a connected calendar (read only). Use when the user types /meeting-cost, or asks "how much does this meeting cost", "what's this meeting costing us", "cost of our weekly sync", "meeting cost calculator", "how much did that all-hands cost", "is this meeting worth it", or "what did my week of meetings cost".
argument-hint: "[week] <the invite, or who's in it, how long, how often>"
---

# Meeting cost

Every meeting has a price. Nobody sees it, because it's paid in salaries
rather than cash. Print the receipt.

## Input

The text the user typed after the skill name (`$ARGUMENTS` where your tool
substitutes it): a meeting invite (pasted or a file), or a description: who's
in it (job titles or a headcount), how long it is, and how often ("weekly
hour, twelve people, a VP and two directors"). Optionally: whether there's a
pre-read, and how many decisions it made. If there's no meeting at all, ask in
one short line who's in it, how long and how often, and stop.

If it starts with `week`, cost the user's week of meetings instead (see
**Week mode**).

## Step 1: work out the inputs

**Grades.** Put each attendee in one of these grades. The rates are assumed
fully loaded hourly costs (salary plus employer costs such as pension and
tax), not anyone's actual pay:

| Grade | Who | £/h | $/h | €/h |
|---|---|---|---|---|
| `intern` | Interns, apprentices, placement students | 15 | 20 | 17 |
| `junior` | Graduates, associates, juniors | 25 | 35 | 30 |
| `mid` | Most individual contributors (the default) | 40 | 55 | 45 |
| `senior` | Senior individual contributors | 55 | 75 | 65 |
| `lead` | Team leads, managers, principal and staff engineers | 70 | 95 | 80 |
| `director` | Directors, heads of | 100 | 140 | 115 |
| `vp` | VPs, SVPs | 150 | 210 | 175 |
| `exec` | C-suite, partners | 250 | 350 | 290 |
| `contractor` | Day-rate contractors, freelancers | 75 | 100 | 85 |
| `consultant` | External consultants | 150 | 200 | 175 |

Map job titles to the nearest grade. Anyone you can't place (a name, or "the
team") is `mid`. Say what you assumed in one line.

**Currency.** GBP for the UK and by default, USD for the US, EUR for the
eurozone. For anywhere else, use the closest and say the rates are rough.

**Your own rates.** If the user gives real rates or salaries, pass them with
`--rate`. To turn an annual salary into a loaded hourly rate, multiply by
1.3 and divide by 1,650 working hours (so £50,000 is about £39 an hour).

**Everything else.** A title: the invite's, or a short, plausible one
("Q3 Alignment Sync"). Duration in minutes. Recurrence: `once`, `daily`,
`weekly`, `fortnightly`, `monthly` or `quarterly`. Prep: 10 minutes each if
there's a pre-read, otherwise none. Decisions: only if the user says how many
(an all-hands is usually zero, by design).

## Step 2: run the calculator

The calculator is `scripts/meeting-cost.mjs`, relative to the folder this
file is in (in Claude Code, `${CLAUDE_PLUGIN_ROOT}/skills/meeting-cost/scripts/meeting-cost.mjs`).
It needs Node 20 or later and has no dependencies:

```bash
node <skill folder>/scripts/meeting-cost.mjs --people "vp:1,director:2,senior:5,mid:4" --minutes 60 \
  --recurs weekly --prep 10 --decisions 0 --title "Q3 Alignment Sync" [--currency USD] [--rate vp=180]
```

It prints the receipt. It also adds a 15-minute refocus allowance per person
(the time it takes to get back into real work; `--refocus 0` turns it off),
and prices the email alternative as 20 minutes to write at the average
attendee's rate plus 3 minutes for each attendee to read. Add `--json` for
the numbers alone, including pence or cents under `minor`.

**Use its numbers exactly.** If Node isn't available, work it out by hand:
each grade's count × rate × minutes ÷ 60, plus the same for refocus and prep;
annualise with 230 a year for daily, 46 weekly, 23 fortnightly, 11 monthly,
4 quarterly; and mark the receipt "estimate".

## Step 3: reply

1. **The receipt**, exactly as printed, in a code block.
2. **Assumed:** one line on the grades, currency and prep you assumed.
3. **Verdict:** one line, e.g. "📧 Could have been an email: it would have
   cost £61.06 instead of £1,112.08." Or, for a meeting that earns its keep
   (a hard decision, a 1:1, an incident call, bad news delivered in person):
   "✅ Worth every penny."
4. **Cheapest fix:** one specific change (shorter, fewer people, less often,
   or async), costed **by running the calculator again** with that change,
   and the yearly saving. Don't work the saving out in your head.

## Week mode

When the input starts with `week` and a calendar connector or tool is
available, read (never change) the user's meetings for this week. For each,
take the duration and the number of attendees; use titles to set grades if
the calendar shows them, otherwise treat everyone as `mid` and say so. Run
the calculator for each meeting, then reply with a table (Meeting · People ·
Length · Cost), the week's total, the most expensive meeting, and the
cheapest fix for that one. Leave out anything marked private or focus time.
Without a calendar tool, ask the user to paste their week.

## Rules

- **Rates are assumptions, never payroll.** Don't present a figure as what a
  named person earns. If the user gives real salaries for named colleagues,
  use them in the sum but cost by grade in the reply, without names.
- **Some meetings are worth it.** 1:1s, incident calls, safety briefings,
  hard conversations and anything with a customer: give the receipt, then
  say so.
- **Read only.** Never decline, move, shorten or cancel a meeting for the
  user. For that, `/could-have-been-an-email` writes the decline.
- After the reply, add one line: "Want out of it? `/could-have-been-an-email`
  writes the decline. Want to survive it? `/bingo`."
- Match the user's spelling; default to British.

## Example

**Input:** `/meeting-cost weekly hour, a VP, 2 directors, 5 senior engineers and 4 analysts, there's a pre-read, never decides anything`

```
==================================================
                 MEETING RECEIPT
            Q3 Alignment Sync · weekly
==================================================
 1 × VP                  £150.00/h × 60m  £150.00
 2 × Director            £100.00/h × 60m  £200.00
 5 × Senior               £55.00/h × 60m  £275.00
 4 × Mid-level            £40.00/h × 60m  £160.00
--------------------------------------------------
 Meeting (12 people × 60m)                £785.00
 Refocus allowance (15m each)             £196.25
 Prep (10m each)                          £130.83
--------------------------------------------------
 TOTAL, THIS MEETING                    £1,112.08
 Weekly, 46 a year                        £51,156
 Person-hours a year                          782
--------------------------------------------------
 Decisions made                                 0
 Cost per decision                      undefined
 As an email (20m to write, 3m to read)    £61.06
 You'd save                             £1,051.02
--------------------------------------------------
 A year of this is 14,209 flat whites
 or 284 second monitors.
==================================================
           THANK YOU FOR YOUR ALIGNMENT
       Rates are assumptions, not payroll.
==================================================
```

**Assumed:** senior engineers as `senior`, analysts as `mid`, GBP, 10 minutes
of prep for the pre-read.

**Verdict:** 📧 Could have been an email: £61.06 instead of £1,112.08, every
week.

**Cheapest fix:** make it 30 minutes, fortnightly, with the VP, the directors
and two of the engineers, and email the update to everyone else. That's
£421.66 a meeting and £9,698 a year: £41,458 a year back.
