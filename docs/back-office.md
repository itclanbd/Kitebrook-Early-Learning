# Back office: what the real build needs behind each screen

The prototype fakes everything in the browser. This is what a real build of the **Automated Parent Retention System** needs, screen by screen, so the work can be scoped.

## Shared foundation
- **Data model:** `Center`, `Room` (age band, tuition, teacher per center), `Family` (parents, contacts, language, preferred channel, consent flags), `Child` (DOB, room, schedule, usual arrival), `Message` (channel, direction, status, template, automation id), `Task` (owner, due, source), `Event`, `RSVP`, `Review`, `Segment` (saved rule JSON), `Campaign` + `CampaignEnrollment`, `AuditLog`.
- **Integrations:** SMS provider with 10DLC registration for US business texting (for example Twilio or Telnyx), with delivery receipts and inbound webhooks for replies and STOP/START; a transactional email provider (for example Postmark or SendGrid) with open, click and bounce webhooks; the center's childcare management system (attendance sign-in, billing, enrollment) as the source of truth for children, attendance and payments; Google Business Profile and Facebook for reviews and replies.
- **Scheduler:** a job runner that evaluates automation rules every minute, respects quiet hours (8 PM–7 AM by default) and per-family opt-outs, and keeps both a dedupe key per family and trigger and a send log.
- **Roles:** director (both centers), assistant director (one center), teacher (their room's children only: progress and observations), family coordinator.
- **Compliance:** TCPA consent capture for texts (keep a record of how and when each family opted in) and CAN-SPAM unsubscribe for emails. Child data stays private: no photos are shared without media consent, and progress notes go only to authorized guardians.

## Per screen

| # | Screen | Needs |
|---|---|---|
| 1 | Parent Communication History | One `Message` table fed by the SMS/email webhooks, call logging (manual, or a telephony integration later), notes, billing events synced from the billing system; full-text search; guardian-level permissions |
| 2 | Child Progress Tracking | Milestone framework per age band (mapped to the NC Foundations for Early Learning and Development, to confirm with the client), teacher mobile UI, observations with optional photos (consent-checked), a monthly note generator with director approval |
| 3 | Automated SMS Reminders | Rule engine (trigger, conditions, action, delay, escalation), template store with merge fields, segment cost estimator, test send, delivery and reply tracking, retries for failures |
| 4 | Email Reminders | Template editor with versioning, rendered preview (MJML or similar), triggers tied to the scheduler, open and click tracking, bounce suppression that writes back to the family record |
| 5 | Birthday & Event Notifications | DOB-based daily job, per-child opt-out, event model with audience (center/room), RSVP links (signed, no login), evening-before reminders, calendar export (ICS) |
| 6 | Re-enrollment Reminder | Next-year room projection from DOB and the NC kindergarten cutoff, enrollment period settings (open date, deadline, waitlist release), parent form (e-signature, deposit through billing), stage tracking, cadence automation ending in a director task |
| 7 | Absence Follow-up | Live attendance feed from sign-in, each child's usual arrival time, the 30-min trigger, reply parsing (or a quick-reply link), call-task escalation, a streak calculator (rolling 14 school days) |
| 8 | Parent Segmentation | Query builder over family, child and attendance fields, saved segments, preview counts, bulk send through the same consent filters, an audit trail of who messaged whom |
| 9 | Review Request | Eligibility job (tenure, open complaints, last asked, consent), short links per center review page, click tracking, review import and reply posting via the Google Business Profile and Facebook APIs, AI reply drafts (Claude API) that a person approves before posting. Never filter by satisfaction (review gating) |
| 10 | Parent Reactivation | Lapsed-family list from withdrawals with reason codes, a fit score (age, sibling DOBs, reason vs. what has changed, distance), multi-step campaigns that stop on reply, AI-drafted opening lines (Claude API) that a person approves, outcome tracking into re-enrollment |
| – | Overview | Aggregations for the KPIs, a risk score service (explainable: each reason is shown), task queue, activity feed from the audit log |

## Not in the prototype, needed for launch
Real authentication (SSO or email + 2FA), staff management, consent capture forms, data import from the existing system, message cost reporting, and backups and data retention rules.
