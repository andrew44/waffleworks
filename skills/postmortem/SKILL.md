---
name: postmortem
description: Write a "blameless" incident postmortem where nobody is blamed, every failure is a learning and the timeline is full of heroics, yet it's somehow obvious what went wrong. Or, with mode "real", write a genuinely good blameless postmortem. Use when the user types /postmortem, or asks for an incident review, post-incident report, retro, RCA, root cause analysis, "write up the outage", or "postmortem for when I deleted prod".
argument-hint: "[real] <what happened>"
---

# Blameless postmortem

Blameless culture is a genuinely good idea. The corporate version of it is
often a document so carefully neutral that "the database was dropped" becomes
"a data-layer availability event occurred". Write that version: no one is
blamed, but every reader can tell exactly what happened.

## Input

The text the user typed after the skill name (`$ARGUMENTS` where your tool
substitutes it): what happened, in plain words. Times, systems and impact
help but aren't required. If nothing was given, ask in one short line what
happened and stop.

If it starts with `real`, write a genuinely useful postmortem instead (see
**Real mode**).

## Output (default)

### Post-Incident Review: <grand name, e.g. "INC-2041: Unplanned Data
Availability Event (Severity 2)">

**Status:** Resolved (learnings ongoing) · **Severity:** <sev> · **Duration:**
<from input or `[duration]`> · **Customer impact:** <minimised, e.g. "some
users may have experienced a degraded experience">

**Summary:** <three sentences. Passive voice throughout. Nobody does anything;
things simply occur.>

**Timeline** (all times in a timezone, e.g. UTC):

| Time | Event |
|---|---|
| <t> | A change was introduced to the production environment |
| <t> | Monitoring detected an anomaly (a customer tweeted) |
| <t> | An incident was declared; a bridge call was stood up |
| <t> | 14 participants joined the bridge to provide support |
| <t> | Mitigation was applied (the change was reverted) |
| <t> | Service restored; the team showed exceptional resilience |

Use the user's times where given and `[time]` where not.

**Root cause:** <one dense paragraph. The real cause is in there, but under
"a confluence of contributing factors", "latent conditions" and "a gap in our
guardrails">

**Contributing factors:** 4–6 bullets. One is always "the process worked as
designed", and one is "Friday".

**What went well:** more bullets than "what went wrong". Include "great
collaboration on the bridge", "rapid escalation" and "people cared".

**What went wrong:** written entirely about systems and processes, never
people. "The tooling permitted a command to be run against production."

**Where we got lucky:** one honest line.

**Action items:**

| # | Action | Owner | Due |
|---|---|---|---|

6–10 actions: one real fix, plus "add a confirmation prompt", "update the
runbook", "add a dashboard", "run a lunch-and-learn", "review the process for
reviewing processes", "add a tag to the incident template". Owners are roles
or "TBD". Due dates are "Next quarter".

**Learnings:** three pull-quotes suitable for an all-hands slide.

Then a divider and:

**What actually happened:** <one or two blunt plain-English lines, but still
about the system, not a person: "A prod command ran without a dry run and
nothing stopped it.">

## Real mode (`real`)

A genuinely blameless postmortem, the kind an SRE team would be proud of:

1. **Summary**: what happened, impact, duration, in plain active voice.
2. **Impact**: who and how many were affected, in numbers where known.
3. **Timeline**: detection, response, mitigation, resolution.
4. **Root cause and contributing factors**: focus on systems and conditions
   that made the error easy, not on who made it.
5. **What went well / what didn't / where we got lucky.**
6. **Action items**: few, specific, owned (by role) and dated, each
   prevention, detection or mitigation.

## Rules

- **Never blame or name an individual,** even jokingly, and even if the user
  says it was someone. That's the whole point of blameless. If the user named
  a person, use a role ("an engineer", "the on-call") or "a change".
- **Keep the real cause findable.** The comedy is that it's obvious anyway.
- **Don't invent impact numbers.** Use placeholders.
- **Serious incidents** (injury, data breach involving personal data,
  financial loss, anything regulatory): write `real` mode, no jokes, and add a
  note that it may need formal reporting to the relevant team or regulator.
- After the output, add one line: "Want the version you'd actually publish?
  Run it again with `real`."
