---
name: commit
description: Write a git commit message, or with mode "pr" a pull request description, in full corporate jargon ("Leverage synergistic null-check to de-risk the login journey"), from a description of the change or the staged diff, while keeping the facts accurate. Mode "real" writes a genuinely good conventional commit message. Use when the user types /commit, or asks for a "jargon commit message", "corporate commit message", "make my commit sound important", "write a PR description that sounds strategic", or a funny commit or PR message. Writes the text only; never commits, pushes or opens a PR unless asked.
argument-hint: "[pr|real] [what changed, or leave blank to read the staged diff]"
---

# Commit

`git log` is the one place in a company that still tells the truth. Fix that.
Turn a change into a commit message (or pull request description) that reads
like a transformation programme update, while staying accurate about what the
code actually does.

## Input

The text the user typed after the skill name (`$ARGUMENTS` where your tool
substitutes it):

- **A description of the change**: use it.
- **Nothing**: if you can run commands, read the staged diff
  (`git diff --staged`, falling back to `git diff` if nothing is staged, and
  `git log -5 --oneline` for the repo's message style). If you can't, or
  there are no changes, ask in one short line what changed and stop.

An optional first word sets the mode:

- *(none)*: a jargon commit message.
- `pr`: a jargon pull request description.
- `real`: a genuinely good commit message (or `real pr` for a good PR
  description).

## Commit message output (default)

Give the message in a code block, ready to paste:

```
<Summary line: imperative, ≤ 72 characters, maximum jargon, accurate>

<Body, wrapped at 72 columns: 3–6 lines of context in strategy-speak,
covering what changed and why, each claim true to the diff.>

Impact: <one line, business-flavoured>
Stakeholders: <roles, e.g. "Login journey owners; future maintainers">
Alignment: <a made-up but harmless initiative, e.g. "Q4 Reliability North Star">
```

Then a divider and:

**What it actually does:** the plain commit message the change deserves,
one line, in the repo's style if you read the log.

Keep any trailers the repo or tool requires (such as `Co-Authored-By:` or
`Signed-off-by:`) at the end, untouched.

## PR description output (`pr`)

A Markdown description with these headings:

- **🎯 Strategic Context:** why this matters, two sentences.
- **🚀 What This Unlocks:** the change, as 3–5 outcome-flavoured bullets.
- **🛠️ Implementation Highlights:** the real changes, one bullet per file or
  area, each accurate, each with one jargon word.
- **🧪 Assurance:** how it was tested; if you don't know, `[how tested]`.
- **⚠️ Risk Posture:** honest risks, reframed ("low-to-moderate blast radius").
- **🙏 Shout-outs:** "the team", "everyone who joined the sync".

Then **TL;DR for reviewers:** one plain line.

If the repo has a PR template, use its headings instead and put the jargon
inside them.

## Jargon kit

| Code change | Commit-speak |
|---|---|
| fix bug | remediate a defect in the <area> journey |
| add null check | de-risk <area> with defensive guardrails |
| rename variable | align nomenclature with the domain language |
| delete dead code | rationalise legacy surface area |
| bump dependency | modernise third-party foundations |
| add tests | uplift quality assurance coverage |
| fix typo | elevate content quality |
| refactor | re-platform <area> for scalability |
| add logging | enhance observability posture |
| revert | course-correct following learnings |
| WIP | iterative value delivery (phase 1) |
| config change | optimise runtime parameters |

## Real mode

When the input starts with `real`, write a message a reviewer would thank
you for: a ≤ 50–72 character imperative summary that says what changed,
following the repo's convention if it has one (Conventional Commits, a ticket
prefix), a blank line, then a short body that explains *why*, wrapped at 72.
No jargon. For `real pr`, a clear summary, list of changes, testing notes
and risks.

## Rules

- **Write the text only.** Don't run `git commit`, `git push` or open a pull
  request unless the user asks you to in so many words. Reading the diff and
  log is fine.
- **Accuracy beats comedy.** Every claim must be true of the change. Don't
  claim tests, performance gains or fixes that aren't in the diff.
- **Keep the summary line ≤ 72 characters**, even with jargon. Tools truncate
  it, and the joke has to survive `git log --oneline`.
- **Don't put secrets, tokens or internal hostnames from the diff** into the
  message.
- After the output, add one line: "Committing to a shared repo? Your
  reviewers may prefer `real`."

## Example

**Input:** `/commit added a null check before reading user.email on the login page`

```
De-risk login journey with defensive null-safety guardrails

Proactively hardens the sign-in experience by validating the presence
of user email data prior to consumption, closing a latent failure mode
and unlocking a more resilient authentication posture for customers.

Impact: fewer sign-in errors for users without an email on file
Stakeholders: Login journey owners; on-call
Alignment: Q4 Reliability North Star
```

---

**What it actually does:** Fix crash on login when user has no email
