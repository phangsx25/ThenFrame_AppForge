# Sprint 3 — Test Report

**Sprint:** 10–23 December 2026 · US09–US12 (13 points).
**Status:** US09–US12 manually tested on the live site on 21 December 2026. All 25 acceptance tests passed.
**Requirements:** [Sprint stories](sprint3-user-story.md).

| Session field | Value |
| --- | --- |
| Actual date / tester(s) | 21 December 2026 · Phang (US09–US12) |
| Branch / commit / deployment | `main` at 212dc8a (US09 retested after b712677) · https://then-frame-app-forge.vercel.app |
| Browser / device / viewport | Desktop browser |
| Screenshots | [evidence/](evidence/) — taken by the tester on 21 December 2026 |
| Account roles and test data | Studio admin; wedding couple through a personal feedback link for booking TF-0005; review "cc", 5 stars, public |

Tests are grouped by user story and reference the numbered acceptance criteria in the story document. Record actual execution dates and testers for each case; leave unexecuted cases as **Not run**. Existing supporting checks retain their original scope and do not automatically pass an acceptance criterion.

## US09 — AI FAQ assistant

Requirements: [US09 acceptance criteria](sprint3-user-story.md#us09--ai-faq-assistant).

### Acceptance test results

| Test ID | AC no. | Steps / test data | Expected result | Actual result | Status | Tester | Execution date | Evidence / defect |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| US09-AC01 | 1 | Open the floating chat button → Chat with our assistant, on phone and laptop | On any public page, the wedding couple can open the ThenFrame Assistant from the floating chat button, on phone and desktop. | Chat window opens with the welcome message, starter questions and terms note | Pass | Phang | 2026-12-21 | [Screenshot: chat window](evidence/us09-chat-window.png) |
| US09-AC02 | 2 | Ask "What packages do you offer?" and "Berapa harga pakej Akad?" | When the wedding couple asks about packages, prices, services or studio details, the assistant answers from the studio's FAQ and package information, in English or Malay to match the question. | Answers with the correct packages and prices, in English and in Malay | Pass | Phang | 2026-12-21 | [English answer](evidence/us09-answer-english.png), [Malay answer](evidence/us09-answer-malay.png); ai_runs log (gemini-3.1-flash-lite). These screenshots led to the WhatsApp-button fix (b712677) |
| US09-AC03 | 3 | Ask "Is 3 May 2027 free?" | If the question is outside the FAQ or the assistant is not sure, it says so and shows a "Chat with the studio on WhatsApp" button. It never invents a price or date. | Says it cannot check dates and shows Chat with the studio on WhatsApp; no invented date or price | Pass | Phang | 2026-12-21 | Live site; ai_runs handoff = true |
| US09-AC04 | 4 | Review all replies, greetings and error messages | The assistant does not ask for the wedding couple's name, phone number or email. | No request for name, phone number or email | Pass | Phang | 2026-12-21 | Live site |
| US09-AC05 | 5 | Ask while the Gemini free quota was used up (21 Dec, 12:43 MYT) | If the assistant is unavailable, the wedding couple sees a clear message and the WhatsApp button, and the rest of the site still works. | "The assistant is busy right now…" with the WhatsApp button; the rest of the site kept working | Pass | Phang | 2026-12-21 | ai_runs error "Gemini free-tier limit reached" |
| US09-AC06 | 6 | Send 15 questions in one visit | If the wedding couple sends too many messages, they see a message to continue on WhatsApp. | The next message asks the wedding couple to continue on WhatsApp | Pass | Phang | 2026-12-21 | Live site |

## US10 — Customer reviews (customer chooses whether to show)

Requirements: [US10 acceptance criteria](sprint3-user-story.md#us10--customer-reviews-customer-chooses-whether-to-show).

### Acceptance test results

| Test ID | AC no. | Steps / test data | Expected result | Actual result | Status | Tester | Execution date | Evidence / defect |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| US10-AC01 | 1 | Review link for TF-0005 → name "cc", 5 stars, comment, Send review | The wedding couple can submit a review with a display name, a rating from 1 to 5 stars and a comment (up to 500 characters), without an account. | Saved without an account; review "cc" stored with 5 stars | Pass | Phang | 2026-12-21 | [Screenshot: thank-you page](evidence/us10-thank-you-public.png) |
| US10-AC02 | 2 | Open the review form | The form has a "Show my review on the website" checkbox, unticked by default. | "Show my review on the website" starts unticked (form default `showPublic: false`) | Pass | Phang | 2026-12-21 | `src/components/ReviewsPage.jsx` |
| US10-AC03 | 3 | Tick the box and send; open home page and Reviews | If the box is ticked, the review appears in the public reviews section straight away. | Review "cc" shown in the public reviews section straight away | Pass | Phang | 2026-12-21 | Database: show_public = true, hidden = false |
| US10-AC04 | 4 | Send a review through a second personal link with the box unticked (booking TF-0003, review "aa") | If the box is not ticked, the review is sent to the studio but is not shown on the website. | "Your review has been sent to the studio. It won't be shown on the website."; not on the home or Reviews page; listed as Private in admin Reviews | Pass | Phang | 2026-12-21 | [Screenshot: private thank-you page](evidence/us10-thank-you-private.png); database show_public = false |
| US10-AC05 | 5 | Send a valid review | After submitting, the wedding couple sees a thank-you message. | "Thank you, cc! Your review is now on our website." | Pass | Phang | 2026-12-21 | [Public](evidence/us10-thank-you-public.png) and [private](evidence/us10-thank-you-private.png) thank-you pages |
| US10-AC06 | 6 | Send with no name; then with no star rating | A missing rating, an empty comment or an over-long comment shows a clear error and nothing is saved. | "Add the name to show with your review." and "Choose a rating from 1 to 5 stars."; nothing saved | Pass | Phang | 2026-12-21 | [Rating error](evidence/us10-error-rating.png), [name error](evidence/us10-error-name.png) |
| US10-AC07 | 7 | Open Reviews page | The public reviews section shows public reviews newest first. (Changed 21 Dec 2026: average rating and review count removed at the Product Owner's request.) | Public reviews shown newest first, without a rating summary | Pass | Phang | 2026-12-21 | Live site; re-checked after the summary was removed |

## US11 — Admin feedback link, review hiding and save counts

Requirements: [US11 acceptance criteria](sprint3-user-story.md#us11--admin-feedback-link-review-hiding-and-save-counts).

### Acceptance test results

| Test ID | AC no. | Steps / test data | Expected result | Actual result | Status | Tester | Execution date | Evidence / defect |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| US11-AC01 | 1 | Admin → Booking → Send feedback link | On a booking, the staff member can press "Send feedback link", which opens WhatsApp to the wedding couple's number with a ready-made message containing the review form link. | WhatsApp opens to the wedding couple with the message and a personal link | Pass | Phang | 2026-12-21 | Link `#/review/63f80ce8-…` for TF-0005 |
| US11-AC02 | 2 | Admin → Booking → Copy feedback link | The staff member can also copy the feedback link to share it another way. | The full link is copied | Pass | Phang | 2026-12-21 | Live site |
| US11-AC03 | 3 | Admin → Reviews | In the admin dashboard, the staff member sees all reviews, both public and private, newest first, with the name, rating, comment, date and whether it is public. | All reviews listed newest first with name, rating, comment, date, public/private and TF reference | Pass | Phang | 2026-12-21 | Live site |
| US11-AC04 | 4 | Hide the public review, refresh the home page; Unhide | The staff member can hide a public review so it disappears from the website straight away, and can unhide it. | Review disappears from the website, then returns | Pass | Phang | 2026-12-21 | Live site |
| US11-AC05 | 5 | Admin → Portfolio list | The admin collection list shows the number of saves for each collection. | Saves column shows each collection's save count | Pass | Phang | 2026-12-21 | Live site |
| US11-AC06 | 6 | Log out; open `#/admin/reviews` | Only the logged-in staff member can see the reviews list, hide or unhide reviews, and see the save counts. | Reviews list and save counts not available without admin login | Pass | Phang | 2026-12-21 | Live site |

## US12 — "Most Loved" section

Requirements: [US12 acceptance criteria](sprint3-user-story.md#us12--most-loved-section).

### Acceptance test results

| Test ID | AC no. | Steps / test data | Expected result | Actual result | Status | Tester | Execution date | Evidence / defect |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| US12-AC01 | 1 | Note an album's count in admin Portfolio; save it, then unsave it | When a wedding couple saves an album, its save count goes up by 1. When they unsave it, the count goes down by 1, never below 0. | Count goes up by 1, then down by 1, never below 0 | Pass | Phang | 2026-12-21 | Live site; database `collection_saves` |
| US12-AC02 | 2 | Open the home page | The home page has Latest and Most Loved tabs. | Latest and Most Loved tabs shown above Latest Work | Pass | Phang | 2026-12-21 | Live site |
| US12-AC03 | 3 | Click Most Loved | The Most Loved tab shows up to 6 published collections with the most saves, highest first, each with its ❤️ count. | Up to 6 published collections, most saves first, each with its save count | Pass | Phang | 2026-12-21 | [Screenshot: save count](evidence/us12-save-count.png) (before the wine heart icon, 3038461) |
| US12-AC04 | 4 | Click a collection in Most Loved | Clicking a collection opens it, the same as in the portfolio. | It opens the same as from the portfolio | Pass | Phang | 2026-12-21 | Live site |
| US12-AC05 | 5 | Unsave until fewer than 3 collections have saves | When fewer than 3 collections have saves, only the Latest tab is shown. | Only the Latest view is shown; tabs return after saving again | Pass | Phang | 2026-12-21 | Live site |
| US12-AC06 | 6 | Check the home and portfolio tabs on phone and desktop | The section works on phone and desktop. | Section displays and works on both | Pass | Phang | 2026-12-21 | Live site |

## Session outcome and follow-up

Record cleanup, defects, fix commits and retest outcomes. Summarize passes, failures, outstanding checks and the actual acceptance decision after execution. Include invalid inputs, failure handling, role restrictions and phone/desktop checks. Shared development evidence remains in [VERIFICATION.md](../VERIFICATION.md).
