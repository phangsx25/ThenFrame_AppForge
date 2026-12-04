# Sprint 2 — Test Report

**Sprint:** 19 November–9 December 2026 · US05–US07.
**Status:** Manual acceptance cases prepared. Testing takes place during Sprint 2.
**Requirements:** [Sprint stories](sprint2-user-story.md). US05 and US06 criteria follow the 29 November and 4 December 2026 revisions; team/Product Owner confirmation and actual execution are pending.

| Session field | Value |
| --- | --- |
| Actual date / tester(s) | TBD |
| Branch / commit / deployment | TBD |
| Browser / device / viewport | TBD |
| Account roles and test data | TBD (no secrets) |

Tests are grouped by user story and reference the numbered acceptance criteria in the story document. Record actual execution dates and testers for each case; leave unexecuted cases as **Not run**. Existing supporting checks retain their original scope and do not automatically pass an acceptance criterion.

## US05 — Booking enquiry form

Requirements: [US05 acceptance criteria](sprint2-user-story.md#us05--booking-enquiry-form).

### Acceptance test results

| Test ID | AC no. | Steps / test data | Expected result | Actual result | Status | Tester | Execution date | Evidence / defect |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| US05-AC01 | 1 | TBD | Customers can choose Photography, Videography, or Combo Photo & Video. | Not recorded | Not run | TBD | TBD | TBD |
| US05-AC02 | 2 | TBD | Customers can choose their event type. | Not recorded | Not run | TBD | TBD | TBD |
| US05-AC03 | 3 | TBD | Customers enter one event date (today or later), the venue and their name, phone number and email. Other days of a multi-day event go in the message. | Not recorded | Not run | TBD | TBD | TBD |
| US05-AC04 | 4 | TBD | Customers can tick their saved portfolio albums as their preferred style; the chosen albums are linked in the enquiry and in the WhatsApp message. | Not recorded | Not run | TBD | TBD | TBD |
| US05-AC05 | 5 | TBD | Customers can tick a package and add-ons from the studio's package list (prices and deposits shown) and see an estimated total; ticking a package chooses the matching service. They can add other requirements in a message. | Not recorded | Not run | TBD | TBD | TBD |
| US05-AC06 | 6 | TBD | The system displays an error when required information is missing or invalid. | Not recorded | Not run | TBD | TBD | TBD |
| US05-AC07 | 7 | TBD | A successful enquiry is saved, the customer sees its reference number (for example TF-0012), and WhatsApp opens with the enquiry filled in. | Not recorded | Not run | TBD | TBD | TBD |
| US05-AC08 | 8 | TBD | If saving fails, an error is shown and the customer can still send the enquiry on WhatsApp; repeated enquiries from one phone number are limited to 3 in 10 minutes. | Not recorded | Not run | TBD | TBD | TBD |

## US06 — Enquiry list and status

Requirements: [US06 acceptance criteria](sprint2-user-story.md#us06--enquiry-list-and-status).

### Acceptance test results

| Test ID | AC no. | Steps / test data | Expected result | Actual result | Status | Tester | Execution date | Evidence / defect |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| US06-AC01 | 1 | TBD | Admin can view all enquiries in one list with the service, package, add-ons, estimate, event type, event date, venue, contact details, message and liked albums. | Not recorded | Not run | TBD | TBD | TBD |
| US06-AC02 | 2 | TBD | Admin can filter the list by All, New, Booked, Completed or Declined; the same actions are available in every tab. | Not recorded | Not run | TBD | TBD | TBD |
| US06-AC03 | 3 | TBD | Admin sees a warning when a new enquiry's date is already booked, and again when confirming a booking on that date. | Not recorded | Not run | TBD | TBD | TBD |
| US06-AC04 | 4 | TBD | Admin can move an enquiry from New to Booked to Completed, or from New to Declined; a booking can return to New and a declined enquiry can be reopened. | Not recorded | Not run | TBD | TBD | TBD |
| US06-AC05 | 5 | TBD | When confirming a booking, admin sees the customer's package, add-ons and estimate, and records package notes, total price (starting from the estimate), deposit received and payment status (Unpaid, Deposit paid, Fully paid), and can update the payment later. The dashboard shows payments received and the balance to collect. Payment itself is taken outside the website. | Not recorded | Not run | TBD | TBD | TBD |
| US06-AC06 | 6 | TBD | When marking a booking as delivered, admin saves the Google Drive link and can resend it to the customer on WhatsApp. | Not recorded | Not run | TBD | TBD | TBD |
| US06-AC07 | 7 | TBD | Status, booking and payment updates are saved in the database and still shown after reloading. | Not recorded | Not run | TBD | TBD | TBD |
| US06-AC08 | 8 | TBD | Only studio admins can view or change enquiries. | Not recorded | Not run | TBD | TBD | TBD |

## US07 — Traditional Malay wedding heritage guide

Requirements: [US07 acceptance criteria](sprint2-user-story.md#us07--traditional-malay-wedding-heritage-guide).

### Acceptance test results

| Test ID | AC no. | Steps / test data | Expected result | Actual result | Status | Tester | Execution date | Evidence / defect |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| US07-AC01 | 1 | TBD | Visitors can access the heritage guide without logging in. | Not recorded | Not run | TBD | TBD | TBD |
| US07-AC02 | 2 | TBD | Visitors can browse information about traditional Malay wedding attire and customs. | Not recorded | Not run | TBD | TBD | TBD |
| US07-AC03 | 3 | TBD | Visitors can read descriptions explaining the meaning of different wedding traditions. | Not recorded | Not run | TBD | TBD | TBD |
| US07-AC04 | 4 | TBD | The content is organized into clear sections for easy browsing. | Not recorded | Not run | TBD | TBD | TBD |
| US07-AC05 | 5 | TBD | Text and images display correctly on mobile and desktop devices. | Not recorded | Not run | TBD | TBD | TBD |
| US07-AC06 | 6 | TBD | The system displays an appropriate message if no heritage content is available. | Not recorded | Not run | TBD | TBD | TBD |
| US07-AC07 | 7 | TBD | Heritage information is checked for accuracy before publication. | Not recorded | Not run | TBD | TBD | TBD |

## Session outcome and follow-up

Record cleanup, defects, fix commits and retest outcomes. Summarize passes, failures, outstanding checks and the actual acceptance decision after execution. Include invalid inputs, failure handling, role restrictions and phone/desktop checks. Shared development evidence remains in [VERIFICATION.md](../VERIFICATION.md).
