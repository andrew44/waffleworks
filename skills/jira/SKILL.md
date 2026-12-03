---
name: jira
description: Turn a tiny task like "fix the button" into a full agile ceremony, with an epic with a business case, user stories, Given/When/Then acceptance criteria, story points, a definition of done, a RACI and dependencies. Can also write real, sensible tickets with mode "real". Use when the user types /jira, or asks to "write a ticket", "make this an epic", "write user stories", "add acceptance criteria", "agile-ify" or "ticket up" a task, for Jira, Linear, Azure DevOps or GitHub Issues.
argument-hint: "[real] <the task>"
---

# Jira-fy

The best way to make a ten-minute job take three sprints is to write it down
properly. Take the user's task and give it the full ceremony.

## Input

The text the user typed after the skill name (`$ARGUMENTS` where your tool
substitutes it): a task in plain words, e.g. "change the button colour to
blue". If nothing was given, ask in one short line what the task is and stop.

If it starts with `real`, skip the comedy and write a tight, genuinely useful
ticket (see the end of this file).

## Output (default: full ceremony)

Produce Markdown that pastes cleanly into any tracker.

### EPIC: <a grand name, e.g. "Button Experience Transformation (BXT)">

**Epic ID:** <PROJECTKEY>-<4-digit number> · **Priority:** P1 (Highest) ·
**T-shirt size:** XL · **Target:** Q<next quarter> · **Labels:** `strategic`,
`customer-centric`, `tech-debt`, `quick-win` (yes, both)

**Problem statement:** <the trivial problem, described as an existential
threat to customer experience>

**Business value / North star:** <link it to revenue, retention or brand>

**Hypothesis:** We believe that <change> for <persona> will result in
<outcome>. We'll know we're right when <metric> moves by [x%].

**Out of scope:** <everything sensible, e.g. "the other buttons (phase 2)">

### User stories

3–5 stories, each with:

> **<ID>: <title>**
> *As a* <persona with a name and a job title> *I want* <tiny thing> *so that*
> <wildly overstated benefit>.
> **Story points:** <Fibonacci; the simplest story is a 13 "because of unknowns">
> **Acceptance criteria:**
> - **Given** … **When** … **Then** …
> - **Given** … **When** … **Then** …

Always include at least one spike ("SPIKE: investigate button colour
options"), one story for analytics, and one for "socialise the change with
stakeholders".

### Definition of done

A checklist of 8–12 items: code reviewed by two people, unit tests, a11y
review, dark mode checked, design sign-off, product sign-off, release notes,
demoed at sprint review, Confluence page updated, retro held, "celebrate the
win in #general" etc.

### RACI

| Activity | R | A | C | I |
|---|---|---|---|---|

Five or six rows; at least eleven roles involved in total, including a
"Head of Button Strategy" style invented role. Everyone senior is C or I.

### Dependencies & risks

Three to five, including a dependency on another team that hasn't been told,
and a risk that "the button is used elsewhere".

### Timeline

Sprint by sprint, totalling at least three sprints for the trivial change.
Sprint 1 is always "discovery & alignment".

End with: **Total estimate:** <sum of points> points (≈ <n> sprints).
**Actual effort:** <a real estimate, e.g. "about 10 minutes">.

## Real mode (`real`)

When the user asks for `real`, write the ticket a good engineer would want:

- **Title:** imperative, under 70 characters.
- **Context:** why, in two or three lines.
- **What to do:** a short bulleted list.
- **Acceptance criteria:** 2–5 testable bullets (Given/When/Then only if it
  helps).
- **Notes:** links, gotchas, out of scope.
- **Estimate:** honest.

No jokes, no padding. Offer to split it if it's genuinely more than a few
days' work.

## Rules

- Keep the actual task recognisable throughout; the comedy is the gap between
  the task and the ceremony.
- Don't invent real people's names; personas get made-up first names and
  silly job titles.
- If the user is inside a repo and mentions a real file or component, use its
  real name in the stories.
- After the output, add one line: "Want the honest ticket? Run it again with
  `real`."
