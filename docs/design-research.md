# Design research: Kitebrook Early Learning (retention dashboard)

3 Dec 2026 · 3 searches (childcare management software, childcare CRM and retention tools, CRM and SaaS dashboard design) · 8 sites captured (screenshots kept in scratch, not shipped).

The client named no reference sites for this round, and the scope is the admin dashboard only. So the research looked at admin software for the niche (bucket E) and at the best general CRM products for craft, not at public childcare websites.

## Shortlist

Scored for what matters in a back-office tool. First = can you tell what it does at a glance; Trust = honest data and states; Craft = type, spacing and colour discipline; Human = specific and plain-spoken; Interactive = shows working product UI, not decoration; Mobile = holds at phone width. Video was not scored (not relevant to the dashboard).

| # | Site | Bucket | First | Trust | Craft | Human | Interactive | Mobile | Total /30 |
|---|---|---|---|---|---|---|---|---|---|
| 1 | attio.com | Adjacent: CRM | 5 | 4 | 5 | 4 | 5 | 4 | 27 |
| 2 | linear.app | Craft | 5 | 4 | 5 | 3 | 5 | 4 | 26 |
| 3 | mybrightwheel.com (CRM & enrollment) | Niche software | 5 | 4 | 4 | 4 | 4 | 4 | 25 |
| 4 | famly.co | Niche software | 4 | 4 | 4 | 5 | 3 | 4 | 24 |
| 5 | kangarootime.com | Niche software | 4 | 3 | 3 | 3 | 4 | 3 | 20 |
| 6 | lineleader.com (childcare CRM) | Niche software | 4 | 4 | 3 | 3 | 2 | 3 | 19 |
| 7 | tryplayground.com | Niche software | 3 | 3 | 3 | 3 | 2 | 3 | 17 |
| 8 | procaresoftware.com | Niche software | 3 | 3 | 2 | 2 | 2 | 3 | 15 |

## North stars

### 1. Attio (CRM)
Borrow: automations drawn as readable trigger → action steps; dense, quiet tables with one accent; a draft-message panel next to the record; weight contrast in headlines (a strong phrase followed by a lighter one).
Avoid: its near-monochrome palette. A childcare director needs a little warmth, and status must read at a glance.

### 2. Linear (craft)
Borrow: calm chrome so the data is the loudest thing on screen; a tight sidebar with small mono labels; fast keyboard paths (`/` to search, ←/→ in the tour).
Avoid: the dark-first look, which feels like a developer tool, not a family business.

### 3. Brightwheel CRM (childcare niche)
Borrow: the enrollment pipeline as a board of family cards (stage columns, a child's age under the name); stage-change emails shown as events on the record.
Avoid: the saturated full-bleed brand bands and confetti shapes, which are marketing styling rather than product UI.

## Anti-examples
- Procare: illustration-heavy, three competing CTAs, uppercase letter-spaced buttons everywhere.
- Kangarootime: gradient-on-gradient hero with a chart screenshot too small to read. Our charts must be readable, not decorative.

## Our design direction (chosen by the client: "Calm work tool")
1. **Neutral warm-grey canvas, white cards, one pine accent** used only for primary actions and the active nav item (from Linear #2 and Attio #1).
2. **Automations as sentences with a switch**, "WHEN … THEN …", plus the next run and a 30-day count (from Attio #1 and Brightwheel #3).
3. **Re-enrollment as a family-card board** with the child's next room on each card (Brightwheel #3), plus a tuition-at-risk line written in the owner's numbers (our addition).
4. **One timeline per family** across texts, emails, calls, in-person chats and billing, with channel chips (from Attio's record view and Brightwheel's stage events).
5. **Headline weight contrast**: "Absence Follow-up *a kind text, not a missed signal*", with the second phrase lighter and grey (from Attio #1).
6. **Mono micro-labels** for eyebrows, table heads and timestamps; tabular figures in tables (Linear #2).
7. **Charts that are read, not admired**: thin bars, values at the tip, one series where possible, a validated four-colour series palette, and a table for screen readers (our dataviz rules; Kangarootime is the counter-example).

## Our twist
A kite, not a dashboard brand: the marigold kite corner and tail sit in the logo, and the marigold accent shows up only where something needs a person (the tour, the "not asked" stage, the review stars). The copy talks like a director, not like software: "a kind text, not a missed signal", "Call Brittany Shaw back about the late fee". Every screen leads with what the feature is worth in the owner's own numbers.

Nothing was copied: no text, screenshots, icons or layouts. The icons are simple strokes drawn for this prototype; the palette and fonts are our own (see README).
