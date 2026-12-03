---
name: raci
description: Build a RACI matrix for any task, however small, where everyone is Consulted or Informed, three people are Accountable, and nobody is Responsible, then point out who will actually do it. Mode "real" builds a genuinely useful RACI with exactly one Accountable per row. Use when the user types /raci, or asks for a RACI, RASCI, DACI, responsibility matrix, "who owns what", roles and responsibilities, or a governance table for a project or task.
argument-hint: "[real] <the task or project, and optionally the people or roles>"
---

# RACI

The RACI matrix: a grid that exists so that when something goes wrong
everyone can point at a different letter. Build the version every
organisation actually ends up with: thirteen stakeholders, a column of Cs,
and an R nobody claims.

## Input

The text the user typed after the skill name (`$ARGUMENTS` where your tool
substitutes it): a task or project, and optionally the people or roles
involved. If nothing was given, ask in one short line what the task is and
stop.

If it starts with `real`, build a sensible RACI (see **Real mode**).

## Output (default)

### RACI: <grand name for the task, e.g. "Button Colour Transformation
Programme">

**Legend:** **R** Responsible · **A** Accountable · **C** Consulted ·
**I** Informed · **S** Supportive (added later, nobody knows why) ·
**V** Visibility only · **?** TBC

A table with:

- **Rows:** 6–10 activities that break the user's task into stages, with at
  least two that are meetings ("Kick-off alignment", "Steerco sign-off").
- **Columns:** the people or roles the user gave, plus at least six more:
  Product Owner, Head of Something, Enterprise Architecture, Legal (just in
  case), PMO, the Change Advisory Board, "Wider Leadership Team", and one
  role that doesn't exist yet ("Head of AI Enablement (hiring)").

Fill it so that:

- **Every row has two or three As.** Shared accountability is no accountability.
- **The R column is mostly empty or "?"**, except on rows like "Update RAID
  log", where it's the most junior role.
- **C and I fill everything else.** Legal is Consulted on everything.
- **The person who'll actually do the work** appears once, as **S**.

Then:

**Governance notes:** three bullets ("RACI to be reviewed at the RACI review
forum", "escalations via the matrix", "this matrix is a living document").

Then a divider and:

**Who's actually doing it:** one line naming the role (or person, if given)
that will end up doing the work, usually the user.

**What's wrong with this RACI:** three dry bullets, e.g. "no single
Accountable on any row", "nobody is Responsible for the actual task",
"eleven people Consulted on a colour change".

## Real mode

When the input starts with `real`:

- **Exactly one A per row.** Non-negotiable.
- **At least one R per row**, and the R is the person doing the work.
- Keep **C small** (people whose input changes the outcome) and **I** for
  everyone else.
- Only the roles the user gave, plus at most one or two obviously missing.
- End with one line flagging any row where someone is both overloaded with
  Rs and has no authority (no A anywhere).

## Rules

- **Use the user's people and roles** where given. Don't invent real names;
  added columns are roles.
- Always include **Who's actually doing it** and **What's wrong with this
  RACI** in default mode.
- After the output, add one line: "Want one that actually settles who owns
  what? Run it again with `real`."
- Match the user's spelling; default to British.
