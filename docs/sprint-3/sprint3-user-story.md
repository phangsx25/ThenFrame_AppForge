# Sprint 3 — User Story Details

AI Help Writing the Enquiry Message and AI FAQ Assistant

- Stories: US08–US10
- Planned dates: 10–23 December 2026.
- Basis: contributor-supplied refined backlog; [story mapping and approval status](../PRODUCT_BACKLOG.md#backlog-refinement-and-story-mapping).
- Status: US10 has proposed acceptance criteria; US09 is a template. No implementation or acceptance is claimed.
- Numbering: renumbered on 10 December 2026: US08 is the new admin heritage management story (split from US07); the AI FAQ assistant is now US09 and AI help writing the enquiry message US10. The original US08–US09 (private albums) were retired on 19 November 2026; see the [story mapping](../PRODUCT_BACKLOG.md#backlog-refinement-and-story-mapping).

## US08 — Admin heritage content management

**Test results:** [US08 test report](sprint3-test-report.md#us08--admin-heritage-content-management).

**User story:** As the ThenFrame studio admin, I want to add, edit and delete heritage guide sections, so that the guide stays accurate and up to date without changing code.

**Priority:** Should · **Estimate:** 2 points · **Planned sprint:** 3 · **Evidence:** SULAM01 · **New:** 10 December 2026, split from US07 (US07 covers only the visitor view; its AC7 moved here as AC3)

### Acceptance criteria

1. Only a logged-in admin can open Heritage in the studio menu (`#/admin/heritage`).
2. The admin can add a section with a topic, title, summary, body, image link and order.
3. A section cannot be published without a source and a "Checked by" name.
4. The admin can edit a section, and the change shows on `#/heritage` after saving.
5. The admin can delete a section after confirming, and it no longer shows on `#/heritage`.
6. Unpublished (draft) sections are not shown to visitors.

### Tasks

| Task | Responsible member(s) | Completion evidence |
| --- | --- | --- |
| Build the admin heritage editor (add, edit, delete) | Munif, Phang | Working editor on `#/admin/heritage` |
| Test the editor and the publishing rules | Awwab | Test results |

## US09 — AI FAQ assistant

**Test results:** [US09 test report](sprint3-test-report.md#us09--ai-faq-assistant). Expected evidence remains in the task table; record actual outcomes in the linked report.

**User story:** As a newlywed couple or visitor, I want to interact with an AI assistant to get instant answers to common questions (FAQ) about packages and studio information, so that I can get quick information anytime without waiting for manual replies.

**Priority:** Could · **Estimate:** 5 points · **Planned sprint:** 3 · **Evidence:** ASM01 · **Previously:** US11

### Scope — template

- In scope: TBD.
- Out of scope: TBD.
- Permissions, data rules and failure handling: TBD.

**Dependencies and risks:**

- Dependencies: TBD.
- Risks: TBD.

### Acceptance criteria — template

| ID | Given | When | Then |
| --- | --- | --- | --- |
| US09-AC01 | TBD | TBD | TBD |

### Tasks — template

| Task | Responsible member(s) | Completion evidence |
| --- | --- | --- |
| TBD | TBD on Kanban | TBD |

### Verification and review — template

- Happy path: TBD.
- Invalid input / failure cases: TBD.
- Unauthorized access cases: TBD.
- Phone and desktop checks: TBD.
- Test / staging evidence: TBD.
- Product Owner review and decision: TBD (not recorded).
- Open questions / risks: TBD.

## US10 — AI help writing the enquiry message

**Test results:** [US10 test report](sprint3-test-report.md#us10--ai-help-writing-the-enquiry-message). Expected evidence remains in the task table; record actual outcomes in the linked report.

**User story:** As a customer, I want the AI to write my enquiry message from the albums and package I chose, so that I can describe my preferred style to the studio even if I don't know how to put it into words.

**Priority:** Could · **Estimate:** 5 points · **Planned sprint:** 3 · **Evidence:** ASM01

### Scope

- In scope: a "Help me describe my style" button on the US05 enquiry form that drafts the message from the ticked saved albums (a few photos each) and the chosen service, package and event type; editing and redrafting; usage limits; logging AI use for evidence.
- Out of scope: sending anything automatically; AI on the admin side.
- Data rules: only album photos and the package choice are sent to the AI (Gemini free tier); never the customer's name, phone number or email.

**Dependencies and risks:**

- Depends on US05 (enquiry form, saved albums and packages).
- The AI may describe a style inaccurately; the customer always reviews the draft before sending.
- Free-tier limits and availability; the form must work without the AI.

### Acceptance criteria (proposed 4 December 2026, pending Product Owner approval)

1. In the enquiry form, the customer can press "Help me describe my style" once they have ticked at least one saved album.
2. The AI writes a short draft into the message box, based on photos from the ticked albums and the chosen service, package and event type.
3. The customer can edit the draft, ask for a new one, or send it unchanged; it is included in the WhatsApp message.
4. The customer's name, phone number and email are never sent to the AI.
5. If the AI is unavailable or the limit is reached, a clear message appears and the form still works without it.
6. Drafts are limited per visit and per day.

### Tasks

| Task | Responsible member(s) | Completion evidence |
| --- | --- | --- |
| Design the draft button and states on the enquiry form | TBD on Kanban | UI screenshots |
| Build the AI draft function (album photos and package to Gemini) | TBD on Kanban | Working function |
| Add limits, privacy checks and AI usage logging | TBD on Kanban | Logs and limit checks |
| Test drafts, editing, failures and privacy | TBD on Kanban | Test results |

## Refinement and completion

Replace TBD entries during refinement. Apply the [Definition of Done](../PRODUCT_BACKLOG.md#definition-of-done), using Vitest and appropriate actual integration/manual checks. Record decisions without treating proposals as acceptance.
