# Sprint 4 — User Story Details

Booking Reminders, Language Toggle, Smoother Enquiry, Album Sharing and Studio Report

- Planned dates: 24 December 2026–6 January 2027.
- Total: 16 points.
- Status: all five stories are built on the `sprint-4` branch and are not yet live. Manual testing has not been done ([test report](sprint4-test-report.md)).
- Basis: the product backlog (US13, US14) and the Sprint 2 and 3 studio review; see [Refinement 1](https://github.com/phangsx25/ThenFrame_AppForge/blob/sprint-4/docs/sprint-4/sprint4-refinement.md).
- Acceptance criteria were written from the refinement and the build. Product Owner approval is pending.

| US | Story | User | Priority | Points |
| --- | --- | --- | --- | --- |
| US13 | Booking confirmation and reminders on WhatsApp | Studio staff | Must | 2 |
| US14 | English / BM language toggle | Wedding couple | Could | 5 |
| US15 | Smoother enquiry | Wedding couple | Should | 2 |
| US16 | Share albums with family | Wedding couple | Should | 2 |
| US17 | Monthly studio report | Studio staff | Must | 5 |

## US13 — Booking confirmation and reminders on WhatsApp

**User story:** As a ThenFrame studio staff member, I want to send confirmation and reminder messages on WhatsApp from the Booking page, so that wedding couples are kept informed and I know what has been sent.

**Priority:** Must · **Estimate:** 2 points · **User:** Studio staff · **Evidence:** ASM02

### Scope

- **In scope:** one tab for each booking stage, a Send WhatsApp menu, confirmation and reminder messages with an Add to Google Calendar link, changing the shoot date and a private price note.
- **Out of scope:** automatic or scheduled sending.
- **Data rules:** the price note is visible to the admin only and is never put in a message.

### Dependencies and risks

- Depends on US06 (bookings and the wedding couple's phone number).
- The page records when the message was opened in WhatsApp, not whether it was delivered.

### Acceptance criteria

1. Each booking appears in the tab for its stage.
2. From a booking, the staff member can open a ready-made confirmation or reminder message in WhatsApp.
3. The confirmation message includes an Add to Google Calendar link.
4. The booking shows when the confirmation and the reminder were last sent.
5. The staff member can change the shoot date; days already booked cannot be chosen.
6. The staff member can save a private price note.

### Tasks

| Task | Evidence |
| --- | --- |
| Change date calendar, price note and sent dates | Migration; screenshots |
| Confirmation and reminder messages with calendar link | Unit tests; test WhatsApp message |
| Stage tabs and Send WhatsApp menu | Screenshots |
| Testing | Test report results |

## US14 — English / BM language toggle

**User story:** As a wedding couple, I want to switch the public website between English and Bahasa Melayu, so that I can read it in the language I prefer.

**Priority:** Could · **Estimate:** 5 points · **User:** Wedding couple · **Evidence:** Team backlog

### Scope

- **In scope:** a toggle for the public pages and forms, remembered on the device.
- **Out of scope:** translating the admin pages.
- **Data rules:** only the chosen language is stored, on the wedding couple's device.

### Dependencies and risks

- The studio needs to check the Malay text.
- Text without a translation yet is shown in English.

### Acceptance criteria

1. The wedding couple can switch between English and Bahasa Melayu on the public website.
2. Public pages and forms show the chosen language.
3. The choice is still applied after the page is reloaded.
4. Admin pages stay in English.
5. Text without a translation shows in English, never blank.

### Tasks

| Task | Evidence |
| --- | --- |
| Language toggle and translation setup | Screenshot of both languages |
| Translate public pages and forms | Translation files in the repository |
| BM content for packages and heritage; studio checks the Malay text | Data in the repository; recorded studio feedback |
| Testing | Unit tests; test report results |

## US15 — Smoother enquiry

**User story:** As a wedding couple, I want my unfinished enquiry to be saved, so that I do not have to type it again.

**Priority:** Should · **Estimate:** 2 points · **User:** Wedding couple · **Evidence:** Sprint 2 and 3 review

### Scope

- **In scope:** saving a draft while typing, asking to continue or start new, and showing what happens next after sending.
- **Out of scope:** saving drafts in the database or sharing them between devices.
- **Data rules:** the draft stays on the wedding couple's device, is kept for 30 days and is deleted once the enquiry is sent.

### Dependencies and risks

- Depends on US05 (enquiry form).
- Drafts cannot be saved when the browser blocks storage; the form still works.

### Acceptance criteria

1. What the wedding couple types is saved on their device.
2. On returning, the wedding couple can continue the draft or start a new one.
3. Start new clears the form and deletes the draft.
4. A draft older than 30 days is not restored.
5. The draft is deleted after the enquiry is sent.
6. After sending, the wedding couple sees what happens next.

### Tasks

| Task | Evidence |
| --- | --- |
| Draft save, restore and 30-day expiry | Unit tests |
| Continue-or-start-new prompt and next-steps list | Screenshots |
| Testing | Test report results |

## US16 — Share albums with family

**User story:** As a wedding couple, I want to share a list of saved albums with family by link, so that we can choose together.

**Priority:** Should · **Estimate:** 2 points · **User:** Wedding couple · **Evidence:** Sprint 2 and 3 review

### Scope

- **In scope:** sharing one album or the saved list by link.
- **Out of scope:** accounts, comments or voting.
- **Data rules:** the list travels in the link and is not stored; only public albums are shown; a list holds up to 30 albums.

### Dependencies and risks

- Depends on US04 (collections) and saved albums.
- An album that is later made private or deleted no longer appears.

### Acceptance criteria

1. On phones the share sheet opens; on computers the link is copied.
2. Anyone with the link sees the shared albums without logging in.
3. When nothing is saved, the wedding couple is asked to save albums first.
4. Albums that are no longer public are not shown, and a message says so.
5. Opening a shared list does not change the wedding couple's own saved list.

### Tasks

| Task | Evidence |
| --- | --- |
| Share button and link copy on album pages | Screenshot |
| Share my list, shared-list page and empty state | Screenshots |
| Load a shared list (public albums only) | Unit tests |
| Testing on phone and computer | Test report results |

## US17 — Monthly studio report

**User story:** As a ThenFrame studio staff member, I want a monthly report of enquiries, bookings, payments, reviews and most saved albums, so that I can see how the studio is doing.

**Priority:** Must · **Estimate:** 5 points · **User:** Studio staff · **Evidence:** Sprint 2 and 3 review

### Scope

- **In scope:** choosing a month, summary cards and tables, printing and Excel export of the bookings.
- **Out of scope:** AI summaries.
- **Data rules:** only the logged-in staff member can open the report; save counts are all-time totals.

### Dependencies and risks

- Depends on US06 (bookings and payments), US10 (reviews) and US12 (save counts).

### Acceptance criteria

1. The report opens on the current month.
2. The staff member can choose an earlier month.
3. Figures are calculated from the stored enquiries, bookings and reviews.
4. A section with no data says so.
5. The staff member can print the report.
6. The staff member can export the bookings to Excel.
7. Only the logged-in staff member can see the report.

### Tasks

| Task | Evidence |
| --- | --- |
| Report queries by month | Unit tests |
| Admin-only access (security rules) | Access checks |
| Reports page, cards and tables | Screenshots |
| Print style and export | Printed PDF and exported file |
| Testing | Test report results |

## Refinement and completion

Apply the [Definition of Done](../PRODUCT_BACKLOG.md#definition-of-done), using Vitest and appropriate actual integration/manual checks. Record decisions without treating proposals as acceptance.
