# Sprint 3 — Test Report

**Sprint:** 10–23 December 2026 · US08–US09, US11.
**Status:** US09 cases prepared from its proposed criteria; US08 pending refinement. No test has been run.
**Requirements:** [Sprint stories](sprint3-user-story.md). Refine and agree acceptance criteria before filling test cases; the supplied refinement defines detailed criteria for US01–US07.

| Session field | Value |
| --- | --- |
| Actual date / tester(s) | TBD |
| Branch / commit / deployment | TBD |
| Browser / device / viewport | TBD |
| Account roles and test data | TBD (no secrets) |

Tests are grouped by user story and reference the numbered acceptance criteria in the story document. Record actual execution dates and testers for each case; leave unexecuted cases as **Not run**. Existing supporting checks retain their original scope and do not automatically pass an acceptance criterion.

## US08 — AI FAQ assistant

Requirements: [US08 acceptance criteria](sprint3-user-story.md#us08--ai-faq-assistant).

### Acceptance test results

| Test ID | AC no. | Steps / test data | Expected result | Actual result | Status | Tester | Execution date | Evidence / defect |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| US08-TBD | TBD — refine first | TBD | TBD | Not recorded | Not run | TBD | TBD | TBD |

## US09 — AI help writing the enquiry message

Requirements: [US09 acceptance criteria](sprint3-user-story.md#us09--ai-help-writing-the-enquiry-message).

### Acceptance test results

| Test ID | AC no. | Steps / test data | Expected result | Actual result | Status | Tester | Execution date | Evidence / defect |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| US09-AC01 | 1 | TBD | In the enquiry form, the customer can press "Help me describe my style" once they have ticked at least one saved album. | Not recorded | Not run | TBD | TBD | TBD |
| US09-AC02 | 2 | TBD | The AI writes a short draft into the message box, based on photos from the ticked albums and the chosen service, package and event type. | Not recorded | Not run | TBD | TBD | TBD |
| US09-AC03 | 3 | TBD | The customer can edit the draft, ask for a new one, or send it unchanged; it is included in the WhatsApp message. | Not recorded | Not run | TBD | TBD | TBD |
| US09-AC04 | 4 | TBD | The customer's name, phone number and email are never sent to the AI. | Not recorded | Not run | TBD | TBD | TBD |
| US09-AC05 | 5 | TBD | If the AI is unavailable or the limit is reached, a clear message appears and the form still works without it. | Not recorded | Not run | TBD | TBD | TBD |
| US09-AC06 | 6 | TBD | Drafts are limited per visit and per day. | Not recorded | Not run | TBD | TBD | TBD |

## US11 — Admin heritage content management

Requirements: [US11 acceptance criteria](sprint3-user-story.md#us11--admin-heritage-content-management). Delete the test section afterwards.

### Acceptance test results

| Test ID | AC no. | Steps / test data | Expected result | Actual result | Status | Tester | Execution date | Evidence / defect |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| US11-AC01 | 1 | Without logging in, open `#/admin/heritage`; then log in as admin and open Heritage. | Logged out, the editor does not open; as admin it does. | Not recorded | Not run | Awwab | TBD | TBD |
| US11-AC02 | 2 | Add a section with every field filled, without ticking Publish, and save. | The section is saved and listed as a draft. | Not recorded | Not run | Awwab | TBD | TBD |
| US11-AC03 | 3 | Tick Publish with Source or "Checked by" empty; then fill both in. | Publishing is refused until both are filled; then it saves and shows on `#/heritage`. | Not recorded | Not run | Awwab | TBD | TBD |
| US11-AC04 | 4 | Edit the published section's title and save; open `#/heritage`. | The new title shows on `#/heritage`. | Not recorded | Not run | Awwab | TBD | TBD |
| US11-AC05 | 5 | Delete the test section and confirm; open `#/heritage`. | The section is gone from `#/heritage`. | Not recorded | Not run | Awwab | TBD | TBD |
| US11-AC06 | 6 | Save a draft, then open `#/heritage` logged out. | The draft is not shown. | Not recorded | Not run | Awwab | TBD | TBD |

## Session outcome and follow-up

Record cleanup, defects, fix commits and retest outcomes. Summarize passes, failures, outstanding checks and the actual acceptance decision after execution. Include invalid inputs, failure handling, role restrictions and phone/desktop checks. Shared development evidence remains in [VERIFICATION.md](../VERIFICATION.md).
