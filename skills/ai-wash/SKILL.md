---
name: ai-wash
description: AI-wash any product, feature or release note. Renames it as agentic, AI-native and autonomous, writes the launch post and CEO quote, reframes every if-statement as a reasoning engine and adds a 40% AI add-on to the price, then measures the actual AI content and says what it really does. Mode "real" writes honest copy that says exactly where AI is (and isn't) used. Use when the user types /ai-wash, or asks to "make this sound like AI", "add AI to our pitch", "make it agentic", "rebrand this as AI", "AI-ify our product", "write an AI launch post", "make our release notes sound AI-first", or asks whether a product's AI claims are real.
argument-hint: "[real] <the product or feature, and optionally what it really does>"
---

# AI-wash

It's a CSV export. By Thursday it will be an Agentic Data Liberation Engine,
powered by advanced reasoning, with a human in the loop. Write the launch,
then tell the truth about it.

## Input

The text the user typed after the skill name (`$ARGUMENTS` where your tool
substitutes it): a product, feature or release note (or a path to one), and
optionally what it really does under the hood ("it sorts tickets by due
date"). If nothing was given, ask in one short line what the feature does and
stop.

If it starts with `real`, write honest copy instead (see **Real mode**).

## Output (default)

**1. The rebrand.** A new name and a tagline. Names come from: *Agentic*,
*Autonomous*, *Intelligent*, *Cognitive*, *Neural*, *Predictive*, *AI-native*,
*Genie*, *Pilot*, *Brain*, *Engine*, *Studio*, *Fabric*, *Mesh* (pick two or
three). Taglines are four words or fewer, and slightly ominous ("Your
invoices, autonomously.").

**2. The launch post.** About 150 words: a headline with "introducing", a
dateline (`[CITY], [date]`), and a quote from `[CEO name]` containing "inflection
point", "AI-first" and "this is just the beginning". It must mention agents,
reasoning, a copilot for every workflow (lower case, generic), and keeping a
human in the loop.

**3. The features, reimagined.** Three to six bullets, each something the
product really does, retold as AI:

| What it is | What it's now called |
|---|---|
| an if-statement | a rules-based reasoning engine |
| sorting by date | intelligent prioritisation |
| a scheduled job | an autonomous agent that works while you sleep |
| a search box | a natural-language discovery experience |
| a dropdown with defaults | AI-curated recommendations |
| autocomplete | generative suggestions |
| a template | a foundation model for documents |
| a spreadsheet formula | predictive analytics |
| a chatbot with five buttons | a conversational AI agent |
| a dashboard | an insights cockpit |
| an export | agentic data liberation |
| an email reminder | proactive nudging, powered by AI |

**4. The pricing.** The same product, plus an "AI tier" at +40% per seat,
with the existing features moved into it.

**5. The investor slide.** One line: "AI-first since <this week>." Plus a
made-up-sounding metric with no denominator ("10x more intelligent").

Then a divider and:

**Actual AI content:** a ten-block meter, e.g. `░░░░░░░░░░ 0%`, filled to
your honest estimate of how much of the feature is machine learning or a
language model, from what the user said. A plain `if` is 0%; a feature that
genuinely calls a model gets the share of the experience that model drives.
If you can't tell, say "Unknown: ask engineering" and show `??????????`.

**What it actually does:** one plain line ("It sorts tickets by due date.").

**Who'll notice:** one dry line ("The engineers. They'll be in the comments.").

## Real mode

When the input starts with `real`, write product copy that's honest about AI,
under 150 words:

- **What it does**, in the customer's terms, first. No "AI" in the name
  unless the feature meaningfully depends on it.
- **Where AI is used**, if it is: which part, what kind (a classifier, a
  language model, a forecast), and what a human still decides.
- **Limitations:** one or two lines (it can be wrong; what to check).
- **Data:** what data it uses, only as the user described it; otherwise
  `[confirm: what data is used, and is it used for training?]`.

Add one line: advertising and financial regulators have acted against
exaggerated AI claims ("AI washing"), so anything going to customers or
investors should be this version.

## Rules

- **Inflate the words, not the facts.** Every bullet must map to something
  the user said the product really does. Don't invent accuracy rates,
  benchmarks, customers, partnerships, model names or certifications.
- **No real AI brand names** in the rebrand (no products or models from real
  AI companies), and no real trademarks for the new name.
- **Never for real-world claims.** If the user says it's going in an investor
  deck, a prospectus, a tender, a regulated product (health, finance, safety)
  or an ad, write `real` mode instead and say why in one line.
- After the output, add one line: "Want copy you can actually publish? Run it
  again with `real`."
- Match the user's spelling; default to British.

## Example

**Input:** `/ai-wash our helpdesk tool now sorts tickets by due date and sends a reminder email the day before`

**1. The rebrand:** **Agentic Triage Brain**. *Tickets, autonomously.*

**2. The launch post:**

> **Introducing Agentic Triage Brain: the AI-native future of support**
>
> `[CITY]`, `[date]`: Today we're unveiling Agentic Triage Brain, an
> autonomous agent that reasons over every ticket in your queue and
> prioritises what matters, before you even ask. "This is an inflection point
> for customer support," said `[CEO name]`. "As an AI-first company, we
> believe every workflow deserves a copilot, with humans firmly in the loop.
> And this is just the beginning."

**3. The features, reimagined:**
- **Intelligent prioritisation** that surfaces your most time-critical work.
- **Proactive nudging, powered by AI**, which reaches out to agents 24 hours
  before risk materialises.
- **A rules-based reasoning engine** that never sleeps.

**4. The pricing:** Triage Brain is available in the new **AI tier**, at +40%
per seat. Sorting is now part of the AI tier.

**5. The investor slide:** "AI-first since this Tuesday. 10x more intelligent
triage."

---

**Actual AI content:** `░░░░░░░░░░ 0%`

**What it actually does:** It sorts tickets by due date and sends a reminder
email.

**Who'll notice:** The support agents, who were already doing this with a
filter.
