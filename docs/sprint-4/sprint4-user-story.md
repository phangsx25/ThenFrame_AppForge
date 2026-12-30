# Sprint 4 — User Story Details

WhatsApp Booking Messages, Language Toggle, Smoother Enquiry, Album Sharing and Monthly Report

- Planned dates: 24 December 2026–6 January 2027.
- Total: 16 points.
- Status: all five stories built on the `sprint-4` branch on 30 December 2026; not yet merged to `main`. Testing (Awwab) and Product Owner review are pending.
- Changes made while building are listed under each story and in the [refinement record](sprint4-refinement.md).
- Basis: the team's Sprint 4 plan, refined on 30 December 2026; [product backlog](../PRODUCT_BACKLOG.md). US13 and US14 come from the backlog; US15–US17 are new. Issues on GitHub keep their numbers.

| US | Story | User | Priority | Points |
| --- | --- | --- | --- | --- |
| US13 | Booking confirmation and reminders on WhatsApp | Admin | Must | 2 |
| US14 | English / BM language toggle | Visitor / customer | Could | 5 |
| US15 | Smoother enquiry | Customer | Should | 2 |
| US16 | Share albums with family | Couple | Should | 2 |
| US17 | Monthly studio report | Admin | Must | 5 |
| Enhancement | Payment status worked out from the amounts | Admin | — | — |

## US13 — Booking confirmation and reminders on WhatsApp

**User story:** As the ThenFrame studio admin, I want to send a booking confirmation and a reminder to the couple on WhatsApp in one click, so that they know their date is secured and do not forget their session.

**Priority:** Must · **Estimate:** 2 points · **User:** Admin

### Scope

- **In scope:** the Booking page is split into stage tabs (New, Waiting for payment, Ready, Completed, Declined). Messages are grouped in a "Send WhatsApp ▾" menu (opens on hover and on tap): confirmation, reminder and reply. Both messages carry an Add to Calendar link. The admin can change the shoot date on a calendar that shows booked days, add a private price note (e.g. a discount), and undo a booking or a decline.
- **Out of scope:** automatic or scheduled sending, email, SMS, the WhatsApp Business API (future work).
- **Data rules:** messages use only the booking's own details. The private price note is never put in a message.

### Dependencies and risks

- Depends on the payment enhancement (deposit and balance in the confirmation).
- Needs migration `20261230130000_booking_page_changes.sql` (adds `price_note`, `confirmation_sent_at`, `reminder_sent_at`).
- The site can't tell whether a WhatsApp message was actually sent, so it records when the admin opened it.

**As built:** Built on 30 December 2026 on the `sprint-4` branch; migration `20261230130000_booking_page_changes.sql` applied to the database on 30 December. The reply to a New enquiry starts with the customer's full request (event, date, venue, packages, add-ons and estimate).

### Acceptance criteria

| ID | Given | When | Then |
| --- | --- | --- | --- |
| US13-AC01 | A booking is confirmed | The admin chooses Send WhatsApp ▾ → Confirmation | WhatsApp opens with the couple's name, shoot date, package, TF reference, agreed price, deposit received and balance left |
| US13-AC02 | A booking is confirmed | The admin chooses Send WhatsApp ▾ → Reminder | WhatsApp opens with a reminder of the shoot date and any balance still due |
| US13-AC03 | A confirmation or reminder | It is created | It includes an Add to Calendar link for the shoot date |
| US13-AC04 | A message was opened before | The admin returns to the Booking page | The date it was last sent is shown |
| US13-AC05 | A confirmed booking | The admin changes the date | A calendar shows booked days, warns about a clash, and offers to send a new confirmation |
| US13-AC06 | The admin adds a price note | A confirmation is sent | The note is saved on the booking but is never shown in the message |

### Tasks

| Task | Role | Owner | Evidence |
| --- | --- | --- | --- |
| Confirmation and reminder messages with calendar link | Backend | phangsx25 | Unit tests |
| Stage tabs and Send WhatsApp menu on the Booking page | Frontend | phangsx25 | Screenshots |
| Change date calendar, price note and sent dates (migration) | Backend | phangsx25 | Migration in repo; unit tests |
| Testing | Qa | Awwab | Test report results |

## US14 — English / BM language toggle

**User story:** As a visitor or customer from any cultural background, I want to switch the website between English and Malay, so that I can read the packages and information in the language I am most comfortable with.

**Priority:** Could · **Estimate:** 5 points · **User:** Visitor / customer

### Scope

- **In scope:** an EN / BM switch in the header; public pages, the enquiry form, the review form, error messages; the choice is remembered on the device; the enquiry WhatsApp message uses the chosen language.
- **Out of scope:** the studio admin pages (they stay in English); other languages; translating photo titles and heritage articles the admin types in; machine translation.
- **Data rules:** the language choice is stored on the device only.

### Dependencies and risks

- The studio checks the Malay text before release.
- This is the largest story; if Sprint 4 runs short it is the first to cut. A missed text falls back to English (AC05).

**As built:** Built on 30 December 2026 on the `sprint-4` branch. The EN / BM switch covers the public website only; the admin pages always show English (task "Translate admin pages" removed).

### Acceptance criteria

| ID | Given | When | Then |
| --- | --- | --- | --- |
| US14-AC01 | Any public page | The visitor switches EN / BM | Menus, buttons, packages, FAQ, form labels and error messages change language |
| US14-AC02 | The visitor chose BM | They reload or come back later | The site stays in BM |
| US14-AC03 | A first-time visitor | They open the site | It shows English |
| US14-AC04 | The visitor chose BM | They send an enquiry | The WhatsApp message is in BM |
| US14-AC05 | A text has no translation yet | The site is in BM | The English text shows, never a blank or a key name |

### Tasks

| Task | Role | Owner | Evidence |
| --- | --- | --- | --- |
| Language toggle and translation setup | Frontend | Munif | Screenshot of both languages |
| Translate public pages and forms | Frontend | Ezz | Translation files in repo |
| BM content for packages and heritage data; studio checks the Malay text | Backend | Naqyuddin | Data in repo; recorded studio feedback |
| Testing | Qa | Awwab | Unit test that every key has both languages; test report |

## US15 — Smoother enquiry

**User story:** As a customer, I want my enquiry form to be saved if I leave the page, and to know what happens after I send it, so that I do not have to type everything again or wonder what comes next.

**Priority:** Should · **Estimate:** 2 points · **User:** Customer

### Scope

- **In scope:** an automatic draft on the device for 30 days; a "Continue or start new?" prompt; a "What happens next" list after sending (the studio contacts every enquiry on WhatsApp; sending it on WhatsApp yourself is optional); plain error messages that keep what was typed.
- **Out of scope:** drafts saved on the server or across devices.
- **Data rules:** the draft stays on the customer's device and is deleted once the enquiry is sent or after 30 days.

### Dependencies and risks

- A shared computer keeps someone's draft. "Start new" clears it at once.

**As built:** Built on 30 December 2026 on the `sprint-4` branch.

### Acceptance criteria

| ID | Given | When | Then |
| --- | --- | --- | --- |
| US15-AC01 | A customer has filled in part of the form | They close the page by mistake | The draft is kept on this device |
| US15-AC02 | This device has a draft from the last 30 days | They open the form again | They are asked to continue or start new |
| US15-AC03 | The draft is older than 30 days | They open the form | The draft is gone and the form is empty |
| US15-AC04 | The enquiry is sent | The confirmation shows | The draft is deleted and the TF reference and next steps are shown |
| US15-AC05 | Sending fails or a field is wrong | The page responds | A plain message explains the problem and nothing typed is lost |

### Tasks

| Task | Role | Owner | Evidence |
| --- | --- | --- | --- |
| Draft save, restore and 30-day expiry | Frontend | phangsx25 | Unit tests |
| Continue-or-start-new prompt and next-steps list | Frontend | phangsx25 | Screenshots |
| Testing | Qa | Awwab | Test report results |

## US16 — Share albums with family

**User story:** As a newlywed couple, I want to share albums we like with each other and our family, so that we can choose a photography style together.

**Priority:** Should · **Estimate:** 2 points · **User:** Couple

### Scope

- **In scope:** a Share button on each album; "Share my list" on the Saved page; an empty-state message; shared links that open without logging in.
- **Out of scope:** comments or likes from family; saving the shared list in the database.
- **Data rules:** a shared list carries only album IDs in the link, never personal details.

### Dependencies and risks

- A shared album may later be made private; the page then says it is no longer available (AC04).

**As built:** Built on 30 December 2026 on the `sprint-4` branch.

### Acceptance criteria

| ID | Given | When | Then |
| --- | --- | --- | --- |
| US16-AC01 | The couple is on an album page | They click Share | Phones open the share sheet; computers copy the link and show "Link copied" |
| US16-AC02 | They have saved albums | They click "Share my list" on the Saved page | A link opens the same albums for whoever receives it |
| US16-AC03 | They have no saved albums | They open the Saved page | They are told to save albums first, with a button to the portfolio |
| US16-AC04 | A family member opens a shared link | The page loads | It opens without logging in; an album no longer public shows "no longer available" |

### Tasks

| Task | Role | Owner | Evidence |
| --- | --- | --- | --- |
| Share button and link copy on album pages | Frontend | Ezz | Screenshot |
| Share my list, shared-list page and empty state | Frontend | Munif | Screenshots |
| Load a shared list (public albums only) | Backend | Naqyuddin | Unit tests |
| Testing on phone and computer | Qa | Awwab | Test report results |

## US17 — Monthly studio report

**User story:** As the ThenFrame studio admin, I want a monthly report of enquiries, bookings, payments and reviews that I can print or export, so that I can track how the studio is doing.

**Priority:** Must · **Estimate:** 5 points · **User:** Admin · **Covers:** mandatory requirement 5 (dashboard and operational reporting)

### Scope

- **In scope:** a Reports page in the admin menu; a month picker; five summary cards; a bookings table; enquiries by status; a reviews summary; the most-saved collections; Print and Export CSV.
- **Out of scope:** charts across several months; reports sent by email; AI usage figures.
- **Data rules:** admin only (row-level security); figures come from the `enquiries`, `reviews` and `collection_saves` tables, never typed in.

### Dependencies and risks

- Depends on the payment enhancement so that collected and still-to-collect amounts are right.
- Wrong month boundaries. Tests cover dates at the start and end of a month.

**As built:** Built on 30 December 2026 on the `sprint-4` branch. Besides Print and Export CSV, the bookings table can be exported as a styled Excel report.

### Acceptance criteria

| ID | Given | When | Then |
| --- | --- | --- | --- |
| US17-AC01 | The admin is logged in | They open Reports | This month's report shows; a visitor or customer cannot open the page |
| US17-AC02 | The Reports page | The admin picks another month | Every figure and table changes to that month |
| US17-AC03 | A month with bookings | The report loads | Cards show enquiries received (vs last month), bookings confirmed (% of enquiries), payments collected, still to collect and shoots delivered |
| US17-AC04 | A month with bookings | The report loads | The bookings table lists date, couple, package, total, paid and status, with totals |
| US17-AC05 | A month with enquiries | The report loads | Enquiries by status shows each status with its count and share |
| US17-AC06 | A month with reviews and saves | The report loads | It shows new reviews, average rating, shown and hidden counts, and the top 3 saved collections |
| US17-AC07 | A month with no data | The report loads | Each section says there is nothing for that month, never blank or an error |
| US17-AC08 | The report is open | The admin clicks Print or Export CSV | A clean printable page opens, or a CSV of the bookings table downloads |

### Tasks

| Task | Role | Owner | Evidence |
| --- | --- | --- | --- |
| Report queries by month | Backend | Naqyuddin | Unit tests |
| Admin-only access (security rules) | Backend | phangsx25 | Access checks |
| Reports page, cards and tables | Frontend | Munif | Screenshots |
| Print style and CSV export | Frontend | Ezz | Printed PDF and CSV file |
| Testing | Qa | Awwab | Test report results |

## Enhancement — Payment status worked out from the amounts

**Source:** Sprint 3 review feedback. **Not a user story, no story points.**

The admin enters the agreed total and each payment received. The Booking page works out what is left to pay and sets the payment status (Unpaid, Deposit paid, Fully paid) by itself, with quick buttons for the deposit and the full balance and a preview of the result before saving.

**Owner:** phangsx25 · **Status:** built on the `sprint-4` branch on 30 December 2026 (commit `6067854`, unit tests).

## Other changes in Sprint 4

- The studio contacts every new enquiry itself on WhatsApp; the customer sending the WhatsApp message is optional.
- A new enquiry replaces the same phone number's older New enquiries (booked, completed and declined ones are kept); nothing is deleted on a timer. Migration `20261230140000_new_enquiry_replaces_older.sql`, applied on 30 December 2026.

See the [refinement record](sprint4-refinement.md) for the reasons.

## Refinement and completion

Apply the [Definition of Done](../PRODUCT_BACKLOG.md#definition-of-done). Record test results in the [test report](sprint4-test-report.md) and decisions in the [refinement record](sprint4-refinement.md); proposals are not acceptance.
