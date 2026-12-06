<p align="center">
  <img src="assets/banner.svg" alt="waffleworks: leveraging best-in-class synergies to circle back on tomorrow's low-hanging fruit" width="100%">
</p>

<p align="center">
  <a href="https://github.com/andrew44/waffleworks/actions/workflows/test.yml"><img alt="Tests" src="https://github.com/andrew44/waffleworks/actions/workflows/test.yml/badge.svg"></a>
  <img alt="Version 1.0.0" src="https://img.shields.io/badge/version-1.0.0-ff7ab6">
  <a href="LICENSE"><img alt="License: Apache 2.0" src="https://img.shields.io/badge/license-Apache%202.0-7ad7ff"></a>
  <img alt="Skills: 44" src="https://img.shields.io/badge/skills-44-ffd84d">
  <img alt="Synergy: maximum" src="https://img.shields.io/badge/synergy-maximum-5dff9c">
  <img alt="Plain English: deprecated" src="https://img.shields.io/badge/plain%20english-deprecated-red">
</p>

<p align="center">
  <b>Forty-four corporate-speak skills for <a href="#-claude-code">Claude Code</a>, <a href="#-github-copilot-cli">GitHub Copilot CLI</a> and <a href="#-vs-code-github-copilot">VS Code</a>.</b><br>
  Say what you mean. Then let us make it mean nothing, beautifully.
</p>

<p align="center">
  Rewrite rude emails so HR stays out of it, turn a red status amber, decode the all-hands (then dodge its Q&A), invent excuses to skip the office,<br>
  write the standup, the self-review and the LinkedIn humblebrag, get a monitor approved with a seven-section business case, put lunch on a 2x2,<br>
  print a till receipt for the weekly sync, and produce real proposals, decks and models full of jargon. Then receive an itemised invoice for every buzzword used.
</p>

<p align="center">
  <a href="#-quick-start">Quick start</a> ·
  <a href="#-the-skills">The skills</a> ·
  <a href="#-the-synergy-tax">Synergy tax</a> ·
  <a href="#-install">Install</a> ·
  <a href="#-developing">Developing</a>
</p>

---

## ⚡ Quick start

**One line, for whichever of Claude Code and Copilot CLI you have:**

```bash
curl -fsSL https://raw.githubusercontent.com/andrew44/waffleworks/main/install.sh | sh    # macOS / Linux
```

```powershell
irm https://raw.githubusercontent.com/andrew44/waffleworks/main/install.ps1 | iex         # Windows (PowerShell)
```

Or do it by hand. **Claude Code:** inside a session, run:

```
/plugin marketplace add andrew44/waffleworks
/plugin install waffleworks@waffleworks
```

**GitHub Copilot CLI:** from your shell, run:

```bash
copilot plugin marketplace add andrew44/waffleworks
copilot plugin install waffleworks@waffleworks
```

**VS Code (Copilot Chat):** add this to your user `settings.json`, then install **waffleworks** from **Chat: Open Customizations** > **Plugins** > **Browse Marketplace**:

```json
{
  "chat.plugins.enabled": true,
  "chat.plugins.marketplaces": ["andrew44/waffleworks"]
}
```

Or skip the settings: download `waffleworks-<version>.vsix` from [Releases](https://github.com/andrew44/waffleworks/releases) and run `code --install-extension waffleworks-<version>.vsix` (see [VS Code extension](#vs-code-extension-vsix)).

Restart, then go ruin a perfectly good sentence:

```
/waffleworks:add-waffle we need to fix the login bug before Friday
```

In Copilot CLI, ask for it by name instead: `Use the /add-waffle skill on: we need to fix the login bug before Friday`. Using another agent (Cursor, Codex, Gemini CLI…)? `npx skills add andrew44/waffleworks --skill '*'` (see [Plain skills](#-plain-skills)). More options, team installs and updates are under [Install](#-install).

## 🎯 Before & after

| You wrote | Skill | You get |
| --- | --- | --- |
| *don't be shit* | `hr` | Let's make sure we're bringing our best to this one. |
| *who the hell approved this* | `hr` | Could someone walk me through how this was approved? I'd like to understand the reasoning. |
| *I made coffee for the team this morning* | `linkedin` | I wasn't going to post this. But leadership isn't about titles. ☕ … I took full end-to-end ownership of our caffeine delivery pipeline. … #ServantLeadership #CoffeeIsStrategy #Humbled |
| *coffee people courage* | `mission-statement` | **We fuel brave people with honest coffee, so they can meet tomorrow with courage.** |
| *we need to fix the login bug* | `add-waffle` | Let's circle back and touch base on the low-hanging fruit in our authentication space so we can get our ducks in a row and move the needle before EOW. |
| *it's Thursday, I have a cat and I rent* | `thursdayitus` | Morning! I'm WFH today, Luna's got her annual jabs at the vets late morning. Online all day as usual. |
| *get me out of the work Christmas party (2 kids, UK)* | `thursdayitus` | Gutted, I can't make the Christmas do this year: it's the kids' school Christmas fair that night and I've been roped into running the tombola. Have a brilliant night! |
| *what did I do yesterday?* | `standup` | **Yesterday:** Landed the CSV export fix (PR #412): got it through review and merged, so that pain point is officially actioned. **Blockers:** None, just opportunities. |
| *we're three weeks late and over budget* | `watermelon` | **Status: 🟠 AMBER** *(trending green ↗)*. Delivery re-baselined to align with dependencies; investment profile front-loaded to protect scope. |
| *"We've taken the difficult decision to streamline Platform"* | `decode` | **In English:** Platform is being cut. **Should you worry?** 🔴 Update your CV. |
| *Dan still hasn't sent the Q3 numbers* | `per-my-last-email` | Per my last three emails (re-attached for convenience)… Unless I hear otherwise by 12:00 Thursday… Kind regards. |
| *change the button colour to blue* | `jira` | **EPIC: Button Experience Transformation (BXT).** Five user stories, a spike, a RACI with eleven roles and three sprints. **Actual effort:** about 10 minutes. |
| *yes, Thursday* | `reply-all` | **RE: RE: RE: FW: Release timing [ALIGNMENT]**, Cc: All-Engineering; Leadership-Extended… nine paragraphs later: *"in principle, and at this stage, we remain broadly on track for a Thursday release."* **TL;DR:** Yes, Thursday. |
| *fix the login bug* | `okr` | **🎯 Objective:** Deliver a frictionless, world-class sign-in moment for every customer. **KR1:** Reduce authentication friction by 40% (baseline: TBC). |
| *added a null check on the login page* | `commit` | `De-risk login journey with defensive null-safety guardrails` |
| *are there going to be layoffs?* | `great-question` | That's a great question, and thank you for asking it so openly… What I can say is that we're laser-focused on the things we can control… **Dodge-o-meter:** `█████████░ 94%`. **What the room heard:** Yes. |
| *junior developer, £32k, Leeds, hybrid* | `job-ad` | **Senior Junior Code Ninja (Rockstar) 🥷🎸.** Salary: competitive. Hybrid (5 days in the office). *"We're not a company, we're a family."* **Red-flag rating:** 8/10. |
| *a second monitor, about £180* | `business-case` | **Business Case: Visual Productivity Uplift Initiative (VPUI) v0.7.** Four options appraised, a risk register and a payback period. **What you're actually asking for:** a monitor. |
| *Priya fixed the printer* | `kudos` | 🎉🙌 **HUGE shout-out to Priya**, who turned a paper-jam crisis into a moment of operational excellence. **Own It** 💪 · **One Team** 🤝 #PrinterHero. **Side effects:** Priya now owns every printer, forever. |
| *product team of 8, one day* | `offsite` | **🔥 IGNITE: Reimagining Us.** Icebreakers, a spaghetti-tower challenge, blue-sky ideation and dot voting, ending in an action log owned by *Everyone*, due *ASAP*. |
| *45-minute launch sync, argued about the date, didn't decide* | `minutes` | **3.1 Go-to-market timing optionality.** A rich discussion took place. Both perspectives were valued. **Outcome:** NOTED. … **What was actually decided:** Nothing. You're meeting again next week. |
| *scope changed twice, staging was down for two days* | `retro` | **Dot vote:** **Communication** ●●●●●●●. **Actions:** Improve communication (Team, Ongoing, ♻️ Sprint 13). **Recycling rate:** 67%. **The one action that would help:** put staging on the on-call rota. |
| *weekly hour, a VP, 2 directors and 9 others* | `meeting-cost` | `TOTAL, THIS MEETING £1,112.08` · `Weekly, 46 a year £51,156` · `Cost per decision: undefined`. *A year of this is 14,209 flat whites.* |
| *where should we go for lunch?* | `two-by-two` | A slide-ready 2x2 of *Strategic value* against *Ease of execution*, with the café next door alone in **Quick wins**. **How the axes were chosen:** So the café would win. |
| *SSO? (it's planned for Q3)* | `rfp` | ✅ **Compliant (roadmap).** Enterprise identity federation is a strategic pillar of our product vision. **Compliance claimed:** 100%. **Actual:** 33%. |
| *our helpdesk sorts tickets by due date* | `ai-wash` | **Introducing Agentic Triage Brain.** *Tickets, autonomously.* An autonomous agent that reasons over every ticket in your queue. **Actual AI content:** `░░░░░░░░░░ 0%` |
| *five weeks late, the answer's yes, I forgot* | `sorry-for-the-delay` | 🟠 **Buried.** Hi Priya, circling back on this. Is sharing the Q3 deck still a priority for your team? If so, yes… **What you're really saying:** I forgot. |
| *"Going forward, we will leverage our best-in-class synergies…"* | `waffle-index` | **Waffle Index: 25.8** `██████████` **Pure waffle**, written like a Thought Leader (LinkedIn verified). leverage → use · going forward → from now on · synergy → working together |
| *what do I owe?* | `invoice` | **🧾 INVOICE SYN-4F2A9C** · leverage ×9 … 90p · Subtotal £3.70 · VAT @ 20% 74p · **Total due £4.44**. Rank: Director of Alignment, 13 buzzwords from VP. |
| *moving everyone onto the new HR system* | `backronym` | **PHOENIX**: People Harmonisation & Onboarding Enablement for a Next-gen Integrated eXperience. |
| *block Friday afternoon, pub with Sam and Jo* | `workshop` | **Fri 3pm–5pm: Cross-Functional Dependency Mapping (Working Session).** Agenda includes a 10-minute break, which is when you leave. Saved as `workshop-2026-11-27.ics`. |
| *8 cards, Contact Center as a Service* | `bingo` | Eight different printable cards: *Geo-redundancy · Agentic AI · Skills-based routing · 99.999% uptime · "It's on the roadmap" · Single pane of glass · Let me take that one away*… with three or four words in every row and column. |
| *we're building an app for a bakery* | `consultant` | A scoping doc, proposal, SoW, exec deck, financial model and project tracker. Real numbers. Unreal adjectives. |

## 🧰 The skills

<table>
<tr>
<td width="50%" valign="top">

### 🦠 `add-waffle`
```
/waffleworks:add-waffle <text or file>
```
Infects text, or a whole document, with as much buzzword-laden corporate jargon as it can hold, keeping the meaning just about recognisable. Three intensities: `mild`, `spicy` and `max` (the default, obviously).

**When to reach for it:** your update is suspiciously clear and short, you need a slide to sound strategic, or you want to find out whether anyone actually reads the all-hands email.

</td>
<td width="50%" valign="top">

### 💼 `consultant`
```
/waffleworks:consultant
```
Produces real consulting deliverables: scoping document, proposal and statement of work (.docx), executive deck (.pptx), financial model and project charter & status tracker (.xlsx). Oodles of jargon, accurate facts. Starts by asking which documents you want and for a brief overview.

**When to reach for it:** you need a real proposal, SoW, deck, model or tracker by Monday, a client expects to pay day rates for it, or your two-line idea needs to become forty slides and a spreadsheet nobody will question.

</td>
</tr>
<tr>
<td valign="top">

### 🧯 `hr`
```
/waffleworks:hr <text>
```
For when you know what you want to say but not how to say it without a meeting invite from HR. Rewrites blunt, rude or sweary text into a workplace-safe version that keeps the meaning.

**When to reach for it:** your cursor is hovering over Send on something you'll regret, you're replying to *that* email, or you need to give feedback that's honest without being quotable at a tribunal.

</td>
<td valign="top">

### 🪞 `px`
```
/waffleworks:px <text>
```
Alias for `hr`, for organisations where HR has been rebranded *People Experience*.

**When to reach for it:** exactly when you'd reach for `hr`, but your company's org chart has a *Head of People & Culture* and the word "resources" makes them wince.

</td>
</tr>
<tr>
<td valign="top">

### 🚀 `linkedin`
```
/waffleworks:linkedin <title or achievement>
```
Turns a plain job title, achievement or update into an over-the-top LinkedIn post full of jargon, humblebrag and 1️⃣ 2️⃣ 3️⃣ lessons. Receptionists become Chief First-Impressions Officers.

**When to reach for it:** you've changed jobs, finished a course, survived a reorg or did something mildly useful at work, and you want the whole network to learn three lessons about leadership from it.

</td>
<td valign="top">

### 🌅 `mission-statement`
```
/waffleworks:mission-statement <w1> <w2> <w3> [w4]
```
Writes a short mission statement from 3–4 words you supply. It always features "tomorrow". Always.

**When to reach for it:** a new team, product or side hustle needs a purpose by the end of the offsite, the about page is still lorem ipsum, or the workshop's sticky notes have produced three words and no consensus.

</td>
</tr>
<tr>
<td valign="top">

### 🤒 `thursdayitus`
```
/waffleworks:thursdayitus [what you're dodging]
```
Generates a believable excuse for not coming in on your weekly in-person collaboration day, or for dodging the work Christmas party, team drinks or the away day, plus a ready-to-send message. Or just ask: *"make an excuse as to why I can't attend the office tomorrow"*. Asks a few questions first (kids, pets, home, commute) so you never claim a parents evening without children or a kennel cough jab for a cat. Localised for the UK, Ireland, US, Canada, Australia, New Zealand, Germany and India, so Americans get a parent-teacher conference and Kiwis get their WOF.

**When to reach for it:** it's Wednesday night and the commute tomorrow is not happening, the Christmas party clashes with literally anything, or the away day has a trust-fall segment.

</td>
<td valign="top">

### ☕ `standup`
```
/waffleworks:standup [day]
```
Reads your team chats (Teams, Slack), backlog (Jira, Linear, Azure DevOps, GitHub Issues) and GitHub / git check-ins, then writes your Yesterday / Today / Blockers update for the previous working day, peppered with just enough jargon to sound like you've been on a leadership course. Facts stay real: it never invents or inflates work. Then offers to unpack or double-click on any item, or give you a plain-English or 30-second spoken version. Read only: it never posts anything.

**When to reach for it:** standup is in five minutes and you can't remember what you did yesterday, it's Monday and "yesterday" means Friday, or you did real work and want it to sound like it moved a needle.

</td>
</tr>
<tr>
<td valign="top">

### 🔍 `decode`
```
/waffleworks:decode <text or file>
```
The antidote to `add-waffle`. Translates all-hands emails, reorg announcements and review comments back into plain English, line by line, with the subtext and a 🟢–🔴 *should you worry?* rating.

**When to reach for it:** the all-hands email used the word "journey" six times, there's a reorg announcement with no names in it, or your review says "opportunities for growth" and you'd like to know how worried to be.

</td>
<td valign="top">

### 📨 `per-my-last-email`
```
/waffleworks:per-my-last-email [nudge|firm|cc|nuclear] <situation>
```
Chasers that escalate through four levels of polite passive-aggression, from *"Just bumping this!"* to a dated timeline, a re-attached original and their manager in cc. Every level is HR-proof.

**When to reach for it:** it's the third time you've asked, someone replied without reading the thread, or the deadline you're waiting on is now *your* deadline.

</td>
</tr>
<tr>
<td valign="top">

### 🍉 `watermelon`
```
/waffleworks:watermelon <the real status>
```
Green on the outside, red on the inside. Rewrites a red project status into amber (or, for experts, green) using only technically true statements, then tells you what it actually says.

**When to reach for it:** steering committee is tomorrow, the project is on fire, and you'd like to keep your job and your integrity, roughly in that order.

</td>
<td valign="top">

### 🏆 `self-review`
```
/waffleworks:self-review [peer] <what you did>
```
Turns a modest year into a glowing self-assessment with impact statements and values alignment, plus a list of the receipts you'll need in calibration. `peer` mode writes 360 feedback, from useful to damning-with-faint-praise.

**When to reach for it:** the review cycle closes Friday, your year felt mostly like meetings, or you owe 360 feedback on someone you've spoken to twice.

</td>
</tr>
<tr>
<td valign="top">

### 📅 `could-have-been-an-email`
```
/waffleworks:could-have-been-an-email [decline|email|bingo] <invite>
```
Scores a meeting invite for pointlessness, then writes a polite decline, the email that should have replaced it, or a buzzword bingo card for surviving it.

**When to reach for it:** a one-hour "quick sync" with eleven attendees and no agenda just landed, or you need to say no to a meeting without saying no.

</td>
<td valign="top">

### 🎫 `jira`
```
/waffleworks:jira [real] <task>
```
Turns "fix the button" into an epic with user stories, Given/When/Then acceptance criteria, story points, a definition of done and a RACI. `real` writes a ticket you'd actually want.

**When to reach for it:** a ten-minute fix needs to look like a quarter's roadmap, the backlog needs grooming theatre, or (with `real`) you just want a decent ticket.

</td>
</tr>
<tr>
<td valign="top">

### 🩹 `postmortem`
```
/waffleworks:postmortem [real] <what happened>
```
A blameless incident review so carefully neutral that nothing is anyone's fault, yet everyone can tell what happened. `real` writes one an SRE team would be proud of.

**When to reach for it:** you deleted prod, someone else deleted prod and it's politically delicate, or (with `real`) the outage deserves a write-up people learn from.

</td>
<td valign="top">

### 🔤 `backronym`
```
/waffleworks:backronym [mild|spicy|max] <project>
```
Names your programme PHOENIX, ATLAS or SYNERGY and makes the letters fit, with a tagline and logo idea. Cheats with the X in eXperience, like real programme offices do.

**When to reach for it:** a new programme needs a name before kick-off, "the HR system project" isn't getting budget, or leadership wants something that looks good on a lanyard.

</td>
</tr>
<tr>
<td valign="top">

### 🏝️ `ooo`
```
/waffleworks:ooo <dates, reason, cover>
```
Out-of-office replies in four tones, from professional to *"I will not be checking email. I will be checking out."* Real dates and backup contact in every one. Also answers to `/waffleworks:out-of-office`, for people who don't speak acronym.

**When to reach for it:** you're off tomorrow and haven't set your auto-reply, it's parental leave or a sabbatical, or you want people to know you are truly, gloriously unreachable.

</td>
<td valign="top">

### 👋 `farewell`
```
/waffleworks:farewell [card] <details>
```
Your leaving email (sincere, classic corporate or full LinkedIn journey), or `card` for six leaving-card messages for someone you barely know, from safe to genuinely sad.

**When to reach for it:** it's your last day and you need a send-all that isn't cringe (or is, deliberately), or a card for someone you've never met is going round the office.

</td>
</tr>
<tr>
<td valign="top">

### 🍺 `workshop`
```
/waffleworks:workshop [lunch|3pm] [day] [mates' emails]
```
Blocks two hours over lunch or from 15:00 with a title and agenda so dull nobody will book over it or ask to join (*"RAID Log Taxonomy Alignment Workshop"*), so you can go to the pub with your closest work mates. Adds it to your calendar if one is connected (after you confirm) and invites only the mates you name. Otherwise it saves an `.ics` file to import.

**When to reach for it:** it's sunny, it's Friday, and your calendar is suspiciously empty after 3pm.

</td>
<td valign="top">

### 🎱 `bingo`
```
/waffleworks:bingo [count] [topic] [print|teams|slack]
```
Makes any number of 5x5 bingo cards for a topic, every one different, with three or four words in each row and column. Real terms from the subject (for *Contact Center as a Service*: geo-redundancy, generative AI, skills-based routing) mixed with supplier-demo jargon (*"single pane of glass"*, *"it's on the roadmap"*). Asks how many, the topic, and whether you want to **print** them (a greyscale PDF, one ticket-style card per page, A4 or US Letter, with a caller's list) or **share them in Teams or Slack** (a page with light and dark modes and a copy button under each card: a formatted table for Teams, a code-block grid for Slack). On screen, click to mark, and a full line sets off a BINGO! celebration.

**When to reach for it:** a vendor demo, RFP presentation, all-hands or conference keynote is about to happen and you need a reason to listen closely.

</td>
</tr>
<tr>
<td valign="top">

### 📧 `reply-all`
```
/waffleworks:reply-all [short|epic] <the one-line answer>
```
Turns a one-word answer into a nine-paragraph reply-all with the whole org in cc, a thank-you for everyone's patience, three new stakeholders "for visibility" and a promise to take it offline. The real answer is in there, mid-paragraph five, and repeated as a TL;DR.

**When to reach for it:** someone asked a yes/no question on a thread with forty people on it, and you want to sound like a VP answering it.

</td>
<td valign="top">

### 🗺️ `roadmap`
```
/waffleworks:roadmap [real] <the features or backlog>
```
Turns your backlog into a Now / Next / Later roadmap with a north star, strategic pillars, status emojis and no dates, plus the line that says it isn't a commitment. Then tells you what you've actually committed to. `real` writes an honest, outcome-based roadmap.

**When to reach for it:** leadership wants a vision slide by Friday, the backlog needs to look like a strategy, or (with `real`) you want a roadmap your team can actually plan from.

</td>
</tr>
<tr>
<td valign="top">

### 🎯 `okr`
```
/waffleworks:okr [real] <task or goal>
```
Turns a task into an inspirational Objective with three Key Results that sound measurable and aren't: unmeasurable delight, tasks dressed as KRs, and 100% alignment. Then explains why each one won't work. `real` writes OKRs you can actually grade.

**When to reach for it:** OKR planning is this week, your quarter's plan is "fix the login bug", or (with `real`) you want goals that survive a coach's review.

</td>
<td valign="top">

### 🏢 `reorg`
```
/waffleworks:reorg [real] <what's actually changing>
```
Writes the "exciting next chapter" all-hands email for a restructure, with a new operating model, three buzzword principles, an FAQ that dodges every question, and a decoder ring for what it all means. `real` writes a clear, humane change announcement.

**When to reach for it:** you're announcing a team merger, a new boss or a "flatter structure", or (with `real`) people deserve to know what's actually happening.

</td>
</tr>
<tr>
<td valign="top">

### 📉 `pip`
```
/waffleworks:pip [real] <what the manager actually thinks>
```
The flip side of `self-review`: manager feedback where every criticism is a "growth opportunity" and every warning a "supportive, time-bound plan", translated back into plain English with a 🟢–🔴 worry rating. `real` writes specific, fair feedback in Situation-Behaviour-Impact shape.

**When to reach for it:** you want to see how your last review really read, or (with `real`) you have to give hard feedback and want it clear and kind, not coded.

</td>
<td valign="top">

### 🧮 `raci`
```
/waffleworks:raci [real] <task, and optionally the people>
```
Builds the RACI every organisation actually has: thirteen columns, three Accountables per row, Legal Consulted on everything and nobody Responsible, then names who will really do the work. `real` builds one with exactly one A per row.

**When to reach for it:** a ten-minute task needs governance, someone asked "who owns this?" in a meeting, or (with `real`) you need to settle it for good.

</td>
</tr>
<tr>
<td valign="top">

### 🔄 `pivot`
```
/waffleworks:pivot <what failed, and what's next>
```
Retells a failed project or startup as a strategic pivot: invalidated hypotheses, validated learnings, a bigger TAM, a pitch, a LinkedIn post and an honest customer sunset notice. Then says what actually happened and the real lessons.

**When to reach for it:** the project's been cancelled, the startup's out of runway, or the app nobody used needs a dignified send-off.

</td>
<td valign="top">

### 🙇 `apology`
```
/waffleworks:apology [real] <what happened and who it hit>
```
The customer-facing partner to `postmortem`: a status page update, customer email and press statement that apologise for "any inconvenience" to "a small number of users", with a non-apology score out of 10. `real` writes an apology that actually apologises.

**When to reach for it:** the outage was yesterday and the status page still says "investigating", or (with `real`) customers deserve a proper sorry.

</td>
</tr>
<tr>
<td valign="top">

### 📝 `commit`
```
/waffleworks:commit [pr|real] [what changed]
```
Writes a commit message, or with `pr` a pull request description, in transformation-programme jargon (*"De-risk login journey with defensive null-safety guardrails"*), from your description or the staged diff. Every claim stays true to the change, and it never commits or pushes for you. `real` writes a good conventional message.

**When to reach for it:** your fix is one line and the commit should sound like a quarter's work, or your PR needs a Strategic Context section.

</td>
<td valign="top">

### 🎤 `great-question`
```
/waffleworks:great-question [real] <the question>
```
Answers any awkward question without answering it, the all-hands way: gratitude, a reframe, a bridge to a talking point and a promise to take it offline. Scores it on the **Dodge-o-meter**, says what the room actually heard, and pre-dodges the follow-up. It dodges but never lies. `real` gives a straight answer.

**When to reach for it:** you're on the panel at the town hall, a client is about to ask about the delay, or you'd like to see how your CEO will answer the question everyone's typing into Slido.

</td>
</tr>
<tr>
<td valign="top">

### 🥷 `job-ad`
```
/waffleworks:job-ad [real|decode] <the role, or an ad>
```
Writes the job advert every recruiter writes (rockstar ninjas, *"we're a family"*, a "competitive" salary and free fruit) with a red-flag decoder and a rating out of 10. `decode` reads a real ad and translates it, with questions to ask at interview. `real` writes a clear, inclusive ad with the salary in it.

**When to reach for it:** you're hiring and want to see every cliché before you write one, or you're job-hunting and need to know what "fast-paced" really means.

</td>
<td valign="top">

### 💷 `business-case`
```
/waffleworks:business-case [real] <what, how much, why>
```
Turns "can I have a second monitor?" into a seven-section business case with a programme acronym, strategic alignment, an options appraisal (including a gold-plated option, so yours looks sensible), a financial case with labelled assumptions and a risk register. Every sum adds up. `real` writes a one-pager that gets signed.

**When to reach for it:** it's year end and the budget is use-it-or-lose-it, procurement wants a justification for a £40 keyboard, or you'd like to go to that conference.

</td>
</tr>
<tr>
<td valign="top">

### 🙌 `kudos`
```
/waffleworks:kudos [award|real] <who did what>
```
Turns a small favour into a #kudos post with heroic framing, company-values hashtags, emoji confetti and a tag for their manager "for visibility". `award` writes a formal values-award nomination. `real` writes specific, sincere thanks. Affectionate, never mocking.

**When to reach for it:** someone fixed the printer, covered your shift or found the missing slide, and a mere "thanks" feels insufficiently scalable.

</td>
<td valign="top">

### 🏕️ `offsite`
```
/waffleworks:offsite [real] <team, size, how long>
```
Plans the away day: a theme with a verb in it, icebreakers that overrun, a spaghetti-tower challenge, blue-sky ideation, dot voting, and an action log owned by *Everyone*. Then predicts what will actually happen. `real` plans a day that decides something, that everyone can join in.

**When to reach for it:** the team needs an away day by next month, someone said "we should do a team-building thing", or you need to know exactly how long Two Truths and a Lie takes (50 minutes).

</td>
</tr>
<tr>
<td valign="top">

### 🗒️ `minutes`
```
/waffleworks:minutes [real] <notes, transcript or what happened>
```
Writes up the meeting as formal minutes in which everything was *noted*, nothing was decided, every action is owned by *All* and due *ASAP*, and the parking lot is longer than the agenda. Then says what was actually decided and the decisions per hour. `real` writes minutes of decisions, owners and dates.

**When to reach for it:** you drew the short straw on note-taking, the steerco needs a record, or you'd like proof the weekly sync has decided nothing since March.

</td>
<td valign="top">

### 🔁 `retro`
```
/waffleworks:retro [real] [sailboat|starfish|4ls|…] <the sprint>
```
Runs the sprint retrospective most teams have: an icebreaker, a sailboat or starfish board of sticky notes, a dot vote that *Communication* always wins, and three actions recycled from last sprint, owned by *Team*. Then names what actually went wrong and the one action that would help. `real` writes a retro with specific, owned actions.

**When to reach for it:** it's the last afternoon of the sprint, the board is empty, or "improve communication" is about to be an action for the fourth time.

</td>
</tr>
<tr>
<td valign="top">

### ✅ `rfp`
```
/waffleworks:rfp [decode|real] <requirements, and what's true>
```
Answers an RFP, tender or security questionnaire the vendor way: a compliance matrix where everything is *Fully compliant* (via configuration, a partner, the roadmap or chargeable development), then shows compliance claimed against actual. `decode` reads a vendor's response as the buyer, with questions for the demo and terms for the contract. `real` writes an honest Yes / Partial / No response. Certifications and legal compliance are never spun.

**When to reach for it:** a 300-row tender is due Friday, or a supplier says they're "compliant via low-code configuration" and you'd like to know what that means.

</td>
<td valign="top">

### 🤖 `ai-wash`
```
/waffleworks:ai-wash [real] <the product or feature>
```
Relaunches any feature as agentic, AI-native and autonomous: a new name, a launch post with a CEO quote about an inflection point, every if-statement retold as a reasoning engine, and a 40% AI tier. Then measures the **actual AI content** and says what it really does. `real` writes honest copy about where AI is (and isn't) used.

**When to reach for it:** the board wants an AI story by Thursday, a vendor just called their search box "agentic", or you need to know how much AI is in the AI.

</td>
</tr>
<tr>
<td valign="top">

### 🐌 `sorry-for-the-delay`
```
/waffleworks:sorry-for-the-delay [real] <how late, what about>
```
The reverse of `per-my-last-email`: replies to the email you ignored, from 🟢 *Fashionably late* to ⚫ *Geological*. Three versions (the classic, the pivot that makes the delay their problem, and the bold one that pretends it's same-day), then an excuse audit. Vague-true excuses only: no invented illnesses or outages. `real` writes a short, honest reply.

**When to reach for it:** it's been sitting there, bold, for three weeks, and every day makes it harder to answer.

</td>
<td valign="top">

### 💸 `meeting-cost`
```
/waffleworks:meeting-cost [week] <the invite, or who, how long, how often>
```
Prints a till receipt for a meeting: every attendee costed by grade (assumed rates, never payroll) for the meeting, the prep and the time it takes to refocus, annualised if it recurs, with the email that could have replaced it and the flat whites it could have bought. Then costs the cheapest fix. `week` costs your week from a connected calendar, read only.

**When to reach for it:** the weekly sync has twelve people and no decisions, or you need a number for "this could have been an email".

</td>
</tr>
<tr>
<td valign="top">

### 📐 `two-by-two`
```
/waffleworks:two-by-two [real] <the decision, options or backlog>
```
Turns any decision into a consultant's 2x2: two strategic-sounding axes, four named quadrants, every option plotted, and a *so what* for the exec summary. Draws a slide-ready SVG and a text version for chat. Then says what the matrix actually says and how the axes were chosen. `real` builds an honest impact-versus-effort matrix with a reason for every score.

**When to reach for it:** the team can't pick a lunch spot, the backlog needs to look like a strategy, or a decision needs a framework so nobody has to own it.

</td>
<td valign="top">

### 🧇 `waffle-index`
```
/waffleworks:waffle-index [compare|ci] <text or files>
```
Scores writing on the **Waffle Index**: buzzwords per 100 words, with hedges and passive voice at half weight, plus a fog index, a plain-English swap for every buzzword and the sentence to fix first. `compare` scores a before and after. `ci` sets up a check that fails the build when your docs get too waffly.

**When to reach for it:** you want to know how corporate an email really is, whether `/decode` helped, or how to keep "synergy" out of your README for good.

</td>
</tr>
<tr>
<td valign="top">

### 🧾 `invoice`
```
/waffleworks:invoice
```
Sends the bill for the [synergy tax](#-the-synergy-tax): an itemised invoice of every buzzword used this session at 10p each, plus VAT, with your current job title and how many buzzwords until your next promotion. In Claude Code it reads the hook's ledger; elsewhere it audits the conversation and marks it as an estimate.

**When to reach for it:** the session has been suspiciously strategic, you want to know if you've made VP yet, or you need a receipt for your expenses (it won't be accepted).

</td>
<td valign="top"></td>
</tr>
</table>

The commands above are for Claude Code. In VS Code use the same `/waffleworks:<skill>`; in Copilot CLI ask for the skill by name. Claude and Copilot also pick these skills up automatically when you ask for one of these things in plain language, which is the last plain language you'll see for a while.

## 💼 The synergy tax

The plugin also ships one hook for Claude Code. After every reply, the **synergy tax** counts the corporate buzzwords Claude just used, bills you 10p for each one and keeps a running total for the session:

```
💼 Synergy tax: 4 buzzwords × 10p = 40p (leverage ×2, circle back, north star) · session: 17 words, £1.70 owed
```

Run enough jargon through it and you get promoted: Senior Manager at 10 words, Director of Alignment at 25, VP at 50 and Chief Synergy Officer at 100. Plain English is tax-free, so it stays quiet when there's nothing to bill, and code blocks are never taxed. It only shows you a message: it doesn't change anything Claude says or does.

It keeps an itemised ledger, too. When you want the bill, run `/waffleworks:invoice`:

| Item | Qty | Unit price | Amount |
|---|---:|---:|---:|
| leverage | 9 | 10p | 90p |
| stakeholders | 7 | 10p | 70p |
| circle back | 5 | 10p | 50p |
| … | | | |
| | | **Subtotal** | £3.70 |
| | | **VAT @ 20%** | 74p |
| | | **Total due** | **£4.44** |

**Rank:** Director of Alignment. 13 more buzzwords to VP, Synergy. Payment terms: net 30, or on promotion, whichever comes first.

It needs Node.js on your `PATH`. To turn it off, set `WAFFLEWORKS_SYNERGY_TAX=off` in your shell or in the `env` section of your Claude Code `settings.json`:

```json
{ "env": { "WAFFLEWORKS_SYNERGY_TAX": "off" } }
```

The hook is Claude Code only. Copilot CLI, VS Code and plain-skill installs get the skills without it, and `invoice` still works there: it audits the conversation itself and marks the bill as an estimate.

## 📦 Install

| Where | How long | Jump |
| --- | --- | --- |
| <img src="https://img.shields.io/badge/-One--line%20installer-ff7ab6" alt="One-line installer"> | 1 command | [One-line installer](#-one-line-installer) |
| <img src="https://img.shields.io/badge/-Claude%20Code-D97757?logo=anthropic&logoColor=white" alt="Claude Code"> | 2 commands | [Claude Code](#-claude-code) |
| <img src="https://img.shields.io/badge/-Copilot%20CLI-000000?logo=githubcopilot&logoColor=white" alt="Copilot CLI"> | 2 commands | [Copilot CLI](#-github-copilot-cli) |
| <img src="https://img.shields.io/badge/-VS%20Code-007ACC?logo=visualstudiocode&logoColor=white" alt="VS Code"> | 1 setting + 1 click, or 1 `.vsix` | [VS Code](#-vs-code-github-copilot) |
| <img src="https://img.shields.io/badge/-Any%20Agent%20Skills%20agent-555555" alt="Any agent"> | 1 command (`npx skills`) or 1 copy | [Plain skills](#-plain-skills) |

### ⚡ One-line installer

Finds Claude Code (`claude`) and GitHub Copilot CLI (`copilot`) and installs the plugin into each, using the same marketplace commands as the sections below. VS Code picks up plugins installed with Copilot CLI, so that's covered too.

**macOS / Linux** (in Terminal):

```bash
curl -fsSL https://raw.githubusercontent.com/andrew44/waffleworks/main/install.sh | sh
```

**Windows** (in PowerShell):

```powershell
irm https://raw.githubusercontent.com/andrew44/waffleworks/main/install.ps1 | iex
```

Then restart Claude Code or Copilot CLI. It's safe to run again: it updates what's there. Want to look before you run? Read [install.sh](install.sh) and [install.ps1](install.ps1).

**No Claude Code or Copilot CLI yet?** Install [Claude Code](https://code.claude.com/docs/en/setup) or [GitHub Copilot CLI](https://docs.github.com/en/copilot/how-tos/use-copilot-agents/use-copilot-cli) first, then run the line again.

<details>
<summary><b>Options</b></summary>

On macOS / Linux, add options after `sh -s --`, e.g. `curl -fsSL …/install.sh | sh -s -- --skills`. On Windows, set them first with `$env:WAFFLEWORKS_ARGS = "--skills"`, or download the script and run `.\install.ps1 --skills`.

| Option | What it does |
| --- | --- |
| `--skills` | Copy the [plain skill](#-plain-skills) folders into `~/.claude/skills` and/or `~/.copilot/skills` instead of installing the plugin. Skills have no `waffleworks:` prefix this way, e.g. `/hr` |
| `--skills-dir <folder>` | Copy the plain skills into any folder, for any other Agent Skills agent (implies `--skills`) |
| `--scope user\|project\|local` | Claude Code plugin scope (default `user`). `project` writes `.claude/settings.json` in the current folder, as in [Install for a whole team](#-claude-code) |
| `--no-claude`, `--no-copilot` | Leave that assistant alone |
| `--uninstall` | Remove the plugin (or, with `--skills`, only the skill folders the installer copied) |

To install from a fork, branch or tag, set `WAFFLEWORKS_REPO=your-org/waffleworks` or `WAFFLEWORKS_REF=<branch>`. To install from a local checkout, set `WAFFLEWORKS_SRC=./waffleworks`.

The installer doesn't install Node.js. Only `consultant`, `bingo`, `meeting-cost`, `two-by-two` and `waffle-index` use it (see [Dependencies](#-dependencies)); it tells you if yours is missing or too old.

</details>

### 🟠 Claude Code

You need [Claude Code](https://code.claude.com) with plugin support. Most skills need nothing else; `consultant`, `bingo`, `meeting-cost`, `two-by-two` and `waffle-index` use Node.js 20 or later for their scripts (see [Dependencies](#-dependencies)).

**1. Add the marketplace.** This repository is its own plugin marketplace. Inside Claude Code, run:

```
/plugin marketplace add andrew44/waffleworks
```

Or from your shell:

```bash
claude plugin marketplace add andrew44/waffleworks
```

To try an unmerged branch, add `#<branch>` to the end, e.g. `andrew44/waffleworks#claude/eager-franklin-l98k2z`.

**2. Install the plugin.**

```
/plugin install waffleworks@waffleworks
```

Or from your shell: `claude plugin install waffleworks@waffleworks`. You can also run `/plugin` on its own and pick **waffleworks** from the menu. Restart Claude Code (or start a new session) afterwards.

**3. Check it worked.** Type `/waffleworks:` and the forty-four skills should be listed, or run `claude plugin details waffleworks@waffleworks`, which should report `Skills (44)`.

<details>
<summary><b>Install for a whole team</b></summary>

Run the two commands with `--scope project` from inside your project:

```bash
claude plugin marketplace add andrew44/waffleworks --scope project
claude plugin install waffleworks@waffleworks --scope project
```

That writes the following to `.claude/settings.json`. Commit it, and teammates are prompted to install the plugin when they trust the project folder:

```json
{
  "extraKnownMarketplaces": {
    "waffleworks": {
      "source": { "source": "github", "repo": "andrew44/waffleworks" }
    }
  },
  "enabledPlugins": {
    "waffleworks@waffleworks": true
  }
}
```

Use `--scope local` instead to install for yourself in one project only, without committing anything. VS Code reads this file too.

</details>

<details>
<summary><b>Install from a local checkout</b></summary>

```bash
git clone https://github.com/andrew44/waffleworks.git
claude plugin marketplace add ./waffleworks
claude plugin install waffleworks@waffleworks
```

Or load it for one session without installing anything: `claude --plugin-dir ./waffleworks`.

</details>

<details>
<summary><b>Update or remove</b></summary>

```bash
claude plugin marketplace update waffleworks      # fetch the latest version
claude plugin update waffleworks@waffleworks     # then restart Claude Code
claude plugin uninstall waffleworks@waffleworks
```

</details>

### ⚫ GitHub Copilot CLI

Copilot CLI reads this repository's `.claude-plugin/` manifests, so the same marketplace works. From your shell:

```bash
copilot plugin marketplace add andrew44/waffleworks
copilot plugin install waffleworks@waffleworks
```

Or inside a Copilot CLI session: `/plugin marketplace add andrew44/waffleworks`, then `/plugin install waffleworks@waffleworks`.

You can also skip the marketplace and install straight from the repository: `copilot plugin install andrew44/waffleworks` (or `copilot plugin install ./waffleworks` from a local checkout).

Check it worked with `copilot plugin list`, or `/skills list` inside a session. Then ask for a skill by name, e.g. `Use the /linkedin skill on: fixed the printer`.

<details>
<summary><b>Update or remove</b></summary>

```bash
copilot plugin marketplace update waffleworks
copilot plugin update waffleworks
copilot plugin uninstall waffleworks
```

</details>

### 🔵 VS Code (GitHub Copilot)

Agent plugins in VS Code are a preview feature. Turn them on and add this repository as a marketplace in your user `settings.json`:

```json
{
  "chat.plugins.enabled": true,
  "chat.plugins.marketplaces": ["andrew44/waffleworks"]
}
```

Then run **Chat: Open Customizations** from the Command Palette, choose **Plugins** > **Browse Marketplace**, and install **waffleworks**. To install without a marketplace, run **Chat: Install Plugin from Source** and enter `https://github.com/andrew44/waffleworks`.

VS Code also picks up plugins you installed with Copilot CLI, so if you've done the CLI install above there's nothing more to do.

#### VS Code extension (.vsix)

Prefer a normal extension, or can't turn on preview plugins? The skills also ship as a VS Code extension that adds them to Copilot Chat. You need VS Code 1.108 or later with GitHub Copilot.

1. Download `waffleworks-<version>.vsix` from the [latest release](https://github.com/andrew44/waffleworks/releases/latest). (Every build on `main` is also saved as a **waffleworks-vsix** artifact on the [Actions](https://github.com/andrew44/waffleworks/actions/workflows/vsix.yml) page.)
2. Install it with either:
   - **Extensions** view > **⋯** menu > **Install from VSIX…** and pick the file, or
   - from your shell: `code --install-extension waffleworks-<version>.vsix`
3. Reload VS Code. In Copilot Chat (agent mode), type `/` to see the skills.

To build it yourself from a checkout, run `npm run vsix`. The file lands in `dist/`. Update by installing a newer `.vsix` over the top, and uninstall from the Extensions view like any other extension. Use either the extension or the plugin, not both, or every skill shows up twice.

In Copilot Chat (agent mode), type `/` to see the skills. Plugin skills are prefixed with the plugin name, e.g. `/waffleworks:hr this is shit`. Copilot also loads them automatically when you ask for one of these things in plain language.

For a whole team, the `.claude/settings.json` shown under [Install for a whole team](#-claude-code) is read by VS Code too.

### 📂 Plain skills

Any agent that supports [Agent Skills](https://agentskills.io) (`SKILL.md` folders) can use the skills without the plugin system.

#### With `npx skills`

The [`skills`](https://github.com/vercel-labs/skills) CLI installs them into Claude Code, Copilot, Cursor, Codex, Gemini CLI and dozens of other agents. You need Node.js. From your shell:

```bash
npx skills add andrew44/waffleworks --skill '*'
```

It asks which agents to install to and whether to install for this project or for you (global). To skip the questions:

```bash
npx skills add andrew44/waffleworks --skill '*' -g -a claude-code -a github-copilot -y
```

| Flag | What it does |
| --- | --- |
| `--skill '*'` | All forty-four skills. Keep them together: `px` reads `../hr/SKILL.md` and `out-of-office` reads `../ooo/SKILL.md` |
| `-g` | Install for you, in every project (otherwise just this project) |
| `-a <agent>` | Which agents, e.g. `claude-code`, `github-copilot`, `cursor`, `codex`, `gemini-cli`. `-a '*'` for every one it supports |
| `--copy` | Copy the files instead of symlinking them |
| `--list` | Just show the skills, without installing anything |

Update with `npx skills update`, and remove with `npx skills remove`, then pick the waffleworks skills (`--all` removes every skill you have, not just these). See what's installed with `npx skills list`.

#### By hand

Copy the folders under `skills/` into a skills directory (or let the [one-line installer](#-one-line-installer) do it with `--skills`):

| Agent | Project | Personal |
| --- | --- | --- |
| GitHub Copilot (CLI and VS Code) | `.github/skills/` | `~/.copilot/skills/` |
| Claude Code | `.claude/skills/` | `~/.claude/skills/` |

```bash
git clone https://github.com/andrew44/waffleworks.git
mkdir -p ~/.copilot/skills
cp -R waffleworks/skills/* ~/.copilot/skills/
```

Copy all forty-four folders: `px` reads `../hr/SKILL.md` and `out-of-office` reads `../ooo/SKILL.md`. Skills installed this way have no `waffleworks:` prefix, e.g. `/hr`.

## 🧩 Dependencies

Most of the skills are plain instructions and need nothing beyond Claude Code, Copilot CLI or VS Code. Only the ones below need anything else.

| Skill | Needs | Optional | Without it |
| --- | --- | --- | --- |
| `consultant` | **Node.js 20+** and npm, plus network access to npm on first use | **LibreOffice** (`soffice`), to recalculate the model and render documents for checking | It can't build the .docx, .pptx or .xlsx files |
| `bingo` | **Node.js 20+** (no npm packages: the PDF writer is built in) | A modern browser for the HTML version (Chrome, Edge, Firefox or Safari); internet access for its Google Fonts | No PDF or HTML; it makes the cards as Markdown tables in chat. Offline, the HTML uses system fonts |
| `standup` | Read access to at least one of: the local git repo, the `gh` CLI or a GitHub connector, a Teams or Slack connector, or a Jira, Linear, Azure DevOps, Asana, Trello or Shortcut connector | A calendar connector, for context | It asks you to paste your notes, commits or tickets instead |
| `invoice` | Nothing | **Claude Code** with the synergy-tax hook on, and **Node.js 20+**, for an exact itemised bill from the hook's ledger | It audits the conversation itself and marks the bill as an estimate |
| `workshop` | Nothing | A Google Calendar, Outlook or Microsoft 365 calendar connector or MCP server, to add the event directly (always after you confirm) | It saves an `.ics` file for you to open, plus text to paste into any calendar |
| `waffle-index` | Nothing | **Node.js 20+** (no npm packages), for an exact, repeatable score | It estimates the score itself and marks it as an estimate |
| `meeting-cost` | Nothing | **Node.js 20+** (no npm packages), for an exact receipt; a calendar connector, for `week` mode (read only) | It works the receipt out itself and marks it as an estimate; without a calendar, `week` asks you to paste your week |
| `two-by-two` | Nothing | **Node.js 20+** (no npm packages), for the SVG; a browser to open it | It draws the text version itself, without the SVG |

Every other skill (`add-waffle`, `ai-wash`, `apology`, `backronym`, `business-case`, `commit`, `could-have-been-an-email`, `decode`, `farewell`, `great-question`, `hr`, `jira`, `job-ad`, `kudos`, `linkedin`, `minutes`, `mission-statement`, `offsite`, `okr`, `ooo`, `out-of-office`, `per-my-last-email`, `pip`, `pivot`, `postmortem`, `px`, `raci`, `reorg`, `reply-all`, `retro`, `rfp`, `roadmap`, `self-review`, `sorry-for-the-delay`, `thursdayitus`, `watermelon`) has no dependencies.

<details>
<summary><b>consultant: packages and versions</b></summary>

The document builders are TypeScript scripts run with Node via `tsx`. The skill installs these into its own folder (`skills/consultant/node_modules`) with `npm ci` the first time it builds a file, using the pinned versions in `skills/consultant/package-lock.json`:

| Package | Version | Used for |
| --- | --- | --- |
| [`docx`](https://www.npmjs.com/package/docx) | 9.5.1 | scoping document, proposal, SoW (.docx) |
| [`pptxgenjs`](https://www.npmjs.com/package/pptxgenjs) | 4.0.1 | executive deck (.pptx) |
| [`exceljs`](https://www.npmjs.com/package/exceljs) | 4.4.0 | financial model, charter & tracker (.xlsx) |
| [`tsx`](https://www.npmjs.com/package/tsx) | 4.20.3 | runs the TypeScript builders |
| [`typescript`](https://www.npmjs.com/package/typescript), [`@types/node`](https://www.npmjs.com/package/@types/node) | 5.8.3, 22.15.30 | type checking (development only) |

To install them ahead of time (for example on a machine that will be offline later), run `npm ci --prefix skills/consultant` from the plugin folder.

</details>

<details>
<summary><b>bingo: what each output needs</b></summary>

| Output | Needs |
| --- | --- |
| Greyscale PDF (`.pdf`) | Node 20+ only. It uses the PDF standard fonts, so nothing is embedded or downloaded. Characters outside Western European Latin print as `?` |
| On-screen page (`.html`) | Node 20+ to build it; any modern browser to open it. **Copy for Teams / Slack** uses the browser clipboard, and falls back to the older copy command where the clipboard API is blocked |
| Slack text (`.txt`) | Node 20+ only |
| Markdown (`.md`) | Node 20+, or nothing at all: without Node the skill writes the cards itself |

</details>

## 🛠 Developing

<details>
<summary><b>Layout</b></summary>

```
.claude-plugin/
  plugin.json        # plugin manifest (also read by Copilot CLI and VS Code)
  marketplace.json   # lets this repo be added as a plugin marketplace
assets/              # README artwork and the plugin icon
hooks/
  hooks.json         # Claude Code hooks: the synergy tax (Stop)
  synergy-tax.mjs    # counts buzzwords in each reply and bills 10p a word; its invoice mode prints the bill
install.sh           # one-line installer (macOS / Linux)
install.ps1          # one-line installer (Windows)
scripts/
  build-vsix.mjs     # npm run vsix: packages skills/ as a VS Code extension
tests/               # npm test
package.json         # test scripts only
skills/
  add-waffle/
  ai-wash/
  apology/
  backronym/
  bingo/
  business-case/
  commit/
  consultant/
  could-have-been-an-email/
  decode/
  farewell/
  great-question/
  hr/
  invoice/
  jira/
  job-ad/
  kudos/
  linkedin/
  meeting-cost/
  minutes/
  mission-statement/
  offsite/
  okr/
  ooo/
  out-of-office/
  per-my-last-email/
  pip/
  pivot/
  postmortem/
  px/
  raci/
  reorg/
  reply-all/
  retro/
  rfp/
  roadmap/
  self-review/
  sorry-for-the-delay/
  standup/
  thursdayitus/
  two-by-two/
  waffle-index/
  watermelon/
  workshop/
```

</details>

Edit skills under `skills/`. Each skill is a folder with a `SKILL.md` whose frontmatter `name` matches the folder name (VS Code requires this). Keep skills portable across Claude Code and Copilot:

- Refer to other files by path relative to the skill's folder (e.g. `../hr/SKILL.md`, `references/jargon.md`), never `.claude/skills/...`. `${CLAUDE_PLUGIN_ROOT}` is only filled in by Claude Code, so wherever you use it also say how to find the file relative to the skill.
- Copilot does not document `$ARGUMENTS`, so describe the input in words too ("the text the user typed after the skill name").

Copilot CLI and VS Code read the `.claude-plugin/` manifests, so there is no separate Copilot manifest to keep in sync.

Every merge into `main` is released automatically. If the version in `.claude-plugin/plugin.json` has already been released, GitHub Actions bumps the patch version (`plugin.json`, `marketplace.json` and the badge at the top of this README) and commits that to `main`. It then builds the `.vsix`, tags the commit `v<version>` and publishes a GitHub Release with the `.vsix` attached. You don't need to touch the version in a PR. For a minor or major release, set it in the PR with `node scripts/set-version.mjs minor` (or `major`, or an exact `x.y.z`) and CI releases that version as is.

### Tests

```bash
npm run setup   # installs the consultant builders' dependencies (once)
npm test
```

<details>
<summary><b>What the tests check</b></summary>

You need Node.js 20 or later (CI uses 22). `npm run setup` installs the consultant builders' packages; nothing else needs installing. The last CI step, `claude plugin validate .`, runs the Claude Code CLI through `npx`.

The tests use Node's built-in test runner and check that:

- the plugin and marketplace manifests are valid and their versions match;
- every skill has valid frontmatter, a name matching its folder, and no paths that break once installed;
- the README documents every skill and the Claude Code, Copilot CLI and VS Code install steps;
- skills that use `${CLAUDE_PLUGIN_ROOT}` or `$ARGUMENTS` also explain them for agents that don't substitute them;
- no `node_modules` or cache files are committed;
- the VS Code extension contributes every skill, with matching names, and leaves out `node_modules`;
- the synergy tax counts buzzwords (but not code or everyday coding words), keeps a per-session total and itemised ledger, can be turned off, and always exits quietly without blocking Claude;
- the invoice adds up (lines, subtotal, VAT and total), gives the right rank and next promotion, finds the session's ledger (or the newest one when the session id isn't filled in), and bills nothing when there's no ledger;
- the bingo builder makes the right number of cards, never repeats a card or a square, mixes in jargon, and escapes its HTML;
- the Waffle Index scores plain English and technical docs (code, URLs, "pivot table") at zero, counts overlapping phrases once, offers a plain swap for every buzzword, and fails a build with `--max`;
- the meeting-cost receipt adds up to the penny, annualises correctly, refuses unknown grades and currencies, and its rate table matches the skill's;
- the two-by-two renderer explains every problem with a spec, escapes its SVG, keeps labels apart, and plots every item in both the SVG and the text version;
- the examples in the `meeting-cost` and `two-by-two` skills are the scripts' real output;
- every consultant builder turns its example spec into a valid .docx, .pptx or .xlsx, the example model has no formula errors, every example passes the skill's jargon check, and the builders typecheck.

The consultant tests are skipped if `npm run setup` hasn't been run. `claude plugin validate .` runs Claude Code's own checks on the plugin. GitHub Actions runs both on every push and pull request.

</details>

---

<p align="center">
  <sub>Licensed under <a href="LICENSE">Apache 2.0</a>. No synergies were harmed in the making of this plugin.<br>An independent open-source project, not affiliated with or endorsed by any comedy show, podcast or performers of a similar name.<br>Let's take this offline. 🙏</sub>
</p>
