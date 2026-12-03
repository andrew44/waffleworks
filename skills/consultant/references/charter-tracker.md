# Project Charter and Status Tracker

**Job of the document:** keep the engagement on schedule. The charter fixes
*why, what, who, and when* at kick-off; the tracker is reviewed every week to
show progress, open risks, issues, and decisions.

Write a JSON spec and build with `scripts/build-tracker.ts` (see
`examples/tracker.json`). Output is one `.xlsx` workbook. If the user also
wants a narrative charter document, write it in Markdown and build with
`scripts/build-doc.ts`.

**Register: oodles of corporate jargon** (see `references/jargon.md`). Charter purpose, scope, governance, roles, RAID descriptions and
mitigations, weekly headlines and updates, actions, and decisions are
buzzword-dense. Dates, owners, statuses, and scores stay plain.
Run `scripts/buzz-check.ts` on the spec before building.


## Sheets produced

| Sheet | Contents |
|---|---|
| **Dashboard** | Overall RAG, % milestones complete, open risks by severity, overdue actions, latest status headline — all live formulas |
| **Charter** | Purpose, objectives & success measures, scope in / out, sponsor, key dates, budget, governance, assumptions, constraints |
| **Team & RACI** | People, roles, responsibilities, time commitment; RACI matrix of deliverables × people |
| **Milestones** | ID, milestone / deliverable, owner, planned date, forecast date, status (dropdown), % complete, slip days (formula), RAG (conditional format) |
| **RAID** | Risks, Assumptions, Issues, Dependencies: type, description, owner, likelihood (1–5), impact (1–5), score (formula), mitigation, status, due date |
| **Weekly Status** | One row per week: overall / scope / schedule / budget RAG, accomplishments, next week, blockers, decisions needed |
| **Actions & Decisions** | Action log with owner, due date, status, overdue flag (formula); decision log with date, decision, made by |

## Charter content checklist

- **Purpose** (one sentence): why the project exists, in business terms.
- **Objectives & success measures**: same as the SOW/proposal.
- **Scope**: in / out lists copied from the SOW.
- **Milestones**: copied from the SOW with planned dates.
- **Team**: sponsor, project lead, client lead, workstream leads.
- **Governance**: weekly status cadence, steering committee frequency,
  escalation path, decision rights.
- **Budget**: fee and expenses envelope.
- **Initial RAID**: at least the top 5 risks with owners and mitigations.

## Status discipline

- RAG definitions (put them on the Dashboard): **Green** on track; **Amber**
  at risk, recovery plan in place; **Red** off track, needs sponsor decision.
- Every Red or Amber item has an owner, a mitigation, and a date.
- Risks scored Likelihood × Impact: ≥15 high, 8–14 medium, ≤7 low.
- Weekly updates are written as outcomes with numbers, in the jargon register
  ("Discovery touchpoints landed: 14/15 key stakeholders aligned"), not effort
  ("Worked on interviews").
- When updating an existing tracker, add a new row to Weekly Status — never
  overwrite history. Edit the JSON spec and rebuild, or append with exceljs
  while preserving formulas.
