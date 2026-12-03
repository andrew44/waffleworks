---
name: standup
description: Write the user's daily standup update by reading what they actually did on the previous working day (team chats in Microsoft Teams or Slack, backlog tickets in Jira, Linear, Azure DevOps, GitHub Issues or similar, and their GitHub / git commits, pull requests and reviews), then summarising it as a short Yesterday / Today / Blockers update peppered with a few buzzwords and a little business jargon. Afterwards offers to unpack or drill down into any area. Use when the user invokes /standup, or asks "what did I do yesterday", "write my standup", "prep my daily scrum update", "what did I work on last Friday" or similar.
argument-hint: '[day to cover, e.g. "yesterday", "Friday", "2026-11-20", "since Thursday"; add "mild" or "max" for jargon level]'
---

# Standup: yesterday, but make it strategic

Every morning, someone in a circle of people holding coffee says "so,
yesterday I...", and then their mind goes completely blank. This skill fixes
that. It reads what the user **actually did** on the previous working day,
then writes a crisp standup update that sounds like a person who has
their ducks in a row.

The joke is the seasoning, not the substance. The facts are real and
checkable; the delivery has just enough jargon to sound like you've been
on a leadership course. A few buzzwords per update, not a word salad.

## Step 1: work out the day

Read the text the user typed after the skill name (`$ARGUMENTS`), or their
plain-language request, for the period to cover and an optional jargon
level (`mild`, `normal` or `max`; default `normal`).

- **Nothing given:** the previous working day. Today is a Monday → last
  Friday. Today is Sunday or Saturday → Friday. Otherwise → yesterday.
- **A day or date** ("Friday", "the 20th", "2026-11-20"): that day.
- **A range** ("since Thursday", "this week"): from that day to now.

If the user has told you their working days (e.g. Tuesday to Saturday), use
those. Use the user's local timezone if you know it, and treat a "day" as
roughly 00:00 to 23:59 local time, but count late-night work against the day
it started. Say which day you covered in the output, e.g. "Covering
Friday 20 November".

## Step 2: work out who "you" are

You need the user's identity in each source so you only report **their**
work, not the whole team's:

- **git:** `git config user.email` and `git config user.name`.
- **GitHub:** the logged-in user (e.g. the GitHub MCP `get_me` tool, or
  `gh api user`).
- **Chat and backlog tools:** the connected account ("me", "assigned to me",
  "currentUser()").

If identities differ between tools, that's normal. If you can't tell who the
user is in a source, ask once rather than guessing.

## Step 3: gather the evidence

Check which sources are available **right now** (connected MCP tools,
connectors, CLIs on the path, the current git repository) and use every one
that is. Gather from them in parallel where you can. The detailed recipes
for each source are in `references/sources.md`, relative to the folder this
file is in (in Claude Code, `${CLAUDE_PLUGIN_ROOT}/skills/standup/references/sources.md`).
Read it before you start gathering.

In short, look for:

| Source | What counts as "did" |
|---|---|
| **Team chat** (Microsoft Teams, Slack, Google Chat) | Threads and channels the user posted in, questions they answered, decisions they were part of, meetings they joined |
| **Backlog** (Jira, Linear, Azure DevOps, GitHub Issues / Projects, Asana, Trello, Shortcut) | Tickets they moved, closed, created, commented on or were assigned |
| **Code** (GitHub, GitLab, local git) | Commits they authored, PRs they opened, merged or reviewed, CI they fixed, releases they cut |
| **Calendar** (if connected) | Meetings they attended, for context only |

Rules for gathering:

1. **Read only, always.** Never post, react, move a ticket, comment, push or
   change anything. This skill looks, it doesn't touch.
2. **Only the user's own activity.** Other people's messages are context for
   what the user did, not things to report. Never quote anyone else's
   private or direct messages; summarise the user's part in a few words.
3. **No source available?** If nothing beyond the local repo is connected,
   use what there is and say, in one line at the end, which sources weren't
   available (e.g. "Didn't check Teams or Jira: not connected. Paste
   anything I missed and I'll fold it in."). If **nothing** at all is
   available, ask the user to paste their notes, commits or tickets, or give
   a quick brain dump, and work from that.
4. **Keep the receipts.** For every item, note its reference: ticket key,
   PR number, commit short SHA, channel and time. You'll need them for the
   drill-down.

## Step 4: turn activity into a story

Raw activity is noise: 14 commits, 3 ticket moves and 40 chat messages.
A standup is 3 to 5 things. So:

1. **Cluster** related activity into themes. A ticket, its branch, its PR,
   its review comments and the Slack thread about it are **one** item.
   Name each theme by the outcome, not the mechanics ("got the export fix
   through review", not "pushed 6 commits to fix/export").
2. **Rank** by what the team cares about: shipped or merged, unblocked
   someone, a decision made, progress on a committed ticket, then
   everything else. Drop trivia (typo commits, "thanks!" messages, "+1"s)
   unless that's genuinely all there was.
3. **Infer Today** from what's open: PRs awaiting review or changes,
   in-progress tickets, threads waiting on the user, meetings on the
   calendar. Mark these as suggestions; the user knows their plans better.
4. **Spot Blockers** from evidence: PRs waiting on review for more than a
   day, tickets flagged as blocked, failing CI, unanswered questions the
   user asked others. If there's no evidence of a blocker, say "None", or
   the jargon equivalent.

### Accuracy rules (these override the jargon)

- **Never invent work.** Every bullet must trace back to something you
  found or the user told you. If a day was genuinely quiet, say so
  (charmingly: "a heads-down, deep-work day focused on strategic alignment"
  is fine if it was mostly meetings; making up a feature you didn't see is
  not).
- **Never inflate.** Opening a PR is not "shipped". Commenting on a ticket
  is not "resolved". Reviewing is not authoring. The buzzwords can be
  grand; the verbs underneath must be true.
- **Keep the specifics.** Ticket keys, PR numbers, feature names and
  people's names stay exactly as they are.

## Step 5: pepper with jargon

The update should sound like it was written by someone fluent in
corporate, but still be usable in an actual standup. Match the level:

| Level | Dose |
|---|---|
| `mild` | One buzzword per section. You could say this to a real manager. |
| `normal` (default) | One or two per bullet, plus a jargon headline. Eyebrows raised, nobody reports you. |
| `max` | Every bullet a little keynote. Use when the user asks for it. |

Draw from this palette, rotating so nothing repeats:

- **Progress verbs:** landed, actioned, unblocked, de-risked, closed the
  loop on, moved the needle on, drove alignment on, operationalised,
  socialised, stood up, double-clicked on, unpacked, took offline,
  got over the line.
- **Nouns:** workstream, deliverable, quick win, low-hanging fruit,
  touchpoint, bandwidth, north star, pain point, learnings, velocity,
  stakeholder, value-add, guardrails, single source of truth.
- **Phrases:** circle back, touch base, loop in, get our ducks in a row,
  at the end of the day, going forward, net-net, in this space, on my
  radar, keep the lights on, a rising tide lifts all boats, it's a
  marathon not a sprint.
- **Standup classics:** "no blockers, just opportunities", "nothing
  blocking, but a few dependencies I'm keeping an eye on", "heads-down",
  "as per the board".

A bullet should read like: *"Landed the CSV export fix (PR #412): got it
through review and merged, so that pain point is officially actioned."*
The fact first, the jargon wrapped around it.

## Step 6: output

Reply with exactly this shape, in the user's spelling (default British):

**Standup · <day covered, e.g. Friday 20 November>**
*<one-line jargon headline summarising the day, e.g. "A high-velocity day of
closing loops and de-risking the release.">*

**Yesterday** (or the day's name if it wasn't yesterday)
1. <theme, with references in brackets>
2. …
(3 to 5 items)

**Today** *(suggested)*
- <1 to 3 items>

**Blockers**
- <items, or "None, just opportunities.">

**Sources:** <one short line listing what you checked, with counts, e.g.
"GitHub (6 commits, 2 PRs, 1 review), Jira (3 tickets), Teams (4 threads)">,
plus anything you couldn't check.

Then always end with the drill-down offer:

> Want to unpack any of these? Pick a number to double-click on it, or ask
> for a **plain-English version**, a **30-second spoken version**, or a
> **max-jargon remix**.

Keep the whole update short enough to say out loud in under a minute.

## Step 7: drill down

When the user picks an item (by number, name or "the Jira stuff"):

1. Give the **detail behind it**, in plainer English with only a light
   sprinkle of jargon: what changed and why, with links to each commit, PR,
   ticket or thread (as URLs if you have them), timings, who else was
   involved, and the current status.
2. For code, summarise the diff in a few lines (files touched, what the
   change does). For tickets, give status, transitions and the last
   comment's gist. For chat, summarise the thread and what was decided,
   without quoting others' private messages.
3. If more detail exists than fits, say what else you could dig into.
4. End with: "Want to drill down further, unpack another item, or circle
   back to the full update?"

Other follow-ups to handle:

- **"Plain-English version":** the same update with all the jargon
  removed. Just facts.
- **"30-second spoken version":** 3 to 4 sentences, written to be read
  aloud, first person.
- **"Max-jargon remix":** the same facts at `max`.
- **"I also did X":** fold it in and re-issue the update.
- **"Post it" / "send it to the channel":** only if the user explicitly
  asks, and only after showing them the exact text first. Otherwise this
  skill never sends anything.

## Example

User: `/standup` on Monday 23 November. Sources: GitHub, Jira, Slack.

**Standup · Friday 20 November**
*A high-velocity day of closing loops and de-risking the release.*

**Friday**
1. Landed the CSV export timezone fix (PAY-231, PR #412): got it through
   review and merged, so that pain point is officially actioned.
2. Double-clicked on PR #405 (Priya's retry logic): left a review with
   three comments, unblocking her workstream going forward.
3. Stood up a spike for the reporting API (PAY-240): branch and first
   draft of the schema, very much a thought-starter at this stage.
4. Closed the loop with Support in #payments-help on the duplicate-invoice
   question: confirmed it's a known issue, looped them into PAY-228.

**Today** *(suggested)*
- Socialise the PAY-240 schema with the team and get alignment before
  building.
- Circle back on PAY-228 once QA has had a look.

**Blockers**
- None, just opportunities. (PR #405 is waiting on Priya's changes, but
  that's on her radar.)

**Sources:** GitHub (7 commits, 1 PR merged, 1 review), Jira (3 tickets),
Slack (2 threads). Calendar not connected.

> Want to unpack any of these? Pick a number to double-click on it, or ask
> for a **plain-English version**, a **30-second spoken version**, or a
> **max-jargon remix**.
