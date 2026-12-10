# Sprint 2 — Test Report

**Scope:** US05–US08, 19 November–9 December 2026.
**Status:** All automated checks pass (re-run on `main` on 10 December 2026; first run 8 December): 8 acceptance criteria passed by automated checks. 20 criteria were tested manually on the live site on 10 December 2026 and all passed (reported by Phang): US05 [#85](https://github.com/phangsx25/ThenFrame_AppForge/issues/85), US06 [#90](https://github.com/phangsx25/ThenFrame_AppForge/issues/90), US07 [#95](https://github.com/phangsx25/ThenFrame_AppForge/issues/95), US08 [#105](https://github.com/phangsx25/ThenFrame_AppForge/issues/105).
**Requirements:** [Sprint 2 stories](sprint2-user-story.md). US05 and US06 criteria follow the 29 November and 4 December 2026 revisions; Product Owner confirmation is pending. Existing historical checks and their limits remain in [VERIFICATION.md](../VERIFICATION.md).

Work progress and responsibility are recorded in the [shared daily log](../daily-log.md). This report records test steps, actual outcomes, defects and retest evidence.

## Two kinds of testing

| | Automated tests | Manual tests |
| --- | --- | --- |
| Who runs them | The computer: Vitest, the burndown script tests, lint, build and audit | A person, in a real browser or on a phone |
| What they check | Form validation, enquiry and status logic, payment sums, package totals, heritage page behaviour | What a customer, admin or visitor sees and does on the site, with the real database |
| Where results are recorded | [Automated tests](#automated-tests) | The manual test tables under each user story |
| Current result | All checks pass (141 tests, 10 December 2026); 8 acceptance criteria passed | 20 criteria passed (10 December 2026) |

## Test session

| | Automated tests | Manual tests |
| --- | --- | --- |
| Date | 8 December 2026; re-run 10 December 2026 | 10 December 2026 |
| Tester | Phang (10 December re-run by a Claude Code session for Phang) | Phang (planned: Awwab, QA): US05 [#85](https://github.com/phangsx25/ThenFrame_AppForge/issues/85), US06 [#90](https://github.com/phangsx25/ThenFrame_AppForge/issues/90), US07 [#95](https://github.com/phangsx25/ThenFrame_AppForge/issues/95), US08 [#105](https://github.com/phangsx25/ThenFrame_AppForge/issues/105) |
| Where | Local machine, branch `feat/sprint2-booking-enquiries` at `10da6ec`; re-run on `main` at `14125f6` | Live site https://then-frame-app-forge.vercel.app (`main`, 10 December 2026) |
| Browser / device | Node.js with jsdom | Desktop browser and a phone |
| Test data | Mocked Supabase client; no live records created | Test enquiries with dummy names and phone numbers, then decline or delete them so the demo shows no test data |

Each manual row records Pass or Fail, the tester and the date, with a screenshot in the Evidence column where one was taken (save screenshots in `docs/sprint-2/test-evidence/`).

## Automated tests

Run by the computer, no person clicking through the site.

### Code checks

| Command / check | Actual date and commit | Result | Evidence |
| --- | --- | --- | --- |
| npm run lint | 10 December 2026, `main` `14125f6` | Pass | Cloud session run |
| npm test (Vitest) | 10 December 2026, `main` `14125f6` | Pass — 141 tests across 16 files | Cloud session run |
| npm test (burndown script, node --test) | 10 December 2026, `main` `14125f6` | Pass — 5 tests | Cloud session run |
| npm run build | 10 December 2026, `main` `14125f6` | Pass — production/PWA build | Cloud session run; Vercel production build succeeded |
| npm audit --omit=dev | 10 December 2026, `main` `14125f6` | Pass — 0 vulnerabilities | Cloud session run |

New Sprint 2 test files: `enquiries.test.js` (32 tests), `packages.test.js` (6), `savedAlbums.test.js` (3), `savedPage.test.jsx` (2), `chatComingSoon.test.jsx` (2), `heritage.test.jsx` (7), `heritageAdmin.test.jsx` (5, US08 admin heritage editor), `overview.test.js` (5, admin dashboard), `datePicker.test.jsx` (4, booked dates on the enquiry calendar) and `bookingPage.test.jsx` (1). The Sprint 1 tests still pass.

Earlier run: on 8 December 2026 on `feat/sprint2-booking-enquiries` at `10da6ec`, lint, 122 Vitest tests across 12 files, 5 burndown tests, the build and the audit passed. The count rose to 141 as the US08 editor, the admin dashboard and the enquiry calendar were added and tested; some enquiry tests were merged into the new files.

Previous record: on 18 November 2026 lint, 74 Vitest tests, 5 burndown tests, the build and the audit passed (see the [Sprint 1 test report](../sprint-1/sprint1-test-report.md#code-checks)).

### Acceptance criteria passed by automated checks

These criteria were checked with unit tests using a mocked Supabase client. They need no manual test. Unlike the Sprint 1 live checks, they do not use the real database; the manual tests cover the live behaviour.

| Test ID | What was checked | Result | Status | Date |
| --- | --- | --- | --- | --- |
| US05-AC01 | Customers can choose Photography, Videography, or Combo Photo & Video. | An empty or unknown service ("Drone") is rejected; Combo combines one photo and one video package (tests/enquiries.test.js, tests/packages.test.js). | Pass | 8 December 2026 |
| US05-AC02 | Customers can choose their event type. | An enquiry with no event type is rejected (tests/enquiries.test.js). | Pass | 8 December 2026 |
| US05-AC05 | Customers tick a package and add-ons with prices and deposits and see an estimated total; ticking a package chooses the service. | Package lists follow the service; the package chooses the service; package, add-ons and deposit add up; the choice is sent with the enquiry and in the WhatsApp message (tests/packages.test.js). | Pass | 8 December 2026 |
| US06-AC03 | Admin sees a warning when the date is already booked. | Other bookings on the same date produce a warning (tests/enquiries.test.js). | Pass | 8 December 2026 |
| US06-AC04 | New → Booked → Completed, or New → Declined; a booking can return to New and a declined enquiry can be reopened. | Skipping steps is blocked; booking needs a shoot date; completing needs a Drive link; only the chosen enquiry is changed (tests/enquiries.test.js). | Pass | 8 December 2026 |
| US06-AC05 | Admin records total price, deposit and payment status; dashboard shows received and balance. | Bookings save with or without a price; five invalid payment inputs are rejected; received and owed amounts are worked out correctly (tests/enquiries.test.js). | Pass | 8 December 2026 |
| US07-AC04 | The content is organized into clear sections. | Sections are grouped in the guide's order and can be filtered by topic (tests/heritage.test.jsx). | Pass | 8 December 2026 |
| US07-AC06 | A message is shown if no heritage content is available. | With nothing published the topic tabs stay and a message is shown; a loading failure shows an error (tests/heritage.test.jsx). | Pass | 8 December 2026 |

## US05 — Booking enquiry form

Requirements: [US05 acceptance criteria](sprint2-user-story.md#us05--booking-enquiry-form).

### Manual tests

Already passed by automated checks: US05-AC01, US05-AC02, US05-AC05 (see [Automated tests](#automated-tests)).

| Test ID | Steps | Expected result | Actual result | Evidence | Status | Tester | Date |
| --- | --- | --- | --- | --- | --- | --- | --- |
| US05-AC03 | On `#/contact`, enter a date, venue, name, phone and email; then try a past date. | One event date (today or later), the venue and name, phone and email are required; a past date is refused. | As expected | Manual check on the live site | Pass | Phang | 10 December 2026 |
| US05-AC04 | Heart two albums in Portfolio, open `#/saved`, tick both and book. | The chosen albums are linked in the enquiry and in the WhatsApp message. | As expected | Manual check on the live site | Pass | Phang | 10 December 2026 |
| US05-AC06 | Leave each required field empty in turn and submit; enter phone "12" and email "abc". | An error message is shown for missing or invalid information. | As expected | Manual check on the live site | Pass | Phang | 10 December 2026 |
| US05-AC07 | Submit a complete enquiry. | The enquiry is saved, the reference number (for example TF-0012) is shown and WhatsApp opens to +60 11-3318 5988 with the enquiry filled in. | As expected; WhatsApp opened to a temporary test number (+60 18-979 6626) instead of the studio | Manual check on the live site | Pass | Phang | 10 December 2026 |
| US05-AC08 | (a) Turn off the network and submit. (b) Submit four enquiries with the same phone number within 10 minutes. | (a) An error is shown and WhatsApp can still be opened. (b) The fourth enquiry is refused. | As expected | Manual check on the live site | Pass | Phang | 10 December 2026 |

## US06 — Enquiry list and status

Requirements: [US06 acceptance criteria](sprint2-user-story.md#us06--enquiry-list-and-status).

### Manual tests

Already passed by automated checks: US06-AC03, US06-AC04, US06-AC05 (see [Automated tests](#automated-tests)).

| Test ID | Steps | Expected result | Actual result | Evidence | Status | Tester | Date |
| --- | --- | --- | --- | --- | --- | --- | --- |
| US06-AC01 | Log in as admin, open `#/booking` and find the US05 test enquiry. | The list shows service, package, add-ons, estimate, event type, date, venue, contact details, message and liked albums. | As expected | Manual check on the live site | Pass | Phang | 10 December 2026 |
| US06-AC02 | Click All, New, Booked, Completed and Declined. | The list filters by status; the same actions are available in every tab. | As expected | Manual check on the live site | Pass | Phang | 10 December 2026 |
| US06-AC06 | Mark a booking as Completed with a Google Drive link, then press resend. | The link is saved and WhatsApp opens with the link for the customer. | As expected | Manual check on the live site | Pass | Phang | 10 December 2026 |
| US06-AC07 | Change a status and a payment, then reload the page. | The changes are still shown after reloading. | As expected | Manual check on the live site | Pass | Phang | 10 December 2026 |
| US06-AC08 | Log out and open `#/booking` directly. | The enquiry list cannot be opened; only studio admins can view or change enquiries. | As expected | Manual check on the live site | Pass | Phang | 10 December 2026 |

## US07 — Traditional Malay wedding heritage guide

Requirements: [US07 acceptance criteria](sprint2-user-story.md#us07--traditional-malay-wedding-heritage-guide).

### Manual tests

Already passed by automated checks: US07-AC04, US07-AC06 (see [Automated tests](#automated-tests)).

US07-AC02 and AC03 were blocked by [#93](https://github.com/phangsx25/ThenFrame_AppForge/issues/93); #93 is done, so they can be tested. AC07 moved to [US08](#us08--admin-heritage-content-management) on 10 December 2026.

| Test ID | Steps | Expected result | Actual result | Evidence | Status | Tester | Date |
| --- | --- | --- | --- | --- | --- | --- | --- |
| US07-AC01 | Without logging in, open `#/heritage`. | Visitors can open the heritage guide without logging in. | As expected | Manual check on the live site | Pass | Phang | 10 December 2026 |
| US07-AC02 | Browse the attire and customs sections. | Visitors can browse information about traditional Malay wedding attire and customs. | As expected | Manual check on the live site | Pass | Phang | 10 December 2026 |
| US07-AC03 | Read each tradition's description. | Descriptions explain the meaning of each tradition. | As expected | Manual check on the live site | Pass | Phang | 10 December 2026 |
| US07-AC05 | Open the guide on a phone and on a laptop. | Text and images display correctly on both. | As expected | Manual check on the live site | Pass | Phang | 10 December 2026 |

## US08 — Admin heritage content management

Requirements: [US08 acceptance criteria](sprint2-user-story.md#us08--admin-heritage-content-management). Added 10 December 2026 (split from US07). Delete the test section afterwards.

### Manual tests

| Test ID | Steps | Expected result | Actual result | Evidence | Status | Tester | Date |
| --- | --- | --- | --- | --- | --- | --- | --- |
| US08-AC01 | Without logging in, open `#/admin/heritage`; then log in as admin and open Heritage. | Logged out, the editor does not open; as admin it does. | As expected | Manual check on the live site | Pass | Phang | 10 December 2026 |
| US08-AC02 | Add a section with every field filled, without ticking Publish, and save. | The section is saved and listed as a draft. | As expected | Manual check on the live site | Pass | Phang | 10 December 2026 |
| US08-AC03 | Tick Publish with Source or "Checked by" empty; then fill both in. | Publishing is refused until both are filled; then it saves and shows on `#/heritage`. | As expected | Manual check on the live site | Pass | Phang | 10 December 2026 |
| US08-AC04 | Edit the published section's title and save; open `#/heritage`. | The new title shows on `#/heritage`. | As expected | Manual check on the live site | Pass | Phang | 10 December 2026 |
| US08-AC05 | Delete the test section and confirm; open `#/heritage`. | The section is gone from `#/heritage`. | As expected | Manual check on the live site | Pass | Phang | 10 December 2026 |
| US08-AC06 | Save a draft, then open `#/heritage` logged out. | The draft is not shown. | As expected | Manual check on the live site | Pass | Phang | 10 December 2026 |

## Defects and retesting

| Defect | Related test | Severity | Owner | Fix commit | Retest result / evidence |
| --- | --- | --- | --- | --- | --- |
| A booked date could still be chosen on the enquiry form | US05-AC03, US06-AC03 | Medium | Phang | `d10945a` (database refuses booked dates), `d4dc153` and `b80c17c` (calendar greys out and crosses booked days) | Retested 10 December 2026: 20 Feb 2027 (booked) is crossed out and cannot be picked; Pass |

## Session outcome

- Acceptance criteria: 8 passed by automated checks; 20 passed in manual tests on 10 December 2026.
- Remaining risks and limitations: automated tests use a mocked database, so the live rate limit, admin-only access and saving after reload are only proven by the manual tests. The Sprint 2 code is merged to `main` and live. During testing the site used a temporary WhatsApp number (`src/lib/site.js`); it must be set back to the studio number.
- Test-data cleanup result: automated checks created no live records. Manual test enquiries (TF-0009 to TF-0011) and the [DEMO] enquiries are to be deleted in admin Booking.
- Acceptance decision and reviewer: TBD; passing tests alone does not establish the full Definition of Done.
