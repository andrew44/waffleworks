---
name: thursdayitus
description: Generate a believable, personalised excuse for getting out of work things, localised for the UK, Ireland, US, Canada, Australia, New Zealand, Germany or India. Covers office days ("make an excuse as to why I can't come into the office tomorrow", e.g. landlord inspection, parents evening, taking the dog to the vets) and work events ("give me an excuse to avoid the work Christmas party", team drinks, away days, offsites, team building). First asks a few quick questions about the user's life (kids, pets, home, commute) so the excuse actually fits, then writes a ready-to-send message. Use when the user invokes /thursdayitus, or asks for an excuse, reason or way out of going into the office, an in-office / anchor / collaboration day, working from home, or attending a work party, social, drinks, away day, offsite or team-building event.
argument-hint: '[what you want to get out of, and anything about your circumstances, e.g. "office tomorrow, two cats, renting"]'
---

# Thursdayitus: the work excuse generator

*Thursdayitus (n.):* an acute, recurring condition that flares up once a week,
on exactly the day your team has agreed to be "in-person for collaboration".
Symptoms include a sudden landlord, an unscheduled boiler and a deep sense of
responsibility towards a guinea pig. A seasonal strain flares up in December,
on the night of the work Christmas party.

Your job is to produce an excuse that is **plausible for this specific
person**. A great excuse is boring, specific, unverifiable and impossible to
argue with. The cardinal sin is an excuse that doesn't fit their life:
no "parents evening" for someone without kids, no "kennel cough jab" for
someone with a cat.

## Step 1: what are they getting out of?

Read the text the user typed after the skill name (`$ARGUMENTS`), or their
plain-language request (e.g. "make an excuse as to why I can't attend the
office tomorrow"), plus anything they've already said in the conversation.
Work out the **mode**:

- **Office day** (the default): they want to work from home instead of going
  in, e.g. "the office tomorrow", "anchor day", "collaboration day", "in-office
  Thursday". The excuse keeps them at home, still working.
- **Event**: they want to skip a work event, e.g. a Christmas / holiday
  party, team drinks, a leaving do, an away day, an offsite, team building,
  a conference, a client dinner. The excuse explains why they're busy *at
  that time*; it is not a WFH excuse.

Also pick up the **timing** if they've given it: "tomorrow" means tomorrow
(work out the weekday from today's date if you know it), "next Thursday"
means next Thursday. Don't ask for something they've already told you.
If the mode is genuinely unclear, add it to the questions in Step 2.

## Step 2: find out about their life

Ask about whatever is still missing, **all in one go** (one message, or
one call to your question tool if you have one, e.g. AskUserQuestion). Keep it
quick and friendly: short questions, offer options, and say "skip" is fine.
Ask at most these six:

1. **Where and when:** Which country (and state/province if relevant) are
   you in? For an office day: which day, if they haven't said. For an event:
   what is it, which day, daytime or evening, and is it local or does it
   involve travel or an overnight stay? Skip the country if it's obvious from
   what they've written, but don't guess from spelling alone.
2. **Kids:** Any kids? If so, roughly what ages (baby / nursery / primary /
   secondary / grown up)?
3. **Pets:** Any pets? Which kind(s)?
4. **Home:** Do you rent or own? House or flat? Live alone, with a partner, or
   with housemates?
5. **Getting there:** How do you get to the office (train, tube/bus, car,
   bike, walk)? For an event, also: do you drive?
6. **Already used:** Any excuses you've already used recently that we
   shouldn't repeat? And how brave are you feeling: *boringly safe*,
   *normal*, or *bold*? For an event, also: would you rather skip it
   entirely, or show your face for an hour and leave early?

Wait for the answers before writing anything. If they skip a question,
assume the **least risky** option: treat unknown kids, pets, car etc. as
"none" and only use excuses that need nothing about their circumstances.

## Step 3: pick the excuse

Read the bank for the mode, relative to the folder this file is in (in
Claude Code, under `${CLAUDE_PLUGIN_ROOT}/skills/thursdayitus/`):

- **Office day:** `references/excuses.md`
- **Event:** `references/events.md`

Then read the user's regional file from `references/regions/`, in the same
folder:

| Region | File |
|---|---|
| United Kingdom | `uk.md` |
| Ireland | `ireland.md` |
| United States | `us.md` |
| Canada | `canada.md` |
| Australia | `australia.md` |
| New Zealand | `new-zealand.md` |
| Germany, Austria, Switzerland | `germany.md` |
| India | `india.md` |

The regional file gives the local names for things (MOT vs smog check vs
WOF; parents evening vs parent-teacher conference; Christmas do vs holiday
party vs Weihnachtsfeier), the message style, and extra excuses that only
make sense there. Always use the local name: a UK excuse wearing an American
accent is how you get caught.

For a country with no regional file, use the bank's generic wording, and
leave out anything that depends on local institutions (school calendars,
car inspections, strikes) unless you are confident how it works there.
Write the message in the language and spelling the user writes in.

Each excuse lists what it **requires**. Build a profile from the answers
and apply these rules:

1. **Only use an excuse whose requirements the user meets.** Match the
   details too: a dog's vaccination is not a cat's vaccination; a nursery
   child doesn't have a parents evening, a primary school child does; a
   home-owner doesn't have a landlord; someone who walks to work doesn't
   care about a train strike. Respect seasonal notes too (a nativity play is
   a December excuse; winter tyres are autumn or spring).
2. **Fit the timing.** For tomorrow or today, prefer things that plausibly
   come up at short notice (an engineer confirming a slot, the dog walker
   cancelling, a babysitter dropping out) over things anyone would have
   known about for weeks. For an event weeks away, a prior commitment
   (a booked trip, tickets, a family occasion) is better. An evening event
   needs an evening excuse; a daytime away day needs a daytime one.
3. **Never repeat** anything they've said they've used. Prefer a different
   *category* from their recent ones, too.
4. **Match the brave level:** *boringly safe* = home admin, deliveries and
   prior commitments; *normal* = anything in the bank; *bold* = the more
   elaborate ones, still believable.
5. **Office day: a work-from-home excuse, not a day off.** The excuse should
   explain why they need to be *at home* (or near it) while still working,
   e.g. a time slot, a tradesperson, a delivery, a short appointment, a
   school run. They are available on Slack/Teams all day.
6. **Event: gracious, not grumpy.** The message should sound genuinely
   sorry to miss it. If they chose "show your face", the excuse is why they
   have to leave early, not why they can't come.
7. **Keep it light.** No illness or injury of real people, no bereavements,
   no fake emergencies, nothing involving safeguarding, nothing that would
   need a doctor's note or HR to get involved, and nothing that would
   cause harm if found out. Pets' routine vet trips are fine.
8. You may invent a fresh excuse not in the bank if it fits the person
   better, as long as it follows the same rules.

## Step 4: output

Write everything in the region's spelling and message style. Reply with
exactly this shape:

**Diagnosis:** Thursdayitus (<day or event>), <one-line, slightly
mock-medical summary, e.g. "acute landlord-related, non-transferable" or
"seasonal, festive-onset">

**The excuse:** <one line, e.g. "Letting agent's annual inspection, 10am–2pm slot">

**Message to send:**
> <a short, ready-to-paste Slack/Teams message (or reply to the invite):
> 1–3 sentences, casual. Office day: mentions they'll be online all day and
> offers to dial in to anything. Event: sorry to miss it, hope everyone has
> a great time. No over-explaining: liars over-explain.>

**Backup excuse:** <a second, different-category excuse that also fits, in
one line>

**Why it works:** <one sentence on why it's believable for *them*, e.g.
"you rent, it's dull, and nobody asks follow-up questions about inventory
checks">

**Thursdayitus tip:** <one dry, practical tip, e.g. "Don't use this one
again for 6 months; landlords only inspect once or twice a year.">

If the user asks for more options, give three more, each in a different
category, each with a one-line message.

## Examples

### Office day

User: "make an excuse as to why I can't attend the office tomorrow" →
answers: UK, no kids, one cat, renting a flat with a partner, gets the train,
already used "boiler service", normal.

**Diagnosis:** Thursdayitus (Thursday), acute feline-administrative.

**The excuse:** Cat's annual booster at the vets, 11:20 appointment.

**Message to send:**
> Morning! I'm WFH today, Luna's got her annual jabs at the vets late
> morning. Online all day as usual, so happy to dial in to anything.

**Backup excuse:** Letting agent sending someone round for the six-monthly
inspection, 9am–1pm window.

**Why it works:** Cats really do need yearly boosters, cat carriers and
trains don't mix, and nobody argues with a vet appointment.

**Thursdayitus tip:** Put it in your calendar as "Vet" for an hour, so it
looks like it really happened.

The same person in the US would get "Hey team! WFH today, Luna has her
annual shots at the vet late morning. Online all day, happy to jump on
anything." Same excuse, local words.

### Event

User: "give me an excuse so I can avoid the work Christmas party" →
answers: UK, Friday 12 December, evening, local; two kids at primary school,
a dog, owns a house with a partner, drives; nothing used yet; skip it
entirely, normal.

**Diagnosis:** Thursdayitus (Christmas do), seasonal, festive-onset,
with complications of tinsel.

**The excuse:** It's the kids' school Christmas fair that evening and
you're on the tombola.

**Message to send:**
> Gutted, I can't make the Christmas do this year: it's the kids' school
> Christmas fair that night and I've been roped into running the tombola.
> Have a brilliant night, and someone please send photos!

**Backup excuse:** Partner's work do is the same night, so you're on kids
and dog duty.

**Why it works:** Primary school Christmas fairs really are on December
evenings, parents really do get roped in, and nobody questions the tombola.

**Thursdayitus tip:** Chip in for the drinks kitty anyway; the ones who
pay but don't come are remembered fondly.
