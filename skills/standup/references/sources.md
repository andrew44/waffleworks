# Where to look: gathering recipes

How to find the user's activity for the day being covered, source by
source. Tool names vary between agents and connectors, so these describe
**what** to ask for, with concrete examples where a common tool exists.
Use whatever equivalent you actually have, and skip any source that isn't
available.

Throughout, `DAY` is the date being covered (e.g. `2026-11-20`) and
`NEXT` is the day after (`2026-11-21`). For a range, `DAY` is the start and
`NEXT` the day after the end.

Everything here is **read only**. Never post, comment, react, transition,
assign, push or edit anything.

## Code: local git

Always available if the current folder is a git repository, and the best
source for "what did I actually build". Don't fetch, pull or check
anything out; just read.

```bash
git config user.email
git log --all --author="<email>" --since="DAY 00:00" --until="NEXT 04:00" \
  --date=local --format="%h %ad %D %s" --no-merges
git log --all --author="<email>" --since="DAY 00:00" --until="NEXT 04:00" \
  --merges --format="%h %ad %s"            # merges they did
git show --stat <sha>                       # for the drill-down
```

- `--all` catches work on branches that aren't merged yet. Note the branch
  name from `%D`: it often contains the ticket key (`feature/PAY-231-…`).
- Also try the user's name if the email finds nothing; people commit from
  more than one address.
- Ticket keys in commit messages and branch names (`PAY-231`, `#412`,
  `AB#1234`) are how you join commits to tickets and PRs in Step 4.
- If the user has other repositories checked out and asks for them, run
  the same in each. Don't go hunting through their disk uninvited.

## Code: GitHub

Use the GitHub MCP tools if connected, otherwise the `gh` CLI if it's
installed and logged in. Find the login first (`get_me`, or
`gh api user --jq .login`).

What to look for, as GitHub search queries (`@me` works in the `gh` CLI
and most search tools; otherwise use the login):

| What | Query |
|---|---|
| PRs they opened or updated | `is:pr author:@me updated:DAY..DAY` |
| PRs they merged | `is:pr is:merged author:@me merged:DAY..DAY` |
| PRs they reviewed | `is:pr reviewed-by:@me updated:DAY..DAY` |
| Issues they touched | `involves:@me updated:DAY..DAY` |
| Commits | `author:<login> committer-date:DAY..DAY` (commit search) |

With the CLI, for example:

```bash
gh search prs --author=@me --updated="DAY..DAY" --json number,title,state,repository,url
gh search prs --reviewed-by=@me --updated="DAY..DAY" --json number,title,repository,url
gh search commits --author=<login> --committer-date="DAY..DAY" --json sha,commit,repository
gh api user/events --paginate --jq '.[] | select(.created_at >= "DAY")'  # catch-all
```

`updated:` also matches PRs someone *else* touched that day, so check each
PR's own timeline (commits, reviews, comments by the user on `DAY`) before
claiming it. For CI, check the status of their open PRs: a red check is a
candidate blocker, a red-then-green one is a candidate "fixed the build".

GitLab and Bitbucket work the same way: their MCP tools or CLIs (`glab`)
can list merge requests by author, reviewer and date.

## Backlog

### Jira

JQL (via the Atlassian / Jira MCP tools or `jira` CLI):

```
assignee = currentUser() AND updated >= "DAY" AND updated < "NEXT"
issuekey IN updatedBy(currentUser(), "DAY", "NEXT")
reporter = currentUser() AND created >= "DAY" AND created < "NEXT"
```

`updatedBy()` is the best one: it catches every ticket the user changed,
whoever it's assigned to. If it isn't supported, use the first and third.
For each ticket, read the changelog and comments for `DAY` to see what the
user actually did: transitions (To Do → In Progress → In Review → Done),
comments, estimate changes, links. A ticket flagged, or moved to
"Blocked", is a candidate blocker.

### Linear

List issues assigned to, created by or updated by the user since `DAY`,
then read each issue's history for state changes and comments by the user
on `DAY`. Cycle and project names make good themes.

### Azure DevOps (Boards and Repos)

WIQL:

```sql
SELECT [System.Id], [System.Title], [System.State]
FROM WorkItems
WHERE [System.ChangedDate] >= 'DAY' AND [System.ChangedDate] < 'NEXT'
  AND ([System.AssignedTo] = @Me OR [System.ChangedBy] = @Me)
```

Check each work item's revisions to confirm the user made the changes.
For Repos, list pull requests created by or reviewed by the user and
pushes by the user on `DAY`. `AB#1234` in commit messages links commits to
work items.

### GitHub Issues and Projects

Covered by the GitHub queries above (`involves:@me`). For a Project board,
item status changes on `DAY` are progress.

### Asana, Trello, Shortcut, Monday, ClickUp

Same idea: tasks assigned to or completed by the user, or with the user's
comments, modified on `DAY`.

## Team chat

Chat shows the work that never reaches the code: answering questions,
unblocking people, decisions, firefighting. Only report the user's part.

### Microsoft Teams (Microsoft 365 connector)

- Search messages **sent by the user** on `DAY` across chats and channels
  (KQL-style: `from:me sent:DAY`, or the connector's own date and sender
  filters).
- Group by channel or chat and thread. A thread where the user asked a
  question and someone answered is one item; a thread where someone asked
  and the user answered is "unblocked X".
- Meetings the user joined (from the calendar, below) and their chat or
  recap give context, not standup items on their own.

### Slack

Slack search syntax (via the Slack MCP tools):

```
from:@me on:DAY
from:@me during:DAY        (some workspaces)
from:@me after:<DAY-1> before:<NEXT>
```

Then fetch the threads those messages belong to, for context. Skip
"thanks", "+1", emoji-only and social-channel messages unless they're all
there is.

### Google Chat

Messages from the user in spaces and DMs on `DAY`, grouped by space and
thread.

### Privacy in chat

- Never quote other people's messages, especially from DMs. Summarise:
  "helped Sam debug the staging deploy", not what Sam wrote.
- Don't surface anything that looks personal, HR-related or confidential
  (health, pay, performance, personal life). Leave it out silently.
- Private channels and DMs are fine to *read* for the user's own activity,
  but describe them vaguely in the output ("a DM thread", not the
  person's name) unless the work item obviously involves them.

## Calendar (optional context)

Google Calendar or Outlook via a connector: events on `DAY` the user
accepted. Use them to explain gaps ("mostly in workshops"), to name the
meeting a chat thread came from, and to suggest **Today** items from
today's calendar. Don't list every meeting; a standup isn't a timesheet.
Skip private or personal events.

## Nothing connected?

If the only thing available is the local repo, use it and say what's
missing. If nothing is available at all, ask the user for a quick brain
dump ("what did you get up to yesterday, roughly?") or to paste commits,
ticket keys or messages, then carry on from Step 4 with that.
