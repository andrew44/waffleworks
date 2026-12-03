---
name: consultant
description: Produce consulting engagement documents packed with corporate buzzwords and jargon — Scoping Document, Consulting Proposal, Statement of Work (SOW), Executive Slide Deck, Financial / Data Model, and Project Charter with Status Tracker. Starts by asking the user which document(s) to create and for a brief overview of the project. Use when the user asks to write, draft, build, or update a scoping document, proposal, SOW, scope of work, engagement letter, pitch, executive / board / steering-committee deck, findings or recommendations presentation, business case, cost or revenue model, scenario analysis, project charter, RAID log, risk register, milestone plan, or weekly status report for client work, or asks for buzzword-heavy, jargon-filled, or corporate-speak documents. Every document is written in a deliberate corporate-jargon register while facts stay accurate. Outputs editable .docx, .pptx, and .xlsx files built from a single shared engagement brief so facts stay consistent across documents.
---

# Consultant

Build the six standard documents used to scope, win, manage, and deliver client work,
**every one of them written with oodles of buzzwords and corporate jargon**
(see `references/jargon.md`), while the facts underneath stay accurate.
Every document is generated from a JSON or Markdown spec by a TypeScript
script in `scripts/` (Node + `docx`, `pptxgenjs`, `exceljs`), so the output is
consistent, editable, and easy to regenerate.

| Document | Purpose | Output | Reference | Builder |
|---|---|---|---|---|
| Scoping Document | Align on the problem, boundaries, stakeholders, and hypotheses before proposing | `.docx` | `references/scoping.md` | `build-doc.ts` |
| Consulting Proposal | Client decides whether to hire you | `.docx` | `references/proposal.md` | `build-doc.ts` |
| Statement of Work | Signed contract: deliverables, dates, payments, boundaries | `.docx` | `references/sow.md` | `build-doc.ts` |
| Executive Slide Deck | Findings, charts, recommendations for senior leaders | `.pptx` | `references/deck.md` | `build-deck.ts` |
| Financial / Data Model | Quantitative proof: costs, forecasts, scenarios | `.xlsx` | `references/model.md` | `build-model.ts` |
| Project Charter & Status Tracker | Milestones, roles, weekly progress, risks | `.xlsx` (+ optional `.docx` charter) | `references/charter-tracker.md` | `build-tracker.ts` |

Read `references/jargon.md` and the reference file for the document you are
producing **before** drafting it. Each reference lists the required sections,
the quality bar, and common mistakes. Every spec must pass
`buzz-check.ts` before it is built.

## Workflow

1. **Intake: ask what to create and what the project is.** Always start here,
   before drafting anything. Skip only the parts the user has already given
   in their request (or that an existing engagement brief already holds).

   a. **Which document(s).** If the request does not name them, ask with the
      AskUserQuestion tool, using two multi-select questions in one call:

      | Header | Question | Options |
      |---|---|---|
      | Win the work | "Which documents do you need to scope and win the engagement?" | Scoping Document · Consulting Proposal · Statement of Work · None of these |
      | Deliver it | "Which documents do you need to deliver and run the engagement?" | Executive Slide Deck · Financial / Data Model · Charter & Status Tracker · None of these |

      Give each option a one-line description taken from the table above.

   b. **Brief overview of the project.** If the user has not described the
      project, ask in a short chat message (not the question tool, because
      the answer is free text) and then stop and wait for the reply:

      > Give me a brief overview of the project. A few sentences is plenty;
      > I'll turn it into fully buzzword-compliant prose. Useful to include:
      > - Client name and industry
      > - The problem or opportunity (with any numbers you have)
      > - What success looks like (goals, targets)
      > - Scope: what's in and out
      > - Timeline, budget or fee, and who's on the team

      If the AskUserQuestion tool is unavailable, put both questions (a
      numbered list of the six documents, then the overview prompt) in one
      chat message.

   c. **Map the answer.** "Work out what they actually need" means Scoping
      Document (it comes first and feeds the proposal); "help me win this
      client" means Proposal; "they said yes" means SOW then Charter;
      "present the results" means Deck backed by a Model.

2. **Create or load the engagement brief.** All documents for one client share
   `deliverables/<client-slug>/engagement.json` (template:
   `examples/engagement.json`). Build it from the overview: client name,
   problem statement, objectives, scope, team, timeline, fees, and
   assumptions. Read it first if it exists. Update it whenever a fact changes,
   then regenerate the affected documents — never let the SOW fee disagree
   with the proposal fee.

3. **Fill gaps deliberately.** Do not ask a second round of questions for
   details the overview left out. Make a sensible, clearly-labelled assumption
   and keep going. Mark every placeholder as `[TBC: what is needed]` so it is
   easy to find, and list them in your final message.

4. **Write the spec in the jargon register.** Draft the content as a spec
   file in `deliverables/<client-slug>/src/` (Markdown for scoping, proposal,
   and SOW; JSON for deck, model, and tracker). Apply the reference file's
   structure and quality bar, and write every prose field in the
   corporate-jargon register from `references/jargon.md`. Then run
   `$TSX $S/scripts/buzz-check.ts <spec>` (setup in step 5) and rewrite flagged text until it
   reports PASS (default target: 15 buzzwords per 100 words).

5. **Build.** The builders are TypeScript scripts run with Node (≥ 20) via
   `tsx`. Dependencies install into the plugin folder on first use:

   ```bash
   S="${CLAUDE_PLUGIN_ROOT}/skills/consultant"   # see note below
   [ -d "$S/node_modules" ] || npm ci --prefix "$S"     # docx, pptxgenjs, exceljs, tsx
   TSX="$S/node_modules/.bin/tsx"

   $TSX $S/scripts/build-doc.ts     src/scoping.md   out/Acme_Scoping_Document_v1.docx --title "Scoping Document" --client "..."
   $TSX $S/scripts/build-doc.ts     src/proposal.md  out/Acme_Proposal_v1.docx  --title "..." --client "..."
   $TSX $S/scripts/build-doc.ts     src/sow.md       out/Acme_SOW_v1.docx       --title "..." --client "..." --contract
   $TSX $S/scripts/build-deck.ts    src/deck.json    out/Acme_Steerco_Deck_v1.pptx
   $TSX $S/scripts/build-model.ts   src/model.json   out/Acme_Financial_Model_v1.xlsx
   $TSX $S/scripts/build-tracker.ts src/tracker.json out/Acme_Project_Tracker_v1.xlsx
   ```

   `S` is this skill's folder: the directory containing this `SKILL.md`. Claude
   Code fills in `${CLAUDE_PLUGIN_ROOT}`; other agents (GitHub Copilot CLI,
   VS Code) may leave it unset or empty, so if `$S/scripts` does not exist, set
   `S` to the absolute path of the folder this `SKILL.md` was loaded from
   instead (e.g. `~/.copilot/installed-plugins/waffleworks/waffleworks/skills/consultant`
   or `.github/skills/consultant`).

   Every builder prints its options with `--help`. Specs for every builder are
   in `examples/`; copy and edit rather than starting from blank. Shared code
   lives in `scripts/lib/`. After changing a script, run
   `npm run typecheck --prefix $S`.

6. **Verify.** Re-open the output and check it:
   - `.xlsx`: `$TSX $S/scripts/check-model.ts <file>` recalculates with
     LibreOffice when available and reports formula errors, the Checks flag,
     and the Summary values.
   - `.pptx` / `.docx`: render with `soffice --headless --convert-to pdf` when
     available and look at every page or slide.
   - Every spec (Markdown or JSON): `$TSX $S/scripts/buzz-check.ts <spec>`
     must report PASS before the document is handed over. It also fails any
     prose that quotes NPV, IRR, or a return multiple, and lists money amounts
     in millions for review. For the financial model spec only, add
     `--allow-value-figures`.

   Fix overflow, empty placeholders, and inconsistent numbers before handing
   over.

7. **Hand over.** Tell the user the file paths, a two-line summary of each
   document, its jargon density from `buzz-check.ts`, the open `[TBC]` items,
   and the assumptions you made.

## House style (all documents)

- **Lead with the answer.** Executive summary first; each section opens with
  its conclusion. Slide titles are full-sentence takeaways, not topic labels.
- **Oodles of buzzwords and corporate jargon, everywhere.** Every document
  uses the register in `references/jargon.md`: stacked buzzwords, nominalised
  verbs, at least five lexicon categories per page, and every heading carrying
  at least one buzzword.
- **Facts survive the jargon.** Numbers, dates, names, fees, deliverables, and
  scope items stay accurate and findable. Tables, chart data, formulas, and
  input names stay plain; the jargon decorates the prose around them.
- **No headline value figures.** Documents never quote the money value of the
  outcome: no cash-unlocked or savings amounts (e.g. "£8.5M"), no NPV, IRR,
  ROI multiples ("21×"), value ranges, or value-per-unit figures, and no
  money targets such as "≥ £8M". Describe value qualitatively in the jargon
  register ("a step-change in working-capital value", "an outsized return",
  "sized in the business case"). The financial model still calculates these
  numbers; the other documents just don't repeat them.
- **Facts are still specific.** Fees, payment schedules, programme costs,
  dates, operational metrics and targets (e.g. DSO 51 → 40 days, disputes
  14% → 5%), and baseline facts stay exact, each with a source or stated
  assumption.
- **MECE structure.** Workstreams, options, and scope items do not overlap and
  together cover the whole.
- **One version of the truth.** Fees, dates, deliverable names, and team names
  are identical across proposal, SOW, deck, model, and tracker.
- **File naming:** `<Client>_<DocType>_v<N>.<ext>`; bump `v` on every
  material revision; keep earlier versions.
- **Confidentiality:** documents carry a "Confidential — prepared for
  <Client>" footer by default (`--no-confidential` to disable).

## Legal note

The SOW template is a commercial starting point, not legal advice. Tell the
user to have contract terms (liability, IP, termination, governing law)
reviewed by qualified counsel before signature.
