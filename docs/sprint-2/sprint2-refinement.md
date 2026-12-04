# Sprint 2 — Backlog Refinement Record

**Sprint:** 19 November–9 December 2026 · US05–US07.
**Status:** Proposals recorded on 29 November and 4 December 2026; Product Owner decisions pending.
**Source:** [Sprint stories](sprint2-user-story.md), [product backlog](../PRODUCT_BACKLOG.md).

| Session field | Value |
| --- | --- |
| Actual date / time | TBD |
| Participants | TBD |
| Sprint goal / progress reviewed | TBD |

| Item / US | Previous requirement or priority | Proposed change | Reason / evidence | Product Owner decision | Owner / follow-up |
| --- | --- | --- | --- | --- | --- |
| TBD | TBD | TBD | TBD | TBD | TBD |

Record actual outcomes, including a decision to make no changes. Add approved requirement changes to the shared backlog and task changes to [GitHub Projects](https://github.com/users/phangsx25/projects/1). New suggestions do not automatically change current sprint scope.


## Supplied pre-sprint refinement — local alignment on 15 November 2026

The contributor supplied a revised backlog labelled 11 November. No completed Sprint 2 meeting is claimed. Team/Product Owner approval remains pending. US06 now includes consultations and confirmation (8 points); US07 is heritage education (3 points). US05 remains 8 points, giving a 19-point Sprint 2 forecast. Later story IDs and forecasts follow the [mapping](../PRODUCT_BACKLOG.md#backlog-refinement-and-story-mapping). The existing confirmed sprint dates are retained.

Detailed US05–US07 criteria and blank-owner tasks are transcribed into the story document; the test report contains matching Not run cases. Package rules, availability/consultation rules, communication channels and cultural sources remain to be confirmed. No GitHub Projects change or publication is part of this local alignment.

## Refinement 1 — 29 November 2026

| Session field | Value |
| --- | --- |
| Actual date | 29 November 2026 |
| Basis | Backend developer (Phang) turned the studio decisions from Sprint 1 [Refinement 3](../sprint-1/sprint1-refinement.md#refinement-3--19-november-2026-studio-follow-up) (19 Nov) into US05/US06 acceptance criteria while building them |
| Reason | Refinement 3 said to "refine at Sprint 2 planning" and "simplify scope at Sprint 2 planning"; the US05/US06 criteria were still from the earlier version |

| Item / US | Previous requirement or priority | Proposed change | Reason / evidence | Product Owner decision | Owner / follow-up |
| --- | --- | --- | --- | --- | --- |
| US05 | Enquiry saved with a confirmation message; no duplicates | Enquiry is saved, then opens the studio's WhatsApp with the details filled in; the reference number is kept for the studio's records only; at most 3 enquiries per phone number in 10 minutes | WhatsApp handoff and removal of Track booking confirmed by the studio (Refinement 3) | WhatsApp handoff confirmed by the studio; criteria wording pending | |
| US05 | Choose a preferred colour or style | Customers tick their saved portfolio albums as the preferred style; album links are sent to the studio | The studio has not given a style list; real albums show the style more clearly | Pending | |
| US05 | Choose package options | Message field for requirements; package options added once the studio provides them | Package list not provided | Pending | |
| US06 | Pending / Under review / Confirmed / Rejected | New → Booked → Completed, or New → Declined; a booking can go back to New and a declined enquiry can be reopened | Studio: "keep it simple; everything goes through WhatsApp" (Refinement 3) | Pending | |
| US06 | Schedule online/offline consultations in the system | Removed; consultations arranged on WhatsApp | Studio: everything goes through WhatsApp (Refinement 3) | Studio agreed on 19 Nov; criteria wording pending | |
| US06 | Availability checked by time slots, enforced in the database | Same-day clash warning when confirming a booking; the admin decides | The studio's daily capacity is not confirmed | Pending | |
| US06 | Not specified | Admin saves the Google Drive link when the photos are delivered and can resend it on WhatsApp | US08–US09 retired: the studio sends full-quality files directly (Refinement 3) | Pending | |
| Reference / phone rules | `TF-ENQ-000001`; phone saved as `+60…` | `TF-0001`; phone saved as typed | Simpler format already in use | Pending | |

## Refinement 2 — 4 December 2026

| Session field | Value |
| --- | --- |
| Actual date | 4 December 2026 |
| Basis | Backend developer (Phang) reviewed the built US05/US06 flow against the user stories |
| Reason | Gaps found: no service type, and with several dates the admin had to pick one; the studio needs to see who still owes money |

| Item / US | Previous requirement or priority | Proposed change | Reason / evidence | Product Owner decision | Owner / follow-up |
| --- | --- | --- | --- | --- | --- |
| US05 | Choose Photography, Videography or Combo (not built) | Required choice in the form; shown to the admin and in the WhatsApp message | Listed in the Sprint 2 clarifications | Pending | |
| US05 | Preferred event date(s), up to 3 in the form | One event date per enquiry; other days go in the message | One date per enquiry makes clashes clear | Pending | |
| US06 | Clash warning only when confirming | New enquiries whose date is already booked are also flagged in the list | The admin sees the clash before replying | Pending | |
| US06 | Payments and deposits not in scope | Manual payment record: total price, deposit received, payment status (Unpaid / Deposit paid / Fully paid); totals on the dashboard; no online payment | The admin needs to see who still owes money | Pending | |
| US06 | "…update their status, so that I do not miss any customer" | "…update their status and record payments and delivery, so that I do not miss any customer or payment" | The story now covers the payment record and Drive link | Pending | |

Story points are unchanged (US05: 8, US06: 8). The database changes for the service type and payment record are applied only after approval.
