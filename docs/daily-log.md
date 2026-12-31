# ThenFrame — Daily Development Log

| Item | Details |
| --- | --- |
| Project | ThenFrame — AppForge, Group 3, Section 02 |
| Coverage | Sprints 1–4; entries grouped by sprint |
| Contributors | Frontend — Munif, Ezz; Backend — Naqyuddin, Phang; QA — Awwab |
| Prepared on | 13 November 2026 |
| Record basis | Retrospective activity dates provided by the contributor; Git commit dates listed separately as supporting references. |

This is a development activity log. It does not record stand-up attendance or meeting duration. Development activity began with Figma design on 10 November. The 10–12 and 13–14 November ranges reflect the contributor's approximate recollection, rather than separate daily attendance records.

## Sprint 1 — 5–18 November 2026

### Daily progress

Record who worked on what and the next action here. Responsible people follow the Sprint 1 role assignments; each Kanban task is an issue in this repository (see [Sprint 1 tasks](sprint-1/sprint1-user-story.md)). Keep test steps, results and retest evidence in the [Sprint 1 test report](sprint-1/sprint1-test-report.md).

| Date (2026) | Focus | Work summary | Responsible person | Next action | Blockers / outstanding checks |
| --- | --- | --- | --- | --- | --- |
| 5–9 November | No Development Activity | No development work recorded during this period. Figma design began on 10 November. | — | Begin Figma design on 10 November. | — |
| 10–12 November (approximately 2–3 days) | Figma Design and Sprint 1 Scope | Begin the ThenFrame design in Figma on 10 November. Work on the Burgundy Editorial visual direction and customer/admin screen layouts for authentication, gallery management and public portfolio browsing (US01–US04). | Munif, Ezz (Frontend) | Set up the application and backend services, then begin implementing the designed screens. | Keep the design aligned with the selected user stories and access requirements. |
| 13–14 November | Project Setup, Auth and Access | Set up the GitHub repo and project ([#35](https://github.com/phangsx25/ThenFrame_AppForge/issues/35)). Connect Supabase Auth ([#38](https://github.com/phangsx25/ThenFrame_AppForge/issues/38)) and login sessions ([#40](https://github.com/phangsx25/ThenFrame_AppForge/issues/40)); protect admin pages ([#44](https://github.com/phangsx25/ThenFrame_AppForge/issues/44)); build gallery create, edit and delete ([#49](https://github.com/phangsx25/ThenFrame_AppForge/issues/49)), upload permissions ([#51](https://github.com/phangsx25/ThenFrame_AppForge/issues/51)) and public/private visibility rules ([#57](https://github.com/phangsx25/ThenFrame_AppForge/issues/57)). Configure the Preview environment. | Phang | Verify account permissions, uploads, collection management and public visibility on the live backend. | Complete live account and access checks; verify deployment separately from configuration. |
| 13–14 November | Database and Storage | Add the profile trigger for new accounts ([#39](https://github.com/phangsx25/ThenFrame_AppForge/issues/39)), the admin role check ([#43](https://github.com/phangsx25/ThenFrame_AppForge/issues/43)) and row-level security policies ([#45](https://github.com/phangsx25/ThenFrame_AppForge/issues/45)); set up photo storage upload and delete ([#50](https://github.com/phangsx25/ThenFrame_AppForge/issues/50)) and the public gallery queries ([#56](https://github.com/phangsx25/ThenFrame_AppForge/issues/56)). | Naqyuddin | Check the policies against admin, customer and visitor access. | — |
| 14 November | Login and Gallery Screens | Build the login and register forms ([#36](https://github.com/phangsx25/ThenFrame_AppForge/issues/36)) and the admin login ([#41](https://github.com/phangsx25/ThenFrame_AppForge/issues/41)); gallery forms ([#46](https://github.com/phangsx25/ThenFrame_AppForge/issues/46)) and the upload UI ([#48](https://github.com/phangsx25/ThenFrame_AppForge/issues/48)); the collection details page ([#54](https://github.com/phangsx25/ThenFrame_AppForge/issues/54)) and responsive layouts for phone and desktop ([#55](https://github.com/phangsx25/ThenFrame_AppForge/issues/55)). | Munif | Review the screens on a phone and a desktop. | — |
| 14 November | Dashboard and Portfolio Screens | Build form validation messages ([#37](https://github.com/phangsx25/ThenFrame_AppForge/issues/37)), the admin dashboard UI ([#42](https://github.com/phangsx25/ThenFrame_AppForge/issues/42)) and photo preview ([#47](https://github.com/phangsx25/ThenFrame_AppForge/issues/47)); portfolio cards ([#53](https://github.com/phangsx25/ThenFrame_AppForge/issues/53)) and event type filters ([#59](https://github.com/phangsx25/ThenFrame_AppForge/issues/59)). | Ezz | Review the admin and portfolio screens with the team. | — |
| 14 November | Documentation | Organize the backlog and Sprint story documents and update dates; clean up project assets and the testing setup. | Phang | Prepare user-review evidence and complete live acceptance checks. | Complete testing and Product Owner acceptance evidence. |
| 14 November | Password Recovery Fix and Retest | Correct the reset-email destination and recovery routing; fix same-tab expired-link handling and deploy the fixes. Recovery routing confirmed in retest; [test results](sprint-1/sprint1-test-report.md#password-recovery-regression--us01-account-security) record automated and live evidence separately. | Phang, Awwab | Verify real login with the new password and rejection of the old password; continue remaining Sprint 1 acceptance checks. | New/old password login results are not yet recorded. |
| 15 November | Username-Based Login | Change both customer and admin website login to username and password only; remove the email login option. Add unique username registration and username editing in Account settings. Update existing accounts directly in Supabase while preserving passwords and roles. Keep email for account confirmation and password recovery. Replace the personalized input example with a generic username placeholder. Update the backlog and [test report](sprint-1/sprint1-test-report.md#username-login-validation--15-november-2026), and deploy the changes. | Phang, Naqyuddin, Munif | Confirm existing-account login with the assigned username and complete remaining Sprint 1 acceptance checks. | 56 automated tests and CI passed; real-backend and local-browser checks passed. Existing owners’ successful password entry and new signup email delivery are not separately confirmed. |
| 15 November | Latest Work | Add a Latest Work section to the homepage that automatically shows the three most recently published public collections. Visitors can open each collection or select View All to browse the complete portfolio. Record publication time when a collection changes from Private to Public; ordinary edits do not move it to the top. Keep private collections excluded. Apply the database migration and synchronize the implementation and English documentation to GitHub. | Ezz, Naqyuddin | Review the homepage with the studio and complete browser acceptance checks; see the [test report](sprint-1/sprint1-test-report.md#latest-work-verification--15-november-2026). | 56 automated tests, lint, production build and database publication lifecycle assertions passed. Browser verification remains pending. Existing public collections use creation time as a historical fallback. |
| 15 November | Sprint 1 Fix Integration | Integrate duplicate-email registration guidance and confirmed populated-collection deletion from the older Sprint 1 branch while preserving username login, Event Type, Public/Private and Latest Work. Add development regression checks and update the deletion guidance. | Ezz, Phang | Complete formal browser acceptance later; fixes have also been synchronized into the US05 branch. | 65 development tests passed on main; 78 passed after synchronization into the US05 branch (35216b4). Lint and build passed on both. Collection deletion is not atomic; no formal acceptance result is claimed. |
| 16 November | PWA App Icon Refinement | Replace the TF abbreviation with the full ThenFrame wordmark using the existing burgundy/cream palette and arch. Add matching desktop/Android icons, a maskable icon and an Apple touch icon; update favicon and installation metadata. | Phang | Verify installation and icon appearance on an actual phone and desktop; reinstall an older installation if its icon remains cached. | Production build and generated icon/manifest checks passed. Device installation acceptance is not yet recorded. |
| 16 November | Kanban Subtasks and Burndown | Create the 26 Sprint 1 subtasks as issues in this repository, each assigned to its responsible member and linked to its user story on the Kanban. Set up the hourly burndown sync and record acceptance status from development checks in the [test report](sprint-1/sprint1-test-report.md). | Phang | Keep the Kanban and burndown up to date as work finishes. | Board statuses were updated in batches rather than daily. |
| 16–17 November | Admin Gallery Improvements | Separate the admin Overview and Gallery management views; upload several photos at once with progress, drag and drop and a preview; bigger admin photo grid with a full-screen photo viewer; renew expired photo links automatically. | Ezz | Integrate with the review changes and include in the live demo. | Merged into main with the review changes on 18 November (#74). |
| 17 November | Sprint 1 User Review | Online review of the live website with the ThenFrame studio manager, recorded with consent. The manager asked for studio-only login with no customer accounts, more readable text, and bookings sent by email with WhatsApp follow-up. See the [user review](sprint-1/sprint1-user-review.md). | Naqyuddin | Apply the requested changes and refine the backlog. | — |
| 18 November | Refinement and Review Changes | Record Refinement 2 in the [refinement notes](sprint-1/sprint1-refinement.md): US01 retired, US02 studio-only. Remove customer accounts; add a small studio login icon; make helper text readable (contrast 4.0 → 8.7) and use the ThenFrame wordmark; send "Book your date" and the new Track booking tab to Coming soon pages. Merged and deployed in #74; tracked as [#75](https://github.com/phangsx25/ThenFrame_AppForge/issues/75). | Phang | Live demo on 20 November; booking form in Sprint 2 (US05). | 74 automated tests, lint, build and the verify check passed before merge. |
| 18 November | Burndown, Audit and Test Report | Burn down story points per closed subtask and fix the chart's date scale (#72). Move Tailwind to build-only dependencies so the production audit passes (#73). Restructure the [test report](sprint-1/sprint1-test-report.md): automated tests recorded once; 12 manual tests listed for QA. | Phang | Awwab completes the 12 manual tests on the live site. | Manual test results pending. |
| 18 November | Acceptance Tests | Test tasks for each story: registration and login ([#58](https://github.com/phangsx25/ThenFrame_AppForge/issues/58)), unauthorized access ([#60](https://github.com/phangsx25/ThenFrame_AppForge/issues/60)), gallery create, edit and upload ([#52](https://github.com/phangsx25/ThenFrame_AppForge/issues/52)), public and hidden content ([#61](https://github.com/phangsx25/ThenFrame_AppForge/issues/61)). US01 tests no longer apply after US01 was retired. | Awwab | Run the 12 manual tests for US02–US04 on the live site and record them in the [test report](sprint-1/sprint1-test-report.md). | Manual test results pending. |
| 18 November | Sprint 1 Presentation | Prepare the Sprint 1 demo slides: goal and backlog, testing and burndown, development practices, live demo, manager feedback and Sprint 2 plan. | Awwab, Phang, Munif, Ezz, Naqyuddin | Team splits the presentation parts and rehearses before 20 November. | Slides due 19 November, 6 PM. |
| 19 November | Public Site Redesign | Redesign the public website before the Sprint 1 demo, following the studio's reference sites: new homepage, full-screen menu, portfolio grid, Packages page, Contact page with an enquiry form that opens the studio's WhatsApp, and footer with Instagram links. Merged in [#76](https://github.com/phangsx25/ThenFrame_AppForge/pull/76); Track booking removed in [#77](https://github.com/phangsx25/ThenFrame_AppForge/pull/77); tracked as [#78](https://github.com/phangsx25/ThenFrame_AppForge/issues/78). | Naqyuddin | Replace photo placeholders when the studio sends photos. | Studio photos pending. |
| 19 November | Studio Follow-up | Confirm later stories with the studio after customer accounts were removed: WhatsApp enquiries are enough, booking management stays simple, booking tracking not needed, US08–US09 retired. Recorded as [Refinement 3](sprint-1/sprint1-refinement.md#refinement-3--19-november-2026-studio-follow-up) and in the [backlog](PRODUCT_BACKLOG.md). | Naqyuddin, Phang | Plan Sprint 2 scope after the Sprint 1 demo. | None. |

### Supporting references

Git timestamps below identify when code was committed, not the start date of every activity above.

| Activity | Supporting reference | Reference date / scope |
| --- | --- | --- |
| Project scope | [Product backlog](PRODUCT_BACKLOG.md), [Sprint 1 user stories](sprint-1/sprint1-user-story.md) | Markdown references prepared 14 November; activity dates above were provided retrospectively by the contributor. |
| Project foundation and UI design | `3d8696e`, `4713391` | Commits dated 13 November; they do not independently verify the earlier startup/design dates. |
| Backend and integration | `4713391`, `5569083`, `4b2a6ac` | Commits dated 13 November. |
| Refinement and cleanup | `44b8214`, `23e31f6`, `f2e4b75`, `e397df8` | Commits dated 14 November; selected fixes from `e397df8` were integrated into main as `8efa56e` on 15 November. The old branch was subsequently removed. |
| Latest Work implementation | `39eaa8c`, [test report](sprint-1/sprint1-test-report.md#latest-work-verification--15-november-2026) | 15 November; homepage preview, publication timestamp migration and automated/database verification. |
| Review changes and admin gallery | #74 (`0e2e48d`), #75 | Ezz's commits 16–17 November; review changes 18 November. |
| Burndown and audit | #72 (`baecee8`), #73 (`2c38249`) | 18 November. |
| Public site redesign | #76 (`55f8df2`), #77 (`18049e7`), #78 | Naqyuddin's commit 19 November, before the Sprint 1 demo. |
| Remaining verification | [VERIFICATION.md](VERIFICATION.md) | Consult the recorded limits and outstanding live acceptance checks. |

### Follow-up

| Item | Next step | Status |
| --- | --- | --- |
| Kanban and burndown/burnup | Maintain [Projects](https://github.com/users/phangsx25/projects/1) and [burndown](sprint-1/sprint1-burndown.md); points burn as story subtasks are closed. | All 26 story subtasks Done; burndown reached 0 on 18 November |
| Testing and acceptance | Awwab runs the remaining acceptance tests: US02 [#60](https://github.com/phangsx25/ThenFrame_AppForge/issues/60), US03 [#52](https://github.com/phangsx25/ThenFrame_AppForge/issues/52), US04 [#61](https://github.com/phangsx25/ThenFrame_AppForge/issues/61); record results in the [test report](sprint-1/sprint1-test-report.md). | 9 criteria passed by automated checks; 12 manual tests pending |
| User review and retrospective | User review held 17 November ([record](sprint-1/sprint1-user-review.md)); retrospective not yet recorded. | Review done; retrospective planned |

## Sprint 2 — 19 November–9 December 2026

### Daily progress

Record who worked on what and the next action here. Responsible people follow the Sprint 2 subtask assignments; each Kanban task is an issue in this repository (see [Sprint 2 tasks](sprint-2/sprint2-user-story.md)). Keep test steps, results and retest evidence in the [Sprint 2 test report](sprint-2/sprint2-test-report.md).

| Date (2026) | Focus | Work summary | Responsible person | Next action | Blockers / outstanding checks |
| --- | --- | --- | --- | --- | --- |
| 19 November | Sprint 2 Scope | Rename US05 and US06 after the studio follow-up: booking enquiry form, and enquiry list and status. | Phang, Naqyuddin | Present Sprint 1 on 20 November; turn the studio decisions into US05/US06 criteria. | Studio package list provided. |
| 20–22 November | No Development Activity | No development work recorded during this period. | — | Begin Sprint 2 planning. | — |
| 23–26 November | Sprint 2 Planning | Plan the Sprint 2 scope (US05–US07, 19 points). The sprint end was moved to 9 December with the agreed holiday extension. | Munif, Ezz, Naqyuddin, Phang, Awwab | Refine the US05/US06 acceptance criteria. | Studio package list provided. |
| 27–29 November | Planning and Refinement 1 | Record proposed US05/US06 changes in [Refinement 1](sprint-2/sprint2-refinement.md#refinement-1--29-november-2026): save the enquiry first and then open WhatsApp, TF-0001 references, at most 3 enquiries per phone in 10 minutes, saved albums as the style choice, New → Booked → Completed / Declined, same-day clash warning, Drive link on delivery. | Phang | Build US05/US06 against the revised criteria. | Product Owner decisions pending. |
| 1 December | Enquiry Form and Saved Albums | Save booking enquiries with reference numbers and build the enquiry form ([#81](https://github.com/phangsx25/ThenFrame_AppForge/issues/81), [#83](https://github.com/phangsx25/ThenFrame_AppForge/issues/83)); date pickers and a single Send on WhatsApp button. Customers save albums with a heart, see them on a new Saved albums page and tick them as style references ([#82](https://github.com/phangsx25/ThenFrame_AppForge/issues/82)). Allow Node.js 24 ([#79](https://github.com/phangsx25/ThenFrame_AppForge/pull/79)). | Munif, Ezz, Phang | Add packages and the admin enquiry list. | Studio package list provided. |
| 2 December | Home Page and Chat Button | Add a staggered photo strip to the home page and remove the portfolio button. Add a chat button that says the ThenFrame Assistant is coming soon (Sprint 3). | Phang | Combine the chat and Book now buttons. | — |
| 4 December | Packages, Payments and Booking Management | Customers choose a service, package and add-ons and see an estimate; one event date per enquiry; the studio's WhatsApp number +60 11-3318 5988 ([#84](https://github.com/phangsx25/ThenFrame_AppForge/issues/84)). Admin booking dashboard with status tabs ([#86](https://github.com/phangsx25/ThenFrame_AppForge/issues/86)), payment and delivery forms ([#87](https://github.com/phangsx25/ThenFrame_AppForge/issues/87)), status flow and admin-only access ([#88](https://github.com/phangsx25/ThenFrame_AppForge/issues/88)), payment record and date clash checks ([#89](https://github.com/phangsx25/ThenFrame_AppForge/issues/89)). Match the studio's live site design; one floating chat/Book now button. | Munif, Ezz, Naqyuddin, Phang | Awwab tests US05 ([#85](https://github.com/phangsx25/ThenFrame_AppForge/issues/85)) and US06 ([#90](https://github.com/phangsx25/ThenFrame_AppForge/issues/90)). | — |
| 4 December | Refinement 2 and Kanban Subtasks | Record [Refinement 2](sprint-2/sprint2-refinement.md) ([#80](https://github.com/phangsx25/ThenFrame_AppForge/pull/80)): Combo service, one event date, clash flag in the list, manual payment record, packages from the studio's package page. Renumber US08–US10 and add the AI enquiry message story ([#96](https://github.com/phangsx25/ThenFrame_AppForge/pull/96)); US09 set to Could ([#97](https://github.com/phangsx25/ThenFrame_AppForge/pull/97)). Create the 15 Sprint 2 subtasks (#81–#95) on the Kanban and close the 8 finished US05/US06 subtasks. | Phang | Keep the Kanban and burndown up to date. | Board updated in one batch; Product Owner decisions pending. |
| 4 December | Heritage Guide | Build the public heritage guide page with topic tabs and its database table; a section can only be published with a source and the name of who checked it ([#94](https://github.com/phangsx25/ThenFrame_AppForge/issues/94)). Page design and layout: [#91](https://github.com/phangsx25/ThenFrame_AppForge/issues/91), [#92](https://github.com/phangsx25/ThenFrame_AppForge/issues/92). | Munif, Ezz | Naqyuddin researches the content and sources ([#93](https://github.com/phangsx25/ThenFrame_AppForge/issues/93)). | No heritage content yet. |
| 8 December | Testing and Sprint Documents | Run the automated checks on the Sprint 2 branch: 122 tests, lint, build and audit pass. Prepare the Sprint 2 [test report](sprint-2/sprint2-test-report.md), [burndown](sprint-2/sprint2-burndown.md) and review/retrospective. | Phang | Awwab runs the 15 manual tests ([#85](https://github.com/phangsx25/ThenFrame_AppForge/issues/85), [#90](https://github.com/phangsx25/ThenFrame_AppForge/issues/90), [#95](https://github.com/phangsx25/ThenFrame_AppForge/issues/95)); merge the Sprint 2 branch to main. | Manual test results pending; Sprint 2 code not yet on the live site. |

### Supporting references

Git timestamps below identify when code was committed, not the start date of every activity above.

| Activity | Supporting reference | Reference date / scope |
| --- | --- | --- |
| Sprint 2 scope | `c758411`, [Sprint 2 user stories](sprint-2/sprint2-user-story.md) | 19 November. |
| Refinement | #80 (`b5c6f9a`), #96 (`2c38249`), #97 (`eafd80c`) | 4 December; Refinement 1 dated 29 November. |
| Enquiry form and saved albums | `fcdab61`, `d57e591`, `5e68d9b`, `91d23d1`, `805fac3` | 1 December, branch `feat/sprint2-booking-enquiries`. |
| Home page and chat button | `602312d`, `3365271` | 2 December. |
| Packages, payments and booking management | `542abee`, `e83a6a0`, `1ba30c2`, `ee9e0d5`, `726eb78`, `9a7574d` | 4 December. |
| Heritage guide | `10da6ec` | 4 December. |
| Tooling | #79 (`2008e81`) | 30 November–2 December. |
| Remaining verification | [VERIFICATION.md](VERIFICATION.md), [Sprint 2 test report](sprint-2/sprint2-test-report.md) | Manual acceptance checks outstanding. |

### Follow-up

| Item | Next step | Status |
| --- | --- | --- |
| Kanban and burndown/burnup | Maintain [Projects](https://github.com/users/phangsx25/projects/1) and [burndown](sprint-2/sprint2-burndown.md); points burn as story subtasks are closed. | 8 of 15 subtasks Done; 6.2 of 19 points remaining on 8 December |
| Testing and acceptance | Awwab runs the manual tests: US05 [#85](https://github.com/phangsx25/ThenFrame_AppForge/issues/85), US06 [#90](https://github.com/phangsx25/ThenFrame_AppForge/issues/90), US07 [#95](https://github.com/phangsx25/ThenFrame_AppForge/issues/95); record results in the [test report](sprint-2/sprint2-test-report.md). | 8 criteria passed by automated checks; 15 manual tests pending |
| Merge and deploy | Merge `feat/sprint2-booking-enquiries` into main and deploy. | Not started |
| User review and retrospective | Sprint 2 review and retrospective on 9 December. | Planned |

## Sprint 3 — 10–23 December 2026

| Date | Focus | Work summary | Responsible person | Next action | Blockers / outstanding checks |
| --- | --- | --- | --- | --- | --- |
| 10 December | Sprint 2 Close and Sprint 3 Plan | Finish Sprint 2 testing; block booked dates on the enquiry form with a custom calendar; add US08 admin heritage management to Sprint 2. Re-plan Sprint 3 on the board. | Awwab (planning and board), Munif (heritage editor), Ezz (heritage empty state), Naqyuddin (studio contact), Phang (booked dates, Sprint 2 tests) | Write the Sprint 3 stories and subtasks. | Sprint 3 scope not final |
| 11–20 December | No Development Activity | No development work recorded during this period. | — | Build Sprint 3. | — |
| 21 December | Sprint 3 Stories and Board | Write US09–US12 (13 points) with subtasks; assign subtasks; add the Sprint 3 board view, priorities and sub-issue links. | Awwab (priorities and approval), Munif, Ezz, Naqyuddin (story review), Phang (story writing and board) | Build the stories. | — |
| 21 December | US10–US12 Build and Testing | Customer reviews with personal one-use, 30-day feedback links; admin reviews list with Hide / Unhide; save counts and Latest / Most Loved tabs on the home and Portfolio pages. All US10–US12 criteria passed on the live site. | Phang (database and security rules), Munif (review form, admin reviews list, Most Loved tabs), Ezz (public reviews, save counts in admin), Naqyuddin (feedback link buttons, save counting), Awwab (testing) | Build US09. | — |
| 21 December | US09 Build and Testing | ThenFrame Assistant on Gemini (Flash-Lite with Flash backup), studio FAQ answers, terms note, instant greetings, WhatsApp button instead of the number. All US09 criteria passed. | Phang (Gemini function and limits), Ezz (chat window), Naqyuddin (studio FAQ), Awwab (testing) | Sprint 3 review on 23 December. | Gemini free-tier limits |
| 21 December | Sprint 3 Documents | Update the test report, burndown (0 of 13 points remaining), refinement record and review notes. | Awwab (test report and burndown), Phang (refinement and review notes) | Record the review and retrospective outcomes. | PO sign-off pending |

### Supporting references

| Activity | Supporting reference | Reference date / scope |
| --- | --- | --- |
| Booked dates and Sprint 2 close | `d10945a`, `d4dc153`, `14125f6` | 10 December. |
| Sprint 3 stories | `d84a718`, `2fb76ca` | 21 December. |
| US10–US12 | `a6deef9`, `82088c8`, `3f6603e`, `e1f2992`, `737d091` | 21 December. |
| US09 | `61ee59c`, `6051993`, `832bd53`, `baa114f`, `b712677` | 21 December. |
| Test results and burndown | `f20e7eb`, `741f604`, `212dc8a`, [Sprint 3 test report](sprint-3/sprint3-test-report.md) | 21 December. |

## Sprint 4 — 24 December 2026–6 January 2027

| Date | Focus | Work summary | Responsible person | Next action | Blockers / outstanding checks |
| --- | --- | --- | --- | --- | --- |
| 24–29 December | No Development Activity | No development work recorded during this period. | — | Plan and build Sprint 4. | — |
| 30 December | Sprint 2 and 3 User Review | The ThenFrame Studio owner reviewed Sprint 2 and 3: all features marked Yes, 3.5 / 5, with suggested improvements. See the [user review](sprint-3/sprint3-user-review.md). | Naqyuddin | Plan the suggestions into Sprint 4. | — |
| 30 December | Sprint 4 Refinement and Plan | Record Refinement 1: five stories, US13–US17 (16 points), from the backlog and the review feedback. | Phang (stories), Awwab (board and burndown) | Build the stories. | Product Owner decisions pending |
| 30 December | US13 Booking Page | One tab per stage, Send WhatsApp menu, confirmation and reminder messages with a calendar link, change date and private price note. Payment status worked out from the amounts; a new enquiry replaces older New ones from the same number. | Phang | Test US13. | On the `sprint-4` branch, not yet on the live site |
| 30 December | US14 Language Toggle | English / BM toggle on the public website; admin pages stay in English. | Munif, Ezz, Naqyuddin | Studio checks the Malay text; test US14. | On the `sprint-4` branch, not yet on the live site |
| 30 December | US15–US16 Build | Enquiry draft is saved and restored with next steps after sending; couples can share albums and their saved list with family. | Phang (US15); Ezz, Munif, Naqyuddin (US16) | Test US15 and US16. | On the `sprint-4` branch, not yet on the live site |
| 30 December | US17 Monthly Studio Report | Admin-only monthly report with print, CSV and Excel export. | Naqyuddin, Phang, Munif, Ezz | Test US17. | On the `sprint-4` branch, not yet on the live site |
| 31 December | Studio Photos and Sprint Documents | Show the studio's photos on the home page; update the Sprint 2 and 3 review documents. | Phang | Sprint 4 testing (Awwab). | US13–US17 testing not yet done |

### Supporting references

| Activity | Supporting reference | Reference date / scope |
| --- | --- | --- |
| Refinement 1 | `b75c38d` (`sprint-4` branch) | Records the 30 December refinement. |
| US13 and enhancements | `a63c945`, `6067854`, `b7a16b7`, `164a09c` (`sprint-4`) | 30 December. |
| US14 | `b62f9bc`, `7270519`, `576e4fc` (`sprint-4`) | 30 December. |
| US15–US16 | `ffd6333`, `7adea27` (`sprint-4`) | 30 December. |
| US17 | `170b8cf`, `0df8231`, `a6714c1` (`sprint-4`) | 30 December. |
| Home page photos | `0127936`, `3983c63`, `6b64850`, `5303f6f` | 31 December. |
