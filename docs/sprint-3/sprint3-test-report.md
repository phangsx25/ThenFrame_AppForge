# Sprint 3 — Test Report

**Sprint:** 10–23 December 2026 · US09–US12 (13 points).
**Status:** test cases prepared from the proposed acceptance criteria (21 December 2026). No test has been run.
**Requirements:** [Sprint stories](sprint3-user-story.md).

| Session field | Value |
| --- | --- |
| Actual date / tester(s) | TBD |
| Branch / commit / deployment | TBD |
| Browser / device / viewport | TBD |
| Account roles and test data | TBD (no secrets) |

Tests are grouped by user story and reference the numbered acceptance criteria in the story document. Record actual execution dates and testers for each case; leave unexecuted cases as **Not run**. Existing supporting checks retain their original scope and do not automatically pass an acceptance criterion.

## US09 — AI FAQ assistant

Requirements: [US09 acceptance criteria](sprint3-user-story.md#us09--ai-faq-assistant).

### Acceptance test results

| Test ID | AC no. | Steps / test data | Expected result | Actual result | Status | Tester | Execution date | Evidence / defect |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| US09-AC01 | 1 | TBD | On any public page, the visitor can open the ThenFrame Assistant from the floating chat button, on phone and desktop. | Not recorded | Not run | TBD | TBD | TBD |
| US09-AC02 | 2 | TBD | When the visitor asks about packages, prices, services or studio details, the assistant answers from the studio's FAQ and package information, in English or Malay to match the question. | Not recorded | Not run | TBD | TBD | TBD |
| US09-AC03 | 3 | TBD | If the question is outside the FAQ or the assistant is not sure, it says so and shows a "Chat with the studio on WhatsApp" button. It never invents a price or date. | Not recorded | Not run | TBD | TBD | TBD |
| US09-AC04 | 4 | TBD | The assistant does not ask for the visitor's name, phone number or email. | Not recorded | Not run | TBD | TBD | TBD |
| US09-AC05 | 5 | TBD | If the assistant is unavailable, the visitor sees a clear message and the WhatsApp button, and the rest of the site still works. | Not recorded | Not run | TBD | TBD | TBD |
| US09-AC06 | 6 | TBD | If the visitor sends too many messages, they see a message to continue on WhatsApp. | Not recorded | Not run | TBD | TBD | TBD |

## US10 — Customer reviews (customer chooses whether to show)

Requirements: [US10 acceptance criteria](sprint3-user-story.md#us10--customer-reviews-customer-chooses-whether-to-show).

### Acceptance test results

| Test ID | AC no. | Steps / test data | Expected result | Actual result | Status | Tester | Execution date | Evidence / defect |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| US10-AC01 | 1 | TBD | The couple can submit a review with a display name, a rating from 1 to 5 stars and a comment (up to 500 characters), without an account. | Not recorded | Not run | TBD | TBD | TBD |
| US10-AC02 | 2 | TBD | The form has a "Show my review on the website" checkbox, unticked by default. | Not recorded | Not run | TBD | TBD | TBD |
| US10-AC03 | 3 | TBD | If the box is ticked, the review appears in the public reviews section straight away. | Not recorded | Not run | TBD | TBD | TBD |
| US10-AC04 | 4 | TBD | If the box is not ticked, the review is sent to the studio but is not shown on the website. | Not recorded | Not run | TBD | TBD | TBD |
| US10-AC05 | 5 | TBD | After submitting, the couple sees a thank-you message. | Not recorded | Not run | TBD | TBD | TBD |
| US10-AC06 | 6 | TBD | A missing rating, an empty comment or an over-long comment shows a clear error and nothing is saved. | Not recorded | Not run | TBD | TBD | TBD |
| US10-AC07 | 7 | TBD | The public reviews section shows public reviews newest first, with the average rating and the number of reviews. | Not recorded | Not run | TBD | TBD | TBD |

## US11 — Admin feedback link, review hiding and save counts

Requirements: [US11 acceptance criteria](sprint3-user-story.md#us11--admin-feedback-link-review-hiding-and-save-counts).

### Acceptance test results

| Test ID | AC no. | Steps / test data | Expected result | Actual result | Status | Tester | Execution date | Evidence / defect |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| US11-AC01 | 1 | TBD | On a booking, the admin can press "Send feedback link", which opens WhatsApp to the couple's number with a ready-made message containing the review form link. | Not recorded | Not run | TBD | TBD | TBD |
| US11-AC02 | 2 | TBD | The admin can also copy the feedback link to share it another way. | Not recorded | Not run | TBD | TBD | TBD |
| US11-AC03 | 3 | TBD | In the admin dashboard, the admin sees all reviews, both public and private, newest first, with the name, rating, comment, date and whether it is public. | Not recorded | Not run | TBD | TBD | TBD |
| US11-AC04 | 4 | TBD | The admin can hide a public review so it disappears from the website straight away, and can unhide it. | Not recorded | Not run | TBD | TBD | TBD |
| US11-AC05 | 5 | TBD | The admin collection list shows the number of saves for each collection. | Not recorded | Not run | TBD | TBD | TBD |
| US11-AC06 | 6 | TBD | Only the logged-in admin can see the reviews list, hide or unhide reviews, and see the save counts. | Not recorded | Not run | TBD | TBD | TBD |

## US12 — "Most Loved" section

Requirements: [US12 acceptance criteria](sprint3-user-story.md#us12--most-loved-section).

### Acceptance test results

| Test ID | AC no. | Steps / test data | Expected result | Actual result | Status | Tester | Execution date | Evidence / defect |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| US12-AC01 | 1 | TBD | When a visitor saves an album, its save count goes up by 1. When they unsave it, the count goes down by 1, never below 0. | Not recorded | Not run | TBD | TBD | TBD |
| US12-AC02 | 2 | TBD | The home page has Latest and Most Loved tabs. | Not recorded | Not run | TBD | TBD | TBD |
| US12-AC03 | 3 | TBD | The Most Loved tab shows up to 6 published collections with the most saves, highest first, each with its ❤️ count. | Not recorded | Not run | TBD | TBD | TBD |
| US12-AC04 | 4 | TBD | Clicking a collection opens it, the same as in the portfolio. | Not recorded | Not run | TBD | TBD | TBD |
| US12-AC05 | 5 | TBD | When fewer than 3 collections have saves, only the Latest tab is shown. | Not recorded | Not run | TBD | TBD | TBD |
| US12-AC06 | 6 | TBD | The section works on phone and desktop. | Not recorded | Not run | TBD | TBD | TBD |

## Session outcome and follow-up

Record cleanup, defects, fix commits and retest outcomes. Summarize passes, failures, outstanding checks and the actual acceptance decision after execution. Include invalid inputs, failure handling, role restrictions and phone/desktop checks. Shared development evidence remains in [VERIFICATION.md](../VERIFICATION.md).
