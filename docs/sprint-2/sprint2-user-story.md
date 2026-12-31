# Sprint 2 — User Story Details

Booking Enquiry Form, Enquiry List and Status, and Heritage Education

- Stories: US05–US08 (US08 added 10 December 2026)
- Planned dates: 19 November 2026 – 9 December 2026 (including the agreed holiday extension).
- Source: contributor-supplied refined backlog dated 11 November 2026.
- Reference: [Product backlog](../PRODUCT_BACKLOG.md).
- Requirements and templates do not establish implementation or acceptance. Track evidence in [VERIFICATION.md](../VERIFICATION.md).

Sprint goal: wedding couples submit service enquiries; studio staff review availability, arrange consultations and confirm details; wedding couples access a public Malay wedding heritage guide. *(Revised 29 November 2026, pending PO approval: consultations are arranged on WhatsApp instead of in the system; studio staff confirm bookings and record payments. See the [refinement record](sprint2-refinement.md#refinement-1--29-november-2026).)* Planned total: 19 points (8 + 8 + 3). Team and Product Owner approval remains pending.

The previous US07 consultation story is merged into US06. Current US07 is heritage education. No owners or completed tasks are inferred from blank fields in the supplied refinement.

## US05 — Booking enquiry form

**Updated 19 November 2026** ([Refinement 3](../sprint-1/sprint1-refinement.md#refinement-3--19-november-2026-studio-follow-up)): renamed and simplified after the studio follow-up. The enquiry is saved in the system and then opens the studio's WhatsApp; the staff member tracks each enquiry's status. The acceptance criteria below were revised on 29 November and 4 December 2026 ([Sprint 2 refinement](sprint2-refinement.md#refinement-1--29-november-2026)); Product Owner approval is pending.

**Test results:** [US05 test report](sprint2-test-report.md#us05--booking-enquiry-form). Expected evidence remains in the task table; record actual outcomes in the linked report.

**User story:** As a wedding couple, I want to send a booking enquiry with my event details without creating an account, so that the studio gets everything it needs in one message and can reply on WhatsApp.

**Priority:** Must · **Estimate:** 8 points · **Evidence:** INT01

### Acceptance criteria

1. Wedding couples can choose Photography, Videography, or Combo Photo & Video.
2. Wedding couples can choose their event type.
3. Wedding couples enter one event date (today or later), the venue and their name, phone number and email. Other days of a multi-day event go in the message.
4. Wedding couples can tick their saved portfolio albums as their preferred style; the chosen albums are linked in the enquiry and in the WhatsApp message.
5. Wedding couples can tick a package and add-ons from the studio's package list (prices and deposits shown) and see an estimated total; ticking a package chooses the matching service. They can add other requirements in a message.
6. The system displays an error when required information is missing or invalid.
7. A successful enquiry is saved, the wedding couple sees its reference number (for example TF-0012), and WhatsApp opens with the enquiry filled in.
8. If saving fails, an error is shown and the wedding couple can still send the enquiry on WhatsApp; repeated enquiries from one phone number are limited to 3 in 10 minutes.

**Dependencies and risks:**

- Requires the studio's existing enquiry requirements and confirmed service information.
- Requires a booking enquiry database.
- Package options and customization details need confirmation from ThenFrame.
- Booking availability checking depends on US06.
- Wedding couple information must be stored securely.

**Tasks:**

| Task | Responsible member(s) | Completion evidence |
| --- | --- | --- |
| Review the existing ThenFrame enquiry form | TBD on Kanban | Confirmed form requirements |
| Design service and booking enquiry pages | TBD on Kanban | UI screenshots |
| Create booking enquiry database structure | TBD on Kanban | Database schema |
| Develop service, event type and style selection | TBD on Kanban | Working enquiry form |
| Implement enquiry submission and data storage | TBD on Kanban | Saved enquiry records |
| Test form validation and submission | TBD on Kanban | Test results |

## US06 — Enquiry list and status

**Updated 19 November 2026** ([Refinement 3](../sprint-1/sprint1-refinement.md#refinement-3--19-november-2026-studio-follow-up)): renamed and simplified after the studio follow-up. The enquiry is saved in the system and then opens the studio's WhatsApp; the staff member tracks each enquiry's status. The acceptance criteria below were revised on 29 November and 4 December 2026 ([Sprint 2 refinement](sprint2-refinement.md#refinement-1--29-november-2026)); Product Owner approval is pending.

**Test results:** [US06 test report](sprint2-test-report.md#us06--enquiry-list-and-status). Expected evidence remains in the task table; record actual outcomes in the linked report.

**User story:** As a ThenFrame studio staff member, I want to see all booking enquiries in one list, update their status and record payments and delivery, so that I do not miss any wedding couple or payment.

**Priority:** Must · **Estimate:** 8 points · **Evidence:** INT01

### Acceptance criteria

1. Admin can view all enquiries in one list with the service, package, add-ons, estimate, event type, event date, venue, contact details, message and liked albums.
2. Admin can filter the list by All, New, Booked, Completed or Declined; the same actions are available in every tab.
3. Admin sees a warning when a new enquiry's date is already booked, and again when confirming a booking on that date.
4. Admin can move an enquiry from New to Booked to Completed, or from New to Declined; a booking can return to New and a declined enquiry can be reopened.
5. When confirming a booking, admin sees the wedding couple's package, add-ons and estimate, and records package notes, total price (starting from the estimate), deposit received and payment status (Unpaid, Deposit paid, Fully paid), and can update the payment later. The dashboard shows payments received and the balance to collect. Payment itself is taken outside the website.
6. When marking a booking as delivered, admin saves the Google Drive link and can resend it to the wedding couple on WhatsApp.
7. Status, booking and payment updates are saved in the database and still shown after reloading.
8. Only studio staff can view or change enquiries.

**Dependencies and risks:**

- Requires submitted wedding couple enquiries from US05.
- Requires secure admin authentication.
- Requires booking and payment database structures.
- Daily booking capacity and payment details need confirmation from ThenFrame.
- Incorrect booking status or scheduling information may cause conflicts.
- Wedding couple contact details must be protected from unauthorized access.

**Tasks:**

| Task | Responsible member(s) | Completion evidence |
| --- | --- | --- |
| Design booking management pages | TBD on Kanban | UI screenshots |
| Create booking and payment database structures | TBD on Kanban | Database schema |
| Develop enquiry list and details | TBD on Kanban | Working booking dashboard |
| Implement availability checking and status updates | TBD on Kanban | Working availability and status functions |
| Develop booking confirmation, payment record and delivery link | TBD on Kanban | Working booking, payment and delivery functions |
| Test booking management and access control | TBD on Kanban | Test results |

## US07 — Traditional Malay wedding heritage guide

**Test results:** [US07 test report](sprint2-test-report.md#us07--traditional-malay-wedding-heritage-guide). Expected evidence remains in the task table; record actual outcomes in the linked report.

**User story:** As a wedding couple or member of the community from any cultural background, I want to browse and learn about traditional Malay wedding attire and heritage stories on the website so that I can appreciate local Malay customs and explore traditional Malay wedding photography styles.

**Priority:** Should · **Estimate:** 3 points · **Evidence:** SULAM01

### Acceptance criteria

1. Wedding couples can access the heritage guide without logging in.
2. Wedding couples can browse information about traditional Malay wedding attire and customs.
3. Wedding couples can read descriptions explaining the meaning of different wedding traditions.
4. The content is organized into clear sections for easy browsing.
5. Text and images display correctly on mobile and desktop devices.
6. The system displays an appropriate message if no heritage content is available.

*AC7 (heritage checked before publication) moved to [US08](#us08--admin-heritage-content-management) on 10 December 2026, because it is a staff member task.*

**Dependencies and risks:**

- Requires reliable information about traditional Malay wedding attire and customs.
- Requires suitable images and permission to use them.
- Cultural information must be reviewed to avoid inaccurate explanations.
- Content preparation may require feedback from ThenFrame or knowledgeable sources.

**Tasks:**

| Task | Responsible member(s) | Completion evidence |
| --- | --- | --- |
| Research traditional Malay wedding attire and customs | TBD on Kanban | Research notes and sources |
| Design the heritage guide page | TBD on Kanban | UI screenshots |
| Develop the heritage guide | TBD on Kanban | Working heritage guide |
| Add educational content and approved images | TBD on Kanban | Displayed heritage content |
| Review accuracy and test responsiveness | TBD on Kanban | Review and test results |

## US08 — Admin heritage content management

**Test results:** [US08 test report](sprint2-test-report.md#us08--admin-heritage-content-management).

**User story:** As a ThenFrame studio staff member, I want to add, edit and delete heritage guide sections, so that the guide stays accurate and up to date without changing code.

**Priority:** Should · **Estimate:** 2 points · **Planned sprint:** 2 (added at the end of Sprint 2) · **Evidence:** SULAM01 · **New:** 10 December 2026, split from US07 (US07 covers only the wedding couple view; its AC7 moved here as AC3)

### Acceptance criteria

1. Only a logged-in admin can open Heritage in the studio menu (`#/admin/heritage`).
2. The staff member can add a section with a topic, title, summary, body, image link and order.
3. A section cannot be published without a source and a "Checked by" name.
4. The staff member can edit a section, and the change shows on `#/heritage` after saving.
5. The staff member can delete a section after confirming, and it no longer shows on `#/heritage`.
6. Unpublished (draft) sections are not shown to wedding couples.

### Tasks

| Task | Responsible member(s) | Completion evidence |
| --- | --- | --- |
| Build the admin heritage editor (add, edit, delete) | Munif, Phang | Working editor on `#/admin/heritage` |
| Test the editor and the publishing rules | Awwab | Test results |

## Evidence context

- **US05:** INT01 – The studio reported problems with manual booking management and client communication. The studio's existing enquiry form collects service type, event type, photography style, and referral source. Additional booking and package details require confirmation.
- **US06:** INT01 – The studio reported problems with manual booking management and client communication. The existing enquiry form collects service type, event type, preferred style, and referral source. Online booking management and consultation scheduling are proposed features. The detailed booking confirmation process requires further confirmation from ThenFrame.
- **US07:** SULAM01 – The project aims to provide educational content about traditional Malay wedding knowledge to the community. The heritage guide is a proposed feature, and its content requires reliable sources and review.

## Enquiry phone and reference rules

- Wedding couples may enter Malaysian mobile numbers without spaces, including a missing leading zero. For example, `0181234567` and `181234567` identify the same number; the form displays `0181234567` after validation. Existing `+60` and formatted inputs remain supported. Valid international numbers require an explicit country code.
- Save normalized phone numbers with their country code, and display Malaysian numbers locally without spaces. Phone validation checks numbering format; it is not an OTP or ownership check.
- Display a server-assigned reference such as `TF-ENQ-000001`. The database sequence produces unique, increasing references; gaps can occur after failed or retried transactions. Wedding couples cannot select or overwrite a reference.
- Existing enquiries receive references without changing their UUIDs or rewriting existing contact information. Retrying the same saved enquiry retains its reference. UUIDs remain internal retry keys and are not shown as the wedding couple reference.

## Booking availability and management rules

> **Proposed change, 29 November and 4 December 2026 (pending PO approval):** the built increment uses one event date per enquiry and warns about bookings on the same day instead of enforcing time intervals; consultation records are not built. The rules below are kept for reference until the Product Owner decides.

- Confirmed by the contributor on 16 November 2026: check event time intervals, not whole-day capacity. Overlapping confirmed events are rejected; adjacent bookings may share an end/start boundary. Times are entered and displayed in Asia/Kuala_Lumpur.
- Pending enquiries and consultations do not reserve event capacity. A staff member supplies a future start and later end when confirming. Each enquiry currently has one continuous reserved window, including its full reserved span for a multi-day event.
- The database enforces non-overlap and saves the reservation and Confirmed status together. Version checks reject stale admin edits. A failed confirmation or reschedule leaves the previously saved record intact.
- Studio staff can review Pending, Under review and Rejected enquiries; confirmed records remain Confirmed while their event times can be rescheduled without conflicts. Cancellation/reopening of confirmed bookings is not implemented in this increment.
- One consultation record per enquiry supports Online/Offline and Scheduled/Completed/Cancelled. Online requires a manually supplied HTTPS meeting link; Offline requires a location. Changes are saved and visible only to studio staff and the enquiry's wedding couple.
- Initial implementation allows manual booking confirmation without enforcing consultation completion. The studio's final consultation prerequisite, travel buffers, split multi-day slots and booking-cancellation rules still require agreement. No automatic WhatsApp/email notification or meeting-link generation is included.

## Clarifications before implementation

- **US05:** confirm required fields, event-date handling, budget/currency, referral sources and colour/style options with the studio. Service options are Photography, Videography and Combo Photo & Video. Videography selection does not require video uploads. Photography style is an enquiry preference, separate from portfolio event types.
- **Packages:** show options only if supplied by the studio. The refinement does not establish a full package-catalogue editor, automatic pricing, payments or deposits.
- **WhatsApp:** the supplied form was described as a WhatsApp enquiry flow. Confirm whether the website also offers a manual prefilled-message handoff, which number it uses and which details it shares. Automatic sending/delivery is not assumed.
- **US06:** timed non-overlap and Malaysia-time display are confirmed; agree travel buffers, split multi-day events and cancellation rules. Pending, Under Review, Confirmed and Rejected are examples in the supplied criteria; final transition rules require agreement.
- **Consultations and confirmation:** agree required online/offline details, rescheduling/cancellation rules and whether a completed consultation is mandatory. Confirm how wedding couples see status and receive confirmation, as described in the MVP workflow.
- **US07:** identify reliable cultural sources, a content reviewer and permitted images. Public educational content must be checked before publication. A CMS/admin heritage editor is not specified by this refinement.

## Verification and completion

Use the linked test report to record actual steps, results and evidence. Cover saved/reloaded enquiries, invalid submissions, duplicate prevention, admin access restrictions, scheduling conflicts and public heritage content on phone/desktop. Confirm wedding couples cannot access other wedding couples' information. Keep proposed additional checks separate from the supplied criteria; do not mark unexecuted cases Pass.

Apply the [Definition of Done](../PRODUCT_BACKLOG.md#definition-of-done): criteria including errors/access, Vitest and appropriate actual integration/manual checks, reviewed PR merged to main, responsive operation, staging deployment, no private client data in Git, and Product Owner acceptance. No approval or completed user session is claimed here.
