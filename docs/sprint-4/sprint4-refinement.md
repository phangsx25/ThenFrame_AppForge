# Sprint 4 — Backlog Refinement Record

**Sprint:** 24 December 2026–6 January 2027 · US13–US17.
**Status:** One refinement recorded (30 December 2026). Product Owner decisions are pending.
**Source:** [Sprint stories](sprint4-user-story.md), [product backlog](../PRODUCT_BACKLOG.md).

| Session field | Value |
| --- | --- |
| Actual date / time | 30 December 2026 · [TO CONFIRM: time] |
| Participants | [TO CONFIRM] |
| Sprint goal / progress reviewed | Plan Sprint 4 from the backlog (US13, US14) and the Sprint 3 review feedback |

## Refinements

| Date | Item / US | Previous requirement or priority | Change | Reason / evidence | Product Owner decision | Owner / follow-up |
| --- | --- | --- | --- | --- | --- | --- |
| 30 Dec | Sprint 4 scope | US13 booking reminders and US14 English/BM toggle in the backlog, not refined, points TBC | Five stories, 16 points: US13 Must 2, US14 Could 5, US15 Should 2, US16 Should 2, US17 Must 5 | Sprint 4 planning from the backlog and the Sprint 3 review | Pending | Phang (stories); Awwab (board and burndown) |
| 30 Dec | US13 | Booking reminders | Confirmation and reminder messages opened in WhatsApp by the admin, with an Add to Google Calendar link; the Booking page records when each was sent | The studio talks to couples on WhatsApp | Pending | Phang (messages, Booking page) |
| 30 Dec | US13 | Every booking action is its own button on one long list | One tab per stage (New, Waiting for payment, Ready to deliver, Completed, Declined), a Send WhatsApp menu, and the same buttons on every row (design option F) | Too many buttons per row; the admin works stage by stage | Pending | Phang (Booking page) |
| 30 Dec | US13 | A booking's date and price cannot be changed after confirming | Change date with a calendar that refuses days already booked; a private price note for discounts or extras (never sent to the couple) | Couples move dates and agree prices on WhatsApp | Pending | Phang (migration and Booking page) |
| 30 Dec | Enhancement (not a story, no points) | The admin chooses the payment status by hand | Payment status worked out from the agreed total and the payments received, with deposit and balance buttons | Sprint 3 review feedback | Pending | Phang |
| 30 Dec | Defect: enquiry not sent on WhatsApp | An enquiry shows as New even when the customer never sent the WhatsApp message; first fix (customer confirms, unconfirmed ones deleted after 48 hours) | First fix withdrawn. The studio contacts every new enquiry itself; sending on WhatsApp is optional; the reply starts with the customer's full request | The studio already contacts every customer; nothing should depend on the customer pressing send | Pending | Phang |
| 30 Dec | Duplicate enquiries | Every form send kept as a separate New enquiry; a "Same number as" note on the Booking page | A new enquiry replaces the same number's older New ones (booked, completed and declined kept); no timed deletion; the "Same number as" note removed; flood guard stays at 3 sends per 10 minutes | The studio only needs the customer's latest request | Pending | Phang (database) |
| 30 Dec | US15 (new) | — | The enquiry form keeps a draft (30 days), asks to continue or start new, and shows what happens next after sending | Customers who leave the form lose what they typed | Pending | Phang; Awwab (testing) |
| 30 Dec | US16 (new) | — | As a newlywed couple, share a list of saved albums with family by link; the shared page shows public albums only | Couples choose albums together with family | Pending | Ezz, Munif, Naqyuddin; Awwab (testing) |
| 30 Dec | US17 (new) | — | Monthly report for the admin: enquiries, bookings, payments, reviews, most saved albums; print and CSV; admin only; no AI summary | The studio needs a monthly view; AI was not requested | Pending | Naqyuddin (queries); Phang (security); Munif (page); Ezz (print and CSV); Awwab (testing) |

Record actual outcomes, including a decision to make no changes. Add approved requirement changes to the shared backlog and task changes to [GitHub Projects](https://github.com/users/phangsx25/projects/1). New suggestions do not automatically change current sprint scope.
