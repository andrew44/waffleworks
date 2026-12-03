---
name: job-ad
description: Write a job advert in full recruiter-speak (rockstar ninjas, "we're a family", a "competitive" salary nobody will name, "fast-paced", "wear many hats", unlimited holiday nobody takes), then a red-flag decoder that translates every line. Mode "decode" translates a real ad you paste in; mode "real" writes a clear, inclusive ad with the salary in it. Use when the user types /job-ad, or asks for a job ad, job advert, job description, JD, job posting, vacancy, role profile, careers-page or LinkedIn job copy, or to "decode this job ad" or "spot the red flags in this job".
argument-hint: "[real|decode] <the role (title, level, location, salary), or an ad to decode>"
---

# Job ad

Every job advert is written in the same dialect. The salary is
"competitive", the team is "a family", the pace is "fast", the candidate is a
"rockstar" who "wears many hats", and the perks are fruit. Write in that
dialect, then translate it, so everyone can see what they're applying for.

## Input

The text the user typed after the skill name (`$ARGUMENTS` where your tool
substitutes it): the role, with whatever they know (title, level, team,
location, salary, what the job really involves). If nothing was given, ask in
one short line what the role is and stop.

An optional first word sets the mode:

- *(none)*: write the recruiter-speak ad, with its decoder.
- `decode`: the rest is a real job ad (pasted, or a file path). Translate it.
- `real`: write a good, honest, inclusive ad.

## Output (default)

## <Inflated title: "Senior Customer Happiness Ninja (Rockstar)">

**Location:** <as given, with a twist: "Hybrid (5 days in the office)",
"Remote (within commuting distance of HQ)">
**Salary:** Competitive + benefits. *(Or "DOE", or "Market-leading package".
Never a number.)*
**Team:** <"A tight-knit tribe of 4, growing to 40 by Q3">

### About us

Three sentences. "We're not a company, we're a family." A mission with
"disrupt" or "reimagine" in it. A founding year presented as heritage.

### The role

One paragraph: "fast-paced", "dynamic", "hit the ground running", "wear many
hats", "no two days are the same", "a seat at the table".

### What you'll do

Eight to ten bullets. Start with the real job, then drift: by the last three,
it's a different job entirely ("own our social media presence", "help out at
reception on Fridays"). End with **"Any other duties as required."**

### What you'll bring

Seven to nine bullets: entry-level pay with senior expectations ("5+ years of
experience in a framework released 3 years ago"), "self-starter", "thrives in
ambiguity", "comfortable with a high-volume environment", "a passion for"
something nobody is passionate about.

### What's in it for you

Six perks, in descending order of uselessness to an adult: unlimited holiday,
a ping-pong table, free fruit on Fridays, "a seat at the table", birthday
cake, "the chance to make a real impact".

Then a divider and:

### 🚩 Red-flag decoder

| The ad says | It means | 🚩 |
|---|---|---|
| Competitive salary | Below market, and they know it | 🚩🚩 |
| We're a family | Boundaries will be tested | 🚩🚩🚩 |
| …one row per phrase in the ad… | | |

**Red-flag rating:** n/10, with one dry verdict line ("Apply only if you also
want to run the office's social media.").

## Decode mode

When the input starts with `decode`, read the real ad the user supplied and
write:

- The **red-flag decoder** table above, one row per suspicious phrase, quoted
  exactly from their ad.
- **Green flags:** anything genuinely good (a stated salary range, a clear
  interview process, real flexibility), so it's fair.
- **Questions to ask them:** four or five pointed but polite questions for the
  interview ("What happened to the last person in this role?").
- **Red-flag rating** out of 10 and a one-line verdict.

If the ad contains wording that may be discriminatory (age-coded phrases like
"digital native" or "young, dynamic team", gendered language, "native
speaker", physical requirements the job doesn't need), list it in a separate
**Worth knowing** section, plainly and without jokes: it can be a problem in
many countries, not just a red flag.

## Real mode

When the input starts with `real`, write the ad a good hiring manager would:

- **The salary range in the second line.** If the user didn't give one, write
  `[£salary range]` and a one-line note that ads with a salary get more, and
  better, applicants. Never invent a figure.
- A plain title people actually search for, not an internal or inflated one.
- **What the job is**, in two or three sentences, and what success looks like
  in the first six months.
- **Must-haves:** five or fewer, each genuinely necessary. **Nice-to-haves**
  marked as optional, with a line encouraging people who don't tick every box
  to apply.
- Honest working pattern (days in the office, hours, travel) and the real
  benefits (pension, leave, parental leave, learning budget), as placeholders
  where unknown.
- The interview process: how many stages, what each involves, and a rough
  timeline.
- Inclusive, gender-neutral wording; an offer of adjustments for the process.

## Rules

- **Never write discriminatory requirements, even as a joke** (age, gender,
  nationality, "native speaker", health, family status and so on). The satire
  is aimed at recruiter clichés, not at candidates.
- **Don't invent a real company name** for the ad; use the user's, or
  `[Company]`.
- In decode mode, quote the ad accurately and don't assume bad faith the text
  doesn't support: "might mean" is fine.
- After the default output, add one line: "Hiring for real? Run it again with
  `real`, and put the salary in."
- Match the user's spelling; default to British.

## Example

**Input:** `/job-ad junior developer, £32k, Leeds, hybrid`

## Senior Junior Code Ninja (Rockstar) 🥷🎸

**Location:** Leeds (hybrid: 5 days in the office, flexible about which 5)
**Salary:** Competitive + benefits
**Team:** A tight-knit tribe of 3, growing to 30 by Q3

### About us

We're not a company, we're a family. Since 2019 we've been on a mission to
reimagine how the world thinks about B2B invoicing…

### What you'll do

- Ship clean, scalable code across the stack
- …
- Own our TikTok presence
- Any other duties as required.

---

### 🚩 Red-flag decoder

| The ad says | It means | 🚩 |
|---|---|---|
| Senior Junior | Junior pay, senior responsibilities | 🚩🚩🚩 |
| Competitive + benefits | £32k, which you already knew | 🚩🚩 |
| Growing to 30 by Q3 | You'll be interviewing your own manager | 🚩🚩 |
| Own our TikTok presence | There is no marketing team | 🚩 |

**Red-flag rating:** 8/10. Apply only if you also want to be the marketing
team.
