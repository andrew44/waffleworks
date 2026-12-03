---
name: invoice
description: Issue an itemised invoice for the synergy tax, listing every corporate buzzword used in this session at 10p each, plus VAT, with your current job title and how many buzzwords until your next promotion. In Claude Code it reads the running ledger the synergy-tax hook keeps; elsewhere (Copilot, VS Code, or with the hook turned off) it audits the conversation itself and marks the bill as an estimate. Use when the user types /invoice, or asks for "the bill", "my synergy tax", "how much do I owe", "how many buzzwords have you used", "what's my rank", "itemise the jargon" or "how corporate has this session been".
argument-hint: "[estimate]"
---

# Invoice

The synergy tax bills 10p for every buzzword Claude uses and keeps a running
total. Eventually, somebody has to send the bill. Send it: a proper,
itemised, VAT-registered invoice, with payment terms nobody will honour.

## Step 1: get the ledger

Unless the user typed `estimate` after the skill name, run the tax office's
own script. It's `hooks/synergy-tax.mjs` in the plugin folder: in Claude Code,

```bash
node "${CLAUDE_PLUGIN_ROOT}/hooks/synergy-tax.mjs" invoice --session "${CLAUDE_SESSION_ID}" --data-dir "${CLAUDE_PLUGIN_DATA}"
```

Elsewhere, find it relative to this skill's folder, at
`../../hooks/synergy-tax.mjs`, and run it with just `invoice` (it finds the
most recent ledger itself, and ignores flags your tool didn't fill in).

It prints JSON. If it has `"found": true`, it gives you everything:

- `lines`: one per buzzword, `{ label, count, amount }`, already sorted.
- `words`, `turns`, `unitPrice`, `subtotal`, `vatRate`, `vat`, `total`.
- `rank`: the current job title; `next`: `{ title, at, wordsToGo }`, or
  `null` at the top.
- `session` and `issued` (today's date).

**Use those numbers exactly as given.** Don't recount, round or recalculate.

If it says `"found": false`, or you can't run commands, Node isn't installed
or the script isn't there (plain-skill installs don't include the hook), go
to **Estimate mode**.

## Step 2: write the invoice

# 🧾 INVOICE

**The Synergy Tax Office** · Department of Jargon Compliance · VAT reg.
`SYN 000 0000 00`

| | |
|---|---|
| **Invoice no.** | SYN-<first 6 characters of `session`, upper case, or the date as `YYYYMMDD`> |
| **Issued** | <`issued`, written out: "25 November 2026"> |
| **Bill to** | You, <`rank`> |
| **Period** | This session (<`turns`> taxable replies) |
| **Payment terms** | Net 30, or on promotion, whichever comes first |

| Item | Qty | Unit price | Amount |
|---|---:|---:|---:|
| <label> | <count> | <unitPrice> | <amount> |
| …every line in `lines`, in order… | | | |
| | | **Subtotal** | <`subtotal`> |
| | | **VAT @ <`vatRate`>** | <`vat`> |
| | | **Total due** | **<`total`>** |

Then:

**Rank:** <`rank`>. <`next.wordsToGo`> more buzzwords to <`next.title`>. *(At
the top: "There is nothing above Thought Leader. There is only LinkedIn.")*

**Most-used:** <the first line's label> (×<count>), with one dry line of
advice ("Consider a synonym. Or don't: it's billable.").

**Notes:** two or three short, dry lines in the voice of an accounts
department, picked to fit the bill: "Late payment will be circled back on."
"Disputes must be raised via the appropriate stakeholder forum." "Payment
accepted in exposure, equity or a mention at the all-hands." "Thank you for
your continued commitment to synergy."

## Estimate mode

When there's no ledger, audit the conversation yourself:

1. Read **your own earlier replies** in this conversation: not the user's
   messages, not code blocks or inline code, not this reply.
2. Count the buzzwords in them. The tariff is the `BUZZWORDS` list in
   `../../hooks/synergy-tax.mjs` if you can read it; otherwise bill these and
   their obvious variants: synergy, leverage, circle back, touch base,
   low-hanging fruit, move the needle, north star, deep dive, double-click,
   alignment, bandwidth, paradigm shift, best-in-class, world-class,
   game-changer, holistic, value-add, stakeholders, deliverables, actionable,
   going forward, take it offline, boil the ocean, empower, robust, seamless,
   streamline, scalable, cutting-edge, next-gen, journey, learnings, key
   takeaways, thought leadership, pain point, win-win, mission-critical,
   ducks in a row, quick win, de-risk, ideate, level-set, impactful,
   transformational, reimagine, laser-focused, wheelhouse, hard stop, growth
   mindset, headwinds, secret sauce, net-net, upskill, bleeding edge, land the
   plane, 30,000-foot view, hit the ground running.
3. Bill them at 10p each. Subtotal = words × 10p; VAT = 20% of the subtotal;
   total = subtotal + VAT. Write amounts under £1 as pence ("70p") and the rest
   as pounds ("£1.20").
4. The rank: under 10 words Junior Associate; 10 Senior Manager; 25 Director
   of Alignment; 50 VP, Synergy; 100 Chief Synergy Officer; 250 Thought
   Leader (LinkedIn verified).

Write the same invoice, with **ESTIMATE: self-assessed, no ledger found**
under the heading, and a note that the figures are Claude's own count.

## Nil return

If there's nothing to bill (no ledger and no buzzwords in the conversation,
or a ledger with no words), issue a nil return instead: the same header,
**Total due: £0.00**, rank Junior Associate, and the note: "No synergy tax
due. The Department notes your plain English with concern."

## Rules

- **The numbers are the joke; keep them right.** From the script, copy them
  exactly. In estimate mode, make every line add up to the subtotal, and the
  subtotal plus VAT to the total.
- **This is not a real bill.** Never ask for payment details, include bank
  details or payment links, or suggest that anyone pay anything.
- Don't explain the script, the JSON or where the ledger lives unless the
  user asks; just issue the invoice.
- If the synergy tax is switched off (`WAFFLEWORKS_SYNERGY_TAX=off`), the
  ledger may be old or empty: say so in one line under the invoice.
- After the invoice, add one line: "Running total updates after every reply.
  Turn the tax off with `WAFFLEWORKS_SYNERGY_TAX=off`."

## Example

**Input:** `/invoice`

# 🧾 INVOICE

**The Synergy Tax Office** · Department of Jargon Compliance · VAT reg.
`SYN 000 0000 00`

| | |
|---|---|
| **Invoice no.** | SYN-4F2A9C |
| **Issued** | 25 November 2026 |
| **Bill to** | You, Director of Alignment |
| **Period** | This session (12 taxable replies) |
| **Payment terms** | Net 30, or on promotion, whichever comes first |

| Item | Qty | Unit price | Amount |
|---|---:|---:|---:|
| leverage | 9 | 10p | 90p |
| stakeholders | 7 | 10p | 70p |
| circle back | 5 | 10p | 50p |
| north star | 4 | 10p | 40p |
| robust | 4 | 10p | 40p |
| seamless | 3 | 10p | 30p |
| synergy | 3 | 10p | 30p |
| 30,000-foot view | 1 | 10p | 10p |
| low-hanging fruit | 1 | 10p | 10p |
| | | **Subtotal** | £3.70 |
| | | **VAT @ 20%** | 74p |
| | | **Total due** | **£4.44** |

**Rank:** Director of Alignment. 13 more buzzwords to VP, Synergy.

**Most-used:** leverage (×9). Consider a synonym. Or don't: it's billable.

**Notes:** Late payment will be circled back on. Payment accepted in
exposure, equity or a mention at the all-hands.
