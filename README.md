# Kitebrook Early Learning: Automated Parent Retention System (dashboard prototype)

A clickable admin dashboard for a fictional two-center childcare business in Cary and Apex, North Carolina. It is built from the client's list: **Service 1, Automated Parent Retention System, features 1–10**. This round is **dashboard only**; there is no public website yet.

Everything is demo data. Nothing is sent, nothing is stored on a server, and a "Prototype · demo data" badge is always on screen.

**Run it:** open `dashboard/index.html` directly, or serve the folder (`python3 -m http.server 8094`) and open http://localhost:8094/dashboard/. Click **Take the tour** (Overview, sidebar, or the menu under Dana's name) for a 12-step pitch of all ten features. **Reset demo data** is in the same menu and in Settings. Your clicks are saved in this browser (`localStorage`) for the day; the demo data re-dates itself each day so birthdays and "today" always line up.

## Features → screens

| # | Feature | Screen |
|---|---|---|
| 1 | Parent Communication History | `#/retention/communication-history`: family list → one timeline of texts, emails, calls, chats and billing; send, log a call, note |
| 2 | Child Progress Tracking | `#/retention/child-progress`: 15 milestones per child, observations, "Share with parents" monthly note |
| 3 | Automated SMS Reminders | `#/retention/sms-reminders`: rules as sentences, merge-tag editor with segment counter, phone preview, send log |
| 4 | Email Reminders | `#/retention/email-reminders`: templates with open/click rates, editor beside a desktop/phone preview |
| 5 | Birthday & Event Notifications | `#/retention/birthdays-events`: month calendar, birthday texts per child, events with RSVPs and nudges |
| 6 | Re-enrollment Reminder | `#/retention/re-enrollment`: drag-and-drop board, remind all, deadline, tuition at risk |
| 7 | Absence Follow-up | `#/retention/absence-follow-up`: today's missing children, text/call, escalation timers, absence streaks |
| 8 | Parent Segmentation | `#/retention/segmentation`: condition builder, live count, saved segments, message a segment |
| 9 | Review Request | `#/retention/review-requests`: funnel, eligibility rules, ask queue, AI-draft replies |
| 10 | Parent Reactivation | `#/retention/reactivation`: families who left sorted by fit, AI-draft openers, 3-step win-back, results |

The Overview (`#/`) ties them together: six KPIs, today's queue, families at risk, re-enrollment progress and an activity feed. `docs/feature-map.md` has the details.

## Brand

| | |
|---|---|
| Company | Kitebrook Early Learning (fictional) |
| Where | Cary (Kildaire Farm Rd) and Apex (Salem St), NC |
| Logo | A diamond kite in pine green, with its top-right quarter in marigold, white cross-spars and a wavy "brook" tail (`dashboard/assets/kite.svg`, also the `#kite` symbol in `index.html`) |
| Colors | Pine `#1D5C4B` (primary actions, active nav), Marigold `#E39B1B` (logo, things that need a person), canvas `#F5F4F0`, ink `#1B2420`. Chart series, validated for colour-blind separation: `#0F7A5C`, `#E39B1B`, `#3A84C9`, `#D64E3C` |
| Type | **Familjen Grotesk** 600–700 (headings), **Instrument Sans** 400–600 (UI and body, 15px/1.5, tables 14px), **JetBrains Mono** 500 (eyebrows, table heads, timestamps). All SIL Open Font License, from Google Fonts. Style keys: grotesque, bold, sentence case, tight tracking, compact scale, 15/1.5 body, mono-label eyebrows, weight-contrast emphasis. Recorded in the skill's typography ledger |
| Feel | "Calm work tool", chosen by the client: quiet surfaces, dense tables, one accent (see `docs/design-research.md`) |
| Voice | A director talking, not software: "a kind text, not a missed signal" |
| Phone / email | (919) 555-0140 main, 0141 Cary, 0142 Apex (555-01xx is the fictional range) · hello@kitebrook.example.com |

## Files

```
dashboard/
  index.html            app shell: sidebar, top bar, modal, tour, icon sprite
  assets/dashboard.css  styles (responsive: 1440 / tablet icon rail / phone drawer)
  assets/dashboard.js   router, the 10 screens + overview + settings, fake actions, tour
  assets/demo-data.js   all demo data (window.DEMO): 35 enrolled + 9 lapsed families
  assets/kite.svg       logo / favicon
docs/
  feature-map.md        every feature → route → what works (checked off)
  design-research.md    references, scores, design decisions
  back-office.md        what the real backend needs behind each screen
```

## Replace before going live
- The company name, logo, phone numbers, email and addresses (all fictional).
- All of `demo-data.js`: families, children, messages, reviews, tuition rates, rooms and teacher names.
- The "demo figures" on every screen: 94% vs 78% re-enrollment, 71% vs 48% turnout, 2.4× replies, 9 staff hours, 214 check-ins, the Google rating change, "same week last year: 41%". These are invented to show the kind of value each screen reports.
- The AI drafts (review replies, win-back openers) are pre-written. The real build generates them and a person approves each one.

## Check with a local expert
- Tuition levels for Cary and Apex, and the room age bands.
- The kindergarten cutoff used for "next room" (the NC rule: 5 on or before August 31).
- TCPA consent and 10DLC registration for texting families, and CAN-SPAM for email.
- Review platform rules: the prototype never filters requests by satisfaction, and that should stay true.
- The milestone list, against the NC Foundations for Early Learning and Development.
