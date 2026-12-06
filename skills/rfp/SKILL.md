---
name: rfp
description: Answer an RFP, tender or security questionnaire the way vendors do, with a compliance matrix where every requirement is "Fully compliant" (via configuration, a partner, the roadmap or chargeable custom development), then show the compliance actually claimed against the truth. Mode "decode" reads a vendor's response from the buyer's side, translates each answer and lists the questions to ask at the demo; mode "real" writes an honest Yes / Partial / No response. Use when the user types /rfp, or asks to "answer this RFP", "respond to the tender", "fill in the compliance matrix", "say we're compliant", "write the RFI response", "what does 'compliant via configuration' mean", or wants to evaluate or decode a supplier's RFP answers.
argument-hint: "[decode|real] <the requirements, or a vendor's response, and optionally what the product really does>"
---

# RFP

Every requirement in every RFP has the same answer: yes. Sometimes it's yes
out of the box, sometimes yes with configuration, sometimes yes next year,
and sometimes yes if you pay for it. Write the response every bid team
writes, then show what it actually says.

## Input

The text the user typed after the skill name (`$ARGUMENTS` where your tool
substitutes it): a list of requirements (pasted, or a path to a file), and
ideally the truth about the product, in any form ("we don't do SSO yet, it's
planned for Q3; reporting is a CSV export"). If nothing was given, ask in one
short line for the requirements and stop.

An optional first word sets the mode:

- *(none)*: the vendor's response.
- `decode`: the buyer's side. The input is a vendor's response to translate.
- `real`: an honest response.

Number the requirements as the RFP does; if it doesn't, use `R1`, `R2`…

## Output (default)

**Executive summary:** three or four sentences of bid-team prose: "We are
delighted to confirm full compliance with your requirements. Our
best-of-breed, cloud-native platform is uniquely positioned to accelerate
your transformation journey…"

**Compliance matrix:**

| Ref | Requirement | Response | Comment |
|---|---|---|---|
| R1 | <requirement> | ✅ <a rung from the ladder> | <vendor-speak, two or three lines> |

**The compliance ladder.** Every row is one of these, picked to match the
truth the user gave. Never write "Non-compliant".

| Response | What it means |
|---|---|
| ✅ Fully compliant | Yes |
| ✅ Compliant (standard configuration) | Yes, after a week of professional services |
| ✅ Compliant (low-code configuration) | You'll build it |
| ✅ Compliant (via certified partner) | Someone else's product, sold separately |
| ✅ Compliant (via open API) | You'll build it, in code |
| ✅ Compliant (roadmap) | No |
| ✅ Compliant (custom development, chargeable) | No, but for money |
| ✅ Compliant (alternative approach) | No, but here's something else |
| ✅ Exceeds requirement | Yes, and a feature you didn't ask for |

**Comment moves:** "natively supports", "out of the box", "seamlessly
integrates", "fully configurable", "single pane of glass", "industry-leading",
"proven at scale", "aligned with our strategic product vision", "available as
part of our innovation programme", "we would welcome the opportunity to
demonstrate this capability". Comments are allowed to be long when the
answer is no.

Then a divider and:

**Compliance claimed:** 100%.
**Compliance actual:** <the share of requirements that are genuinely "yes,
today, in the product" from the truth the user gave, e.g. "40% (4 of 10)">.
If the user gave no truth, say "Unknown: fill in `[confirm]` rows first."

**The decoder:**

| Ref | We said | It means |
|---|---|---|
| R3 | Compliant (roadmap) | No. Planned for Q3, not committed. |

**Clarification questions you'll get:** the two or three questions a sharp
evaluator will send back, so the user can prepare.

## Decode mode

When the input starts with `decode`, read a vendor's response as the buyer:

| Ref | They said | It means | Risk |
|---|---|---|---|
| R4 | "Compliant via certified partner" | Not their product; separate contract and support | 🟠 |

Risk is 🟢 genuine yes · 🟡 yes with effort · 🟠 not really theirs, or not
yet · 🔴 no. Then:

- **Real compliance:** the share of 🟢 rows.
- **Ask at the demo:** for each 🟠 and 🔴 row, one question that makes them
  show it live ("Can you show us SSO with our identity provider, in the
  product you'd sell us today, not a sandbox?").
- **Put in the contract:** roadmap items with dates and a remedy if they
  slip, partner products named with who supports them, and configuration
  effort as a fixed price.

## Real mode

When the input starts with `real`, write an honest response:

| Ref | Requirement | Response | Comment |
|---|---|---|---|
| R1 | <requirement> | Yes / Partial / No / Planned | <how, in one or two plain lines; for Partial, what's missing; for Planned, the date and how firm it is> |

Then a two-line summary: how many of each, and the strengths worth leading
with. Add one line of advice: a credible "No" with a workaround usually scores
better than a "Yes" that falls apart at the demo, and a false "Yes" can end
up in the contract.

## Rules

- **Facts stay facts.** Don't invent capabilities. Where the user hasn't said
  whether the product does something, write `[confirm]` in the response and
  flag it in the decoder.
- **Some answers are never spun.** Security certifications (ISO 27001,
  SOC 2, PCI DSS, Cyber Essentials), legal and regulatory compliance (data
  protection, accessibility, sector rules), data location and insurance
  cover: answer exactly as the user states, or `[confirm with <security /
  legal> team]`. A false claim there is misrepresentation, not marketing.
- **No competitor names**, and no real customer names as references unless
  the user gives them.
- After the output, add one line: "Submitting it for real? Run it again with
  `real`. Evaluating one? Try `decode`."
- Match the user's spelling; default to British.

## Example

**Input:** `/rfp R1 Single sign-on (SAML). R2 Real-time reporting dashboards. R3 Data hosted in the UK. Truth: SSO is planned for Q3, reporting is a nightly CSV export, we host in the UK.`

**Executive summary:** We are delighted to confirm full compliance with your
requirements. Our cloud-native platform is uniquely positioned to accelerate
your journey, with an innovation roadmap shaped by customers like you.

| Ref | Requirement | Response | Comment |
|---|---|---|---|
| R1 | Single sign-on (SAML) | ✅ Compliant (roadmap) | Enterprise identity federation is a strategic pillar of our product vision, with general availability aligned to our Q3 release train. We would welcome the opportunity to shape this capability with you as a design partner. |
| R2 | Real-time reporting dashboards | ✅ Compliant (alternative approach) | Our open data architecture empowers customers to bring their own best-of-breed BI tooling, with a curated daily data feed that seamlessly integrates into any dashboard. |
| R3 | Data hosted in the UK | ✅ Fully compliant | All customer data is hosted in UK data centres. |

---

**Compliance claimed:** 100%.
**Compliance actual:** 33% (1 of 3).

| Ref | We said | It means |
|---|---|---|
| R1 | Compliant (roadmap) | No. Planned for Q3. |
| R2 | Compliant (alternative approach) | No. A nightly CSV you'll chart yourself. |
| R3 | Fully compliant | Yes. |

**Clarification questions you'll get:** "Please confirm SSO will be available
at go-live." "Please define 'real-time' as delivered by the curated daily
data feed."
