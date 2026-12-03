# Statement of Work (SOW)

**Job of the document:** a contract both sides sign before work starts. It
defines exactly what will be delivered, by when, for how much, and — just as
important — what is *not* included, so scope creep has a process instead of
an argument.

Write it in Markdown and build with `scripts/build-doc.ts --contract`, which
adds numbered clauses styling, a document-control table, and a signature
block page.

**Register: oodles of corporate jargon** (see `references/jargon.md`), applied
with care because this is a contract. Wrap every clause in buzzword framing
("To de-risk delivery and protect bandwidth, ..."), but the operative words —
who does what, by when, for how much, what is accepted, and what is excluded —
must stay exact and testable. Tables stay plain. Run `scripts/buzz-check.ts` on
the spec before building.

## Required sections (in order)

1. **Parties and Background.** Legal names of client and supplier, reference
   to the master services agreement (MSA) if one exists, and a one-paragraph
   background (lifted from the proposal).
2. **Objectives.** Same objectives as the proposal, stated briefly.
3. **Scope of Services.** What you will do, by phase or workstream.
4. **Deliverables.** Table: ID | Deliverable | Description / format |
   Acceptance criteria | Due date. Deliverable names match the proposal
   verbatim. Acceptance criteria are objective (e.g. "Deck reviewed and
   accepted in writing by the Sponsor; up to two rounds of revisions").
5. **Out of Scope.** Explicit list of exclusions (implementation, systems
   configuration, additional business units, travel outside X, etc.).
6. **Timeline and Milestones.** Start date, end date, milestone table.
7. **Roles and Responsibilities.** Supplier team, client team, named sponsor
   and day-to-day contact, decision rights.
8. **Client Dependencies.** Data, access, people, and turnaround times the
   client must provide; what happens to the timeline if they slip.
9. **Assumptions.** Conditions the fee and timeline depend on.
10. **Fees and Payment Schedule.** Fee type, total, payment milestones table
    (Milestone | Trigger | Amount | Invoice date), payment terms (e.g. net
    30), expenses, taxes, and late-payment terms. Must sum to the total.
11. **Acceptance Procedure.** Review period (e.g. 5 business days), deemed
    acceptance if no response, number of revision rounds.
12. **Change Control.** How changes are requested, assessed (impact on scope,
    time, fee), approved in writing, and documented (change request form).
13. **Governance and Reporting.** Status reporting cadence, steering
    committee, escalation path.
14. **Key Terms.** Confidentiality, intellectual property, liability cap,
    termination, governing law — or a reference to the MSA that covers them.
15. **Signatures.** Generated automatically by `--contract` (name, title,
    signature, date for each party). Pass `--client-legal` and
    `--supplier-legal` for the entity names.

## Quality bar

- Objectives use operational targets; any money value outcome is described
  as "a step-change, as sized in the business case (D3)", never as an amount.

- Every deliverable has an owner, a due date, and acceptance criteria.
- Out-of-scope list is at least as specific as the in-scope list.
- Payment schedule sums exactly to the total fee and ties to milestones.
- Dates are absolute (12 Jan 2027), not relative ("week 3"), except where
  tied to the start date explicitly.
- No contradictions with the proposal; where the SOW differs (negotiated
  changes), update the engagement brief.

## Common mistakes

- "Including but not limited to" in scope — it removes the limit.
- Acceptance that depends on subjective satisfaction.
- No consequence for late client dependencies.
- Forgetting expenses and taxes.

Always remind the user: this is a commercial template, not legal advice;
have counsel review key terms before signature.
