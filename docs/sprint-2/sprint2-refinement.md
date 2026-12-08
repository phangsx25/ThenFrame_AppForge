# Sprint 2 — Backlog Refinement Record

**Sprint:** 19 November–9 December 2026 · US05–US07.
**Status:** Three refinements recorded (29 November and 4 December 2026); Product Owner decisions pending.
**Source:** [Sprint stories](sprint2-user-story.md), [product backlog](../PRODUCT_BACKLOG.md).

## Refinements

All Sprint 2 refinements in one table. R1 (29 November): Phang turned the studio decisions from Sprint 1 [Refinement 3](../sprint-1/sprint1-refinement.md#refinement-3--19-november-2026-studio-follow-up) (19 Nov) into US05/US06 acceptance criteria while building them. R2 (4 December): Phang reviewed the built US05/US06 flow against the user stories; the studio's package list became available. R3 (4 December): Phang re-planned the AI stories while preparing Sprint 3, after the original US08–US09 were retired.

| Ref. | Date | Item / US | Previous requirement or priority | Proposed change | Reason / evidence | Product Owner decision | Owner / follow-up |
| --- | --- | --- | --- | --- | --- | --- | --- |
| R1 | 29 Nov | US05 | Enquiry sent straight to the studio's WhatsApp; email as an optional backup later (Refinement 3) | The enquiry is saved first, then WhatsApp opens with the details filled in. The reference number is shown to the customer and included in the message so the studio can find the record; customers cannot track their status with it. At most 3 enquiries per phone number in 10 minutes. Email backup not built | Saving first lets the admin track every enquiry (US06) even if the customer never presses send. Track booking was removed (Refinement 3) | WhatsApp handoff confirmed by the studio; saving first and the criteria wording pending | |
| R1 | 29 Nov | US05 | Choose a preferred colour or style | Customers tick their saved portfolio albums as the preferred style; album links are sent to the studio | The studio has not given a style list; real albums show the style more clearly | Pending | |
| R1 | 29 Nov | US05 | Choose package options | Message field for requirements; package options added once the studio provides them | Package list not provided | Pending | |
| R1 | 29 Nov | US06 | Pending / Under review / Confirmed / Rejected | New → Booked → Completed, or New → Declined; a booking can go back to New and a declined enquiry can be reopened | Studio: "keep it simple; everything goes through WhatsApp" (Refinement 3) | Pending | |
| R1 | 29 Nov | US06 | Schedule online/offline consultations in the system | Removed; consultations arranged on WhatsApp | Studio: everything goes through WhatsApp (Refinement 3) | Studio agreed on 19 Nov; criteria wording pending | |
| R1 | 29 Nov | US06 | Availability checked by time slots, enforced in the database | Same-day clash warning when confirming a booking; the admin decides | The studio's daily capacity is not confirmed | Pending | |
| R1 | 29 Nov | US06 | Not specified | Admin saves the Google Drive link when the photos are delivered and can resend it on WhatsApp | US08–US09 retired: the studio sends full-quality files directly (Refinement 3) | Pending | |
| R1 | 29 Nov | Reference / phone rules | `TF-ENQ-000001`; phone saved as `+60…` | `TF-0001`; phone saved as typed | Simpler format already in use | Pending | |
| R2 | 4 Dec | US05 | Choose Photography, Videography or Combo (not built) | Required choice in the form; shown to the admin and in the WhatsApp message | Listed in the Sprint 2 clarifications | Pending | |
| R2 | 4 Dec | US05 | Preferred event date(s), up to 3 in the form | One event date per enquiry; other days go in the message | One date per enquiry makes clashes clear | Pending | |
| R2 | 4 Dec | US06 | Clash warning only when confirming | New enquiries whose date is already booked are also flagged in the list | The admin sees the clash before replying | Pending | |
| R2 | 4 Dec | US06 | Payments and deposits not in scope | Manual payment record: total price, deposit received, payment status (Unpaid / Deposit paid / Fully paid); totals on the dashboard; no online payment | The admin needs to see who still owes money | Pending | |
| R2 | 4 Dec | US05 | Package options added once the studio provides them (Refinement 1) | Customers tick a package and add-ons with prices and deposits and see an estimated total; ticking a package chooses the service; the admin's total starts from the estimate | The studio's packages, prices and deposit terms are published on its package page (thenframecreative.com/#/packages) | Pending | |
| R2 | 4 Dec | US06 | "…update their status, so that I do not miss any customer" | "…update their status and record payments and delivery, so that I do not miss any customer or payment" | The story now covers the payment record and Drive link | Pending | |
| R3 | 4 Dec | US10 (AI booking enquiry summaries) | Admin AI summaries of enquiries, Sprint 4 | Replaced by a new story: AI helps the customer write the enquiry message from the albums and package they chose | The customer knows what they like but not how to describe it; the studio receives a clearer message | Pending | |
| R3 | 4 Dec | Story numbers | US08–US09 retired (19 Nov); AI stories US10–US11; feedback US12 | Numbers reused: US08 = AI FAQ assistant (was US11), US09 = AI help writing the enquiry message, US10 = ratings and feedback (was US12) | Keep the active stories numbered consecutively; mapping recorded in the product backlog | Pending | |
| R3 | 4 Dec | Sprint 3 and 4 scope | Sprint 3 to be planned; Sprint 4 = US10–US12 | Sprint 3 = US08–US09 (10 points); Sprint 4 = US10 (3 points) | Sprint 3 was empty after the retirement | Pending | |

Story points for US05 and US06 are unchanged (8 each). The database changes for the service type and payment record are applied only after approval.

Record actual outcomes, including a decision to make no changes. Add approved requirement changes to the shared backlog and task changes to [GitHub Projects](https://github.com/users/phangsx25/projects/1). New suggestions do not automatically change current sprint scope.

## Supplied pre-sprint refinement — local alignment on 15 November 2026

The contributor supplied a revised backlog labelled 11 November. No completed Sprint 2 meeting is claimed. Team/Product Owner approval remains pending. US06 now includes consultations and confirmation (8 points); US07 is heritage education (3 points). US05 remains 8 points, giving a 19-point Sprint 2 forecast. Later story IDs and forecasts follow the [mapping](../PRODUCT_BACKLOG.md#backlog-refinement-and-story-mapping). The existing confirmed sprint dates are retained.

Detailed US05–US07 criteria and blank-owner tasks are transcribed into the story document; the test report contains matching Not run cases. Package rules, availability/consultation rules, communication channels and cultural sources remain to be confirmed. No GitHub Projects change or publication is part of this local alignment.
