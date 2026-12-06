# Feature map: Kitebrook Early Learning

Source: the client's list (3 Dec 2026), **Service 1: Automated Parent Retention System**, features 1–10. Scope for this round: **admin dashboard only**. No public website yet.

Every feature has its own screen under the client's own name, in the client's order. All ten were checked on 3 Dec 2026: each screen opens with no console errors from both `file://` and the local server, every tour step lands on its screen, and layouts hold at 1440, 1024 and 390 px.

| # | Feature (client's wording) | Route | Screen pattern | What works in the prototype | ✓ |
|---|---|---|---|---|---|
| 1 | Parent Communication History | `#/retention/communication-history/{familyId}` | People list → profile with one timeline | Family filter and status switch, channel chips with counts, search inside the timeline (highlights matches), send text/email from templates with a live segment counter, log a call, private note, fix a bouncing email (re-sends), opt-out and complaint banners | ✓ |
| 2 | Child Progress Tracking | `#/retention/child-progress/{childId}` | Per-child tracker | 15 age-appropriate milestones across 5 areas per room, tap a status to cycle it, overall segmented bar, observations with "Add", "Share with parents" builds an editable monthly note and logs it on the family's timeline | ✓ |
| 3 | Automated SMS Reminders | `#/retention/sms-reminders` | Rules + template editor + phone preview + send log | 6 rules written as sentences with on/off switches and next-run times, "New rule", merge-tag editor with a GSM-7/Unicode segment counter, phone preview as any family, send test, send log with status filters and retry | ✓ |
| 4 | Email Reminders | `#/retention/email-reminders` | Template list + editor beside a rendered preview | 6 templates with open and click bars, subject/preview text/body/button editing with merge tags, live desktop/phone preview as any family, on/off trigger, open-rate chart | ✓ |
| 5 | Birthday & Event Notifications | `#/retention/birthdays-events` | Month calendar + upcoming list + RSVP tracker + event creator | Birthdays from children's dates of birth, per-child birthday text switch with phone preview, events and a multi-day closure, RSVP split with "Nudge", create an event (invites everyone at that center) | ✓ |
| 6 | Re-enrollment Reminder | `#/retention/re-enrollment` | Kanban pipeline | Not asked → Reminded → Confirmed → Declined with drag-and-drop or buttons, "Remind all unconfirmed" with undo, decline reasons, next-year room for every child (kindergarten-bound flagged), deadline countdown, tuition-at-risk line | ✓ |
| 7 | Absence Follow-up | `#/retention/absence-follow-up` | Today's list + escalation timers + streaks | Rule with switch, open/resolved filter, text or email (opted-out parent gets email), call log with reason, live countdown to the director's call task, mark reason, 14-day absence streaks with a "Check in" message | ✓ |
| 8 | Parent Segmentation | `#/retention/segmentation` | Filter builder + live count + saved segments + size chart | 12 fields, all/any matching, live count with reach and tuition value, matching table, save a segment, message the segment (skips opted-out and bouncing contacts), segment size chart | ✓ |
| 9 | Review Request | `#/retention/review-requests` | Funnel + eligibility rules + queue + recent reviews | Eligible → asked → opened → reviewed funnel, 4 eligibility switches (never filters by satisfaction), ask by text or email or "Ask all", recent reviews with an editable "AI draft" reply | ✓ |
| 10 | Parent Reactivation | `#/retention/reactivation` | Lapsed list + 3-step campaign + results | 9 families who left, sorted by fit, each with "why now" and an "AI draft" opening line, select and start a win-back, move through replied → visit → re-enrolled, editable campaign steps, results tiles | ✓ |

## Overview (`#/`)

| Card | Links to |
|---|---|
| KPI: families retained (12 mo) + sparkline | Feature 8 |
| KPI: re-enrolled for fall | Feature 6 |
| KPI: reminders sent this week + sparkline | Feature 3 |
| KPI: absences to follow up | Feature 7 |
| KPI: review rating | Feature 9 |
| KPI: families won back | Feature 10 |
| Today's queue (absences, birthdays, re-enrollment calls, complaint callback, bouncing email, win-back reply, reviews to answer) | Features 1, 5, 6, 7, 9, 10 |
| Families at risk (score from complaints, absence streaks, late payments, NPS, re-enrollment status, silence) | Feature 1 |
| Fall re-enrollment segmented bar | Feature 6 |
| What happened (activity feed) | Every feature |

Also: **Take the tour** (12 steps, one per feature plus an intro and an outro, with ←/→/Esc), global search (families, children, phone numbers), center switcher (Both / Cary / Apex, filters every screen), notifications, Settings with **Reset demo data**.

## Public website pages

None this round (the client asked for the dashboard only). When it is built, its forms should use the field names in `dashboard/assets/demo-data.js` (`families[].parent`, `.phone`, `.email`, `.children[].name/.dob`, `center`).
