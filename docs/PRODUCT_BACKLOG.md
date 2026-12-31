# ThenFrame — Product Backlog and MVP Plan

## Overview

ThenFrame's product backlog covers US01–US17 (renumbered on 4 and 10 December 2026, Sprint 3 re-planned on 21 December 2026; see [story mapping](#backlog-refinement-and-story-mapping)), their priorities, estimates, dependencies and four-sprint delivery plan. The MVP includes US02–US07. US01 was retired on 18 November 2026 after the Sprint 1 review (see [Sprint 1 refinement](sprint-1/sprint1-refinement.md#refinement-2--18-november-2026-after-the-sprint-1-user-review)).

Use the sprint documents for detailed requirements and tasks (Sprint 1 tasks are role-based: Frontend — Munif, Ezz; Backend — Naqyuddin, Phang; QA — Awwab; setup [#35](https://github.com/phangsx25/ThenFrame_AppForge/issues/35)), [GitHub Projects](https://github.com/users/phangsx25/projects/1) for current ownership and status, and [VERIFICATION.md](VERIFICATION.md) for implementation and test evidence.

## Users

As in the Lean Canvas, ThenFrame has two types of user:

- **Wedding couples** (and their families): view the latest albums, check the services offered and contact the studio. They need no account. Wedding couples include their families and other public visitors to the website.
- **ThenFrame studio staff** (the studio owner and his team): log in as admin to upload photos, create albums, update past work and manage bookings.

## Product outcome and evidence

ThenFrame: Wedding Photography Portfolio & Gallery Management Website serves wedding couples, wedding couples and ThenFrame Photography Studio staff. The intended outcome is one system for exploring photography, customized booking enquiries, studio management and eventual photo selection/delivery, with traditional Malay wedding education.

Partner: ThenFrame Photography Studio; contact: Encik Izzudin, studio owner, via WhatsApp.

| Evidence ID | Source | Planning implication / qualification |
| --- | --- | --- |
| INT01 | Written owner interview in the “ThenFrame AD Stakeholder” WhatsApp group, 28 October 2026 | Manual booking, communication, photo organization and final delivery take too much time. Supports US03, US05–US06 and US08–US09. Consultation scheduling and confirmation are included in US06. |
| OBS01 | Planned studio observation on 19 November 2026 in the supplied refinement; partner availability remains to be confirmed | Pending. Record response/delivery baselines and verify actual tools; findings may change US05–US06 ordering. |
| ASM01 | Team assumption, not confirmed in INT01 | Wedding couple accounts were not confirmed: at the Sprint 1 user review (17 November 2026) the studio manager said a wedding is usually booked once, so wedding couples do not need an account, and US01 was retired. Public browsing was demonstrated; AI summaries, AI FAQ and customer feedback still need owner validation. |
| ASM02 | S02 assumption, not confirmed in INT01 | WhatsApp, calls, Google Drive and hard disks are assumed current tools; verify through OBS01. |
| SULAM01 | Course community objective | Supports US07 and US08, and US14 (English / BM toggle), which aims to make the website and heritage content easier for the community to read; US14 is built but not yet tested or live. Course goal rather than partner evidence. |
| REV01 | Sprint 2 and 3 studio user review, 30 December 2026 ([record](sprint-3/sprint3-user-review.md)) | Partner feedback that shaped Sprint 4: payment balance, duplicate enquiries, saved enquiry drafts (US15), album sharing (US16) and the monthly report (US17). |

## Ordered backlog

Detailed stories and refinement templates by sprint:

- [Sprint 1 — US01–US04](sprint-1/sprint1-user-story.md): acceptance criteria and task allocation.
- [Sprint 2 — US05–US08](sprint-2/sprint2-user-story.md): refined stories, acceptance criteria and tasks.
- [Sprint 3 — US09–US12](sprint-3/sprint3-user-story.md): AI FAQ assistant, customer reviews, admin feedback link and review hiding, and the Most Loved section.
- [Sprint 4 — US13–US17](sprint-4/sprint4-user-story.md): booking confirmation and reminders, English/BM toggle, smoother enquiry, album sharing and the monthly studio report (16 points).

Estimates use Fibonacci story points (1, 2, 3, 5, 8, 13), representing relative effort, complexity and uncertainty, not hours. Sprint allocation is a forecast and may change with progress and partner feedback.

| Order / ID | Feature | Priority | Points | Planned sprint | Evidence |
| --- | --- | --- | --- | --- | --- |
| 1 / US01 | Wedding couple registration and login (**retired 18 Nov 2026** after the Sprint 1 review) | Retired | 3 | 1 | ASM01 |
| 2 / US02 | Secure administrator login | Must | 3 | 1 | Security assumption |
| 3 / US03 | Gallery upload and management | Must | 5 | 1 | INT01 |
| 4 / US04 | Public portfolio browsing | Must | 5 | 1 | ASM01 |
| 5 / US05 | Booking enquiry form | Must | 8 | 2 | INT01 |
| 6 / US06 | Enquiry list and status | Must | 8 | 2 | INT01 |
| 7 / US07 | Traditional Malay wedding heritage guide | Should | 3 | 2 | SULAM01 |
| 8 / US08 | Admin heritage content management (**new 10 Dec 2026**; split from US07) | Should | 2 | 2 | SULAM01 |
| 9 / US09 | AI FAQ assistant (previously US11) | Could | 5 | 3 | ASM01 |
| 10 / US10 | Customer reviews, wedding couple chooses whether to show (moved from Sprint 4; **refined 21 Dec 2026**) | Could | 3 | 3 | ASM01 |
| 11 / US11 | Admin feedback link, review hiding and save counts (**new 21 Dec 2026**) | Could | 2 | 3 | INT01 |
| 12 / US12 | "Most Loved" section (**new 21 Dec 2026**) | Could | 3 | 3 | ASM01 |
| 13 / US13 | Booking confirmation and reminders on WhatsApp | Must | 2 | 4 | ASM02 |
| 14 / US14 | English / Bahasa Melayu language toggle | Could | 5 | 4 | — |
| 15 / US15 | Smoother enquiry: saved draft and next steps (**new 30 Dec 2026**) | Should | 2 | 4 | REV01 |
| 16 / US16 | Share albums with family (**new 30 Dec 2026**) | Should | 2 | 4 | REV01 |
| 17 / US17 | Monthly studio report (**new 30 Dec 2026**) | Must | 5 | 4 | REV01 |

**Retired:** US01 (18 November 2026); the original US08 *private client albums and final photo delivery* and US09 *wedding couple private album viewing, selection and download* (19 November 2026: the studio sends full-quality files directly); and the original US10 *AI booking enquiry summaries* (4 December 2026, replaced by the new US09). On 4 December 2026 the numbers US08–US10 were reused for the remaining stories; see [story mapping](#backlog-refinement-and-story-mapping).

**Refined forecast (4 December 2026):** 10 story IDs; active stories total 48 points: Sprint 1 = 16, Sprint 2 = 19, Sprint 3 = 10 (US08, US09), Sprint 4 = 3 (US10). These are planned estimates, not completed or committed work. US01's 3 points stay in the Sprint 1 total as historical work; it is retired and will not be developed further.

**Update 10 December 2026:** US08 admin heritage management added to Sprint 2 (2 points); active stories total 50 points: Sprint 2 = 21 (US05–US08), Sprint 3 = 10 (US09–US10), Sprint 4 = 3 (US11).

**Update 21 December 2026 (Sprint 3 re-plan):** the AI enquiry message story was dropped; customer reviews moved into Sprint 3 as US10 (3 points); the admin collection stats idea was replaced by US11 admin feedback link, review hiding and save counts (2 points); US12 Most Loved section added (3 points). Sprint 3 = 13 points (US09–US12). Booking reminders (US13) and the English/BM toggle (US14) stay in the backlog. Each story covers one user's view.

**Update 30 December 2026 (Sprint 4 planning):** Sprint 4 is US13–US17 (16 points), planned from the backlog and the Sprint 2 and 3 review. Active and historical stories total 66 points: Sprint 1 = 16, Sprint 2 = 21, Sprint 3 = 13, Sprint 4 = 16.

### User stories

- **US01:** As a wedding couple, I want to register a secure account and log in, so that my personal details and booking history are saved and tracked. *(Retired 18 November 2026 after the Sprint 1 review: wedding couples book without an account.)*
- **US02:** As a ThenFrame studio staff member, I want to log in securely with administrator credentials, so that I can access the backend dashboard without unauthorized users breaking in.
- **US03:** As a ThenFrame studio staff member, I want to upload and manage wedding photos in the gallery, so that I can organize and display my photography collections online.
- **US04:** As a wedding couple, I want to browse wedding events and collections, so that I can find ideas for my wedding before deciding to book.
- **US05:** As a wedding couple, I want to send a booking enquiry with my event details without creating an account, so that the studio gets everything it needs in one message and can reply on WhatsApp.
- **US06:** As a ThenFrame studio staff member, I want to see all booking enquiries in one list, update their status and record payments and delivery, so that I do not miss any wedding couple or payment.
- **US07:** As a wedding couple or member of the community from any cultural background, I want to browse and learn about traditional Malay wedding attire and heritage stories on the website so that I can appreciate local Malay customs and explore traditional Malay wedding photography styles.
- **US08:** As a ThenFrame studio staff member, I want to add, edit and delete heritage guide sections, so that the guide stays accurate and up to date without changing code. *(New 10 December 2026; split from US07, which covers only the wedding couple view. US07 AC7 moved here as AC3.)*
- **US09:** As a wedding couple, I want to interact with an AI assistant to get instant answers to common questions (FAQ) about packages and studio information, so that I can get quick information anytime without waiting for manual replies. *(Previously US11. The original US08 was retired on 19 November 2026.)*
- **US10:** As a wedding couple, I want to submit a rating and review after our photo session and choose whether it is shown on the website, so that I can share my experience and help future wedding couples decide. *(Moved from Sprint 4 on 10 December 2026; refined 21 December 2026.)*
- **US11:** As a ThenFrame studio staff member, I want to send wedding couples the feedback link, hide inappropriate reviews and see how many people saved each collection, so that I can collect genuine reviews, keep the website professional and know which styles are popular. *(New 21 December 2026; replaces the admin collection stats idea.)*
- **US12:** As a wedding couple, I want to see the studio's most loved collections, so that I can quickly find the styles other wedding couples liked. *(New 21 December 2026.)*
- **US13:** As a ThenFrame studio staff member, I want to send confirmation and reminder messages on WhatsApp from the Booking page, so that wedding couples are kept informed and I know what has been sent.
- **US14:** As a wedding couple, I want to switch the public website between English and Bahasa Melayu, so that I can read it in the language I prefer.
- **US15:** As a wedding couple, I want my unfinished enquiry to be saved, so that I do not have to type it again.
- **US16:** As a wedding couple, I want to share a list of saved albums with family by link, so that we can choose together.
- **US17:** As a ThenFrame studio staff member, I want a monthly report of enquiries, bookings, payments, reviews and most saved albums, so that I can see how the studio is doing.

### Epics and dependencies

| Epic | Stories | Outcome |
| --- | --- | --- |
| 1. Customer Experience & Booking | US01, US04, US05, US14, US15 | Browse, choose a language and submit enquiries without losing them. |
| 2. Studio Operations & Management | US02, US03, US06, US13, US17 | Secure management, galleries, bookings, reminders and monthly reports. |
| 3. Client Photo Management and Delivery | Retired (original US08–US09) | Retired 19 November 2026: the studio delivers full-quality files directly. |
| 4. AI-Powered Automation & Support | US09 | Service FAQ answers. |
| 5. Customer Feedback and Cultural Heritage | US07, US08, US10, US11, US12, US16 | Reviews, popular and shared collections, and traditional Malay wedding knowledge. |

US02 enables US03; US03 supplies US04. US05 supplies enquiries for US06; US06 supplies the completed bookings that US11 sends feedback links for, and US10 reviews arrive through those links. US12 counts the albums saved in US05. US06 includes review, availability and booking confirmation. US07–US08 provide the heritage guide in Sprint 2; US09–US12 follow in Sprint 3, and US13–US17 are planned for Sprint 4. Risks include authentication, uploads, storage, booking conflicts, package requirements, cultural content accuracy and AI integration.

## Sprint 1 acceptance criteria

These are requirement lists, not completed checklists. Record results and evidence separately.

### US01 — Customer registration and login

1. New users can register with a name, unique username, email address and valid password.
2. Registered users log in with their username and password.
3. Incorrect login details display an error message.
4. The system prevents duplicate email registration and enforces unique, case-insensitive usernames.
5. Users can log out and cannot access protected account pages after logging out.

**Dependencies and risks:**

- Requires a user database and authentication system.
- Passwords must be stored securely.
- Authentication errors may prevent users from accessing their accounts.
- Booking history depends on the booking function planned for Sprint 2 (US05).

**Tasks:**

| Task | Responsible member(s) | Completion evidence |
| --- | --- | --- |
| Design registration/login pages | Munif, Ezz | UI screenshots |
| Create user database structure | Naqyuddin, Phang | Database schema |
| Develop registration/login/logout | Munif, Ezz, Naqyuddin, Phang | Working authentication |
| Test valid/invalid login access | Awwab | Test results |

### US02 — Administrator login

1. Authorized studio staff log in with their username and password.
2. Successful admin login redirects to the admin dashboard.
3. Incorrect login details display an error message.
4. Regular wedding couples cannot access admin-only pages.
5. Studio staff can log out, and protected dashboard pages cannot be accessed after logout.
6. Public users cannot register themselves as studio staff.

**Dependencies and risks:**

- Requires the authentication system and user database.
- Requires admin roles and access permissions.
- Incorrect access control may expose private studio information.

**Tasks:**

| Task | Responsible member(s) | Completion evidence |
| --- | --- | --- |
| Design admin login/dashboard | Munif, Ezz | UI screenshots |
| Set up authorized accounts/roles | Naqyuddin, Phang | Database records and role configuration |
| Develop admin login/dashboard access | Munif, Ezz, Naqyuddin, Phang | Working admin dashboard |
| Test invalid login/unauthorized access | Awwab | Test results |

### US03 — Gallery management

1. Logged-in studio staff can upload wedding photos to the system.
2. Studio staff can create a gallery collection with a title, description and event type.
3. Studio staff can add uploaded photos to a selected collection.
4. Studio staff can view, edit and delete their uploaded photos and collections.
5. The system accepts JPG/JPEG, PNG and WebP images up to 8 MB (8,388,608 bytes) per file, and rejects unsupported file types or larger files.
6. Uploaded photos and collection details remain saved after refreshing the page.
7. Regular wedding couples and wedding couples cannot access photo upload or gallery management functions.

**Dependencies and risks:**

- Requires secure admin login (US02).
- Requires photo storage and a gallery database.
- Requires wedding photographs and permission from ThenFrame to display them.
- Large images may increase storage usage and loading time.
- Photo editing and deletion must be handled carefully to avoid accidental data loss.
- The per-file upload limit is 8 MB (8,388,608 bytes), with JPG/JPEG, PNG and WebP supported.

**Tasks:**

| Task | Responsible member(s) | Completion evidence |
| --- | --- | --- |
| Design upload/gallery management pages | Munif, Ezz | UI screenshots |
| Create photo/collection database structures | Naqyuddin, Phang | Database schema |
| Implement upload/file validation | Munif, Ezz, Naqyuddin, Phang | Working upload function |
| Implement collection creation/editing/deletion | Munif, Ezz, Naqyuddin, Phang | Working gallery management |

### US04 — Public portfolio browsing

1. Wedding couples can browse public wedding photography collections without logging in.
2. Wedding couples can open a collection to view its wedding photos and details.
3. Wedding couples can browse and filter collections by event type.
4. Only photos and collections marked as public are displayed to wedding couples.
5. The gallery works properly on both mobile and desktop screens.
6. The system displays a message when a collection has no photos.
7. Wedding couples cannot upload, edit or delete gallery photos or collections.
8. The homepage displays the three most recently published public collections in Latest Work, with links to each collection and View All; private collections are excluded and ordinary edits do not change publication order.

**Dependencies and risks:**

- Requires gallery management (US03).
- Requires collections and photos uploaded by the staff member.
- Requires permission from ThenFrame to display selected photographs publicly.
- Large images may affect page loading speed.
- Incorrect access permissions may expose private photographs.

**Tasks:**

| Task | Responsible member(s) | Completion evidence |
| --- | --- | --- |
| Design portfolio/collection pages | Munif, Ezz | UI screenshots |
| Develop browsing/photo viewing | Munif, Ezz | Working portfolio pages |
| Connect portfolio to gallery database | Naqyuddin, Phang | Displayed gallery data |
| Implement public access/visibility rules | Naqyuddin, Phang | Access-control test results |
| Test gallery across device screens | Awwab | Responsive test results |

## Sprint 2 user story details

US05–US07 follow the supplied refinement. Approval and task allocation remain pending; these are requirements and expected evidence, not completed work. See the Sprint 2 document for [evidence context](sprint-2/sprint2-user-story.md#evidence-context) and [open implementation decisions](sprint-2/sprint2-user-story.md#clarifications-before-implementation).

### US05 — Booking enquiry form

**Updated 19 November 2026** ([Refinement 3](sprint-1/sprint1-refinement.md#refinement-3--19-november-2026-studio-follow-up)): renamed and simplified after the studio follow-up. The enquiry is saved in the system and then opens the studio's WhatsApp; the staff member tracks each enquiry's status. The acceptance criteria below were revised on 29 November and 4 December 2026 ([Sprint 2 refinement](sprint-2/sprint2-refinement.md#refinement-1--29-november-2026)); Product Owner approval is pending.

**User story:** As a wedding couple, I want to send a booking enquiry with my event details without creating an account, so that the studio gets everything it needs in one message and can reply on WhatsApp.

**Priority:** Must · **Estimate:** 8 points · **Evidence:** INT01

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

### US06 — Enquiry list and status

**Updated 19 November 2026** ([Refinement 3](sprint-1/sprint1-refinement.md#refinement-3--19-november-2026-studio-follow-up)): renamed and simplified after the studio follow-up. The enquiry is saved in the system and then opens the studio's WhatsApp; the staff member tracks each enquiry's status. The acceptance criteria below were revised on 29 November and 4 December 2026 ([Sprint 2 refinement](sprint-2/sprint2-refinement.md#refinement-1--29-november-2026)); Product Owner approval is pending.

**User story:** As a ThenFrame studio staff member, I want to see all booking enquiries in one list, update their status and record payments and delivery, so that I do not miss any wedding couple or payment.

**Priority:** Must · **Estimate:** 8 points · **Evidence:** INT01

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

### US07 — Traditional Malay wedding heritage guide

**User story:** As a wedding couple or member of the community from any cultural background, I want to browse and learn about traditional Malay wedding attire and heritage stories on the website so that I can appreciate local Malay customs and explore traditional Malay wedding photography styles.

**Priority:** Should · **Estimate:** 3 points · **Evidence:** SULAM01

1. Wedding couples can access the heritage guide without logging in.
2. Wedding couples can browse information about traditional Malay wedding attire and customs.
3. Wedding couples can read descriptions explaining the meaning of different wedding traditions.
4. The content is organized into clear sections for easy browsing.
5. Text and images display correctly on mobile and desktop devices.
6. The system displays an appropriate message if no heritage content is available.

*AC7 moved to US08 on 10 December 2026.*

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

## MVP scope and validation

**Included MVP:** US02–US07 (US01 retired 18 November 2026). Wedding couples browse collections without an account, specify services, event details and preferences, select available package options if supplied, submit an enquiry and receive confirmation after consultation. Studio staff log in, manage galleries, review enquiries, check availability, schedule consultations and confirm bookings. Package options are included only when provided by the studio; a staff member package-catalogue editor is not an agreed requirement. Wedding couples can access the Malay wedding heritage guide without logging in.

**Retired:** US01 (18 November 2026), the original US08–US09 (19 November 2026) at the studio's request, and the original US10 AI enquiry summaries (4 December 2026, replaced). Their numbers US08–US10 are reused (see mapping).

**Deferred beyond MVP:** US09–US12 in Sprint 3 (FAQ assistant, reviews, admin feedback link, Most Loved), and US13–US17 in Sprint 4. Deferred does not mean removed from the backlog.

| Success measure | Proposed target | Method |
| --- | --- | --- |
| Booking enquiry submission | 90% successful completion; users complete without help | Task-based user testing |
| Admin booking management | Review a booking without critical errors | Partner demonstration |
| Portfolio accessibility | Functional on mobile and desktop | Responsive testing |
| User satisfaction | Average 4/5 | Post-testing feedback form |
| Heritage guide usefulness | Average 4/5 | Community user feedback during Sprint 2 |
| Reliability | No critical errors in core workflows | Functional testing |

Enquiry response time and photo delivery time targets must be agreed after OBS01 baseline collection.

Partner validation: the Sprint 1 user review with the studio manager took place online on 17 November 2026 (see [Sprint 1 user review](sprint-1/sprint1-user-review.md)); the class demo is on 20 November 2026; OBS01 timing remains to be confirmed. Planned next: MVP demonstration after Sprint 2; studio testing of gallery/booking management; simulated enquiries and consultations; interviews/usability feedback; improvements ordered by partner feedback. Collect community feedback on the heritage guide during Sprint 2. Apart from the 17 November review, these are proposed activities subject to partner availability/agreement.

Feasibility requirements: desktop/mobile browser access, development/test environment before public deployment, an admin role (no wedding couple accounts since US01 was retired), secure authentication, restricted management access, protection of wedding couple information/private photos, advance coordination of partner sessions and core booking before AI/advanced photo management.

## Four-sprint schedule

Sprint 2 includes a one-week holiday extension. Sprints 3 and 4 each run for two weeks.

| Sprint | Current dates | Stories | Usable increment / review |
| --- | --- | --- | --- |
| 1 | 5–18 November 2026 | US01–US04 | Admin login, upload/collections and public portfolio; wedding couple registration built, then retired after the review. |
| 2 | 19 November–9 December 2026 | US05–US08 | Enquiries, booking/consultation management, heritage education and admin heritage management. |
| 3 | 10–23 December 2026 | US09–US12 | AI FAQ assistant, customer reviews, admin feedback link and review hiding, Most Loved section; 13 points (re-planned 21 December 2026). |
| 4 | 24 December 2026–6 January 2027 | US13–US17 | Booking reminders, English/BM toggle, saved enquiry drafts, album sharing and monthly studio report; 16 points (planned 30 December 2026). |

## Sprint 1 calendar and completion rules

Selected scope: US01–US04, 16 points. Setup/database work belongs within US01/US02 rather than a separate story.

| Date (2026) | Planned activity / output |
| --- | --- |
| 5 November | Sprint start and planning: agree goals, scope and tasks. |
| 6–15 November | Development; 9 November is marked as the Deepavali public holiday in the supplied calendar. |
| 11 November | Backlog refinement. |
| 16 November | Testing and refinement. |
| 17 November | User review and feedback; video recording required. |
| 18 November | Sprint end, internal Sprint Review and finalize MVP (calendar wording). |
| 20 November, 08:00–11:30 | Sprint 1 class demo and presentation on the live site, after Sprint 1 ends; Sprint 2 begins 19 November. |

The calendar's “finalize MVP” wording does not change the product MVP boundary of US01–US07 across Sprints 1–2. The user review took place on 17 November 2026; acceptance testing is still in progress (see [Sprint 1 test report](sprint-1/sprint1-test-report.md)).

Calendar routine: daily stand-up of 10–15 minutes; working dates listed are 5–6, 10, 12–13 and 16–18 November. Backlog refinement is scheduled on 11 November. Maintain Kanban and burndown/up regularly.

Burndown starts at 16 points. Since 18 November 2026, each story's points are split evenly across its subtasks and burn on the day each subtask is closed, so the chart shows progress within a story (see [Sprint 1 burndown](sprint-1/sprint1-burndown.md)). Scrum Master updates after each Daily Scrum. New requirements/partner suggestions enter the product backlog; in-sprint scope changes require Product Owner agreement and a dated change log with change/reason. A separate retrospective follows review; its exact date is not specified in the supplied calendar.

### Definition of Done

1. Acceptance criteria met, including error and access cases.
2. Agreed automated feature tests pass; test-framework alignment is listed below.
3. Pull request reviewed and merged to main.
4. Works at phone and desktop width.
5. Deployed to staging.
6. No client data or private photos in Git.
7. Accepted by the Product Owner.

Review scenario: owner logs in as admin, creates a collection and uploads sample photos; opens the public portfolio on a phone without login; checks that a wedding couple account cannot open the admin page. Feedback receives a `feedback` tag and Product Owner ordering at Sprint 2 Planning. A separate Start/Stop/Continue retrospective agrees one improvement action, for example PR review within 24 hours.

## Booking availability and management rules

> **Proposed change, 29 November and 4 December 2026 (pending PO approval):** the built increment uses one event date per enquiry and warns about bookings on the same day instead of enforcing time intervals; consultations are arranged on WhatsApp, as the studio asked on 19 November. See the [Sprint 2 refinement](sprint-2/sprint2-refinement.md#refinement-1--29-november-2026). The rules below are kept for reference until the Product Owner decides.

- Confirmed by the contributor on 16 November 2026: check event time intervals, not whole-day capacity. Overlapping confirmed events are rejected; adjacent bookings may share an end/start boundary. Times are entered and displayed in Asia/Kuala_Lumpur.
- Pending enquiries and consultations do not reserve event capacity. A staff member supplies a future start and later end when confirming. Each enquiry currently has one continuous reserved window, including its full reserved span for a multi-day event.
- The database enforces non-overlap and saves the reservation and Confirmed status together. Version checks reject stale admin edits. A failed confirmation or reschedule leaves the previously saved record intact.
- Studio staff can review Pending, Under review and Rejected enquiries; confirmed records remain Confirmed while their event times can be rescheduled without conflicts. Cancellation/reopening of confirmed bookings is not implemented in this increment.
- One consultation record per enquiry supports Online/Offline and Scheduled/Completed/Cancelled. Online requires a manually supplied HTTPS meeting link; Offline requires a location. Changes are saved and visible only to studio staff and the enquiry's wedding couple.
- Initial implementation allows manual booking confirmation without enforcing consultation completion. The studio's final consultation prerequisite, travel buffers, split multi-day slots and booking-cancellation rules still require agreement. No automatic WhatsApp/email notification or meeting-link generation is included.

## Enquiry phone and reference rules

- Wedding couples may enter Malaysian mobile numbers without spaces, including a missing leading zero. For example, `0181234567` and `181234567` identify the same number; the form displays `0181234567` after validation. Existing `+60` and formatted inputs remain supported. Valid international numbers require an explicit country code.
- Save normalized phone numbers with their country code, and display Malaysian numbers locally without spaces. Phone validation checks numbering format; it is not an OTP or ownership check.
- Display a server-assigned reference such as `TF-ENQ-000001`. The database sequence produces unique, increasing references; gaps can occur after failed or retried transactions. Wedding couples cannot select or overwrite a reference.
- Existing enquiries receive references without changing their UUIDs or rewriting existing contact information. Retrying the same saved enquiry retains its reference. UUIDs remain internal retry keys and are not shown as the wedding couple reference.

## Latest Work

The homepage automatically displays the three most recently published public collections, with links to each collection and View All for the complete portfolio. Collections are sorted by `published_at` descending. Changing Private to Public records a new publication time; editing an already public collection does not promote it. Private collections remain excluded. For public collections predating this feature, creation time is used as a historical fallback because their original publication time was not recorded.

## Portfolio event types

Portfolio collections are classified by event type, not photography style or ethnicity: Akad / Nikah, Reception, Akad & Reception, Engagement, Pre/Post Wedding, Others. This supports the studio's range of wedding activities. Services such as Photography, Videography and Combo belong to booking enquiries, not the portfolio category list. The portfolio currently supports photographs only. Existing custom categories are retained until the owner assigns an appropriate event type.

## Username login

Wedding couples and studio staff use a unique username and password. Usernames have 3–40 characters, start with a letter and contain only letters, numbers or underscores; comparison is case-insensitive. Email remains required for confirmation and password recovery. Existing accounts have usernames assigned and can change them in Account settings. Email is not offered as a website login method. Username changes affect only the current account and never its role.

## Items to refine

- **US05–US07:** refined criteria are documented; confirm remaining package, availability, consultation and heritage-content decisions before implementation.
- **US09–US12:** built and live; all acceptance criteria passed manual tests on 21 December 2026 ([test report](sprint-3/sprint3-test-report.md)); reviewed by the studio on 30 December 2026 ([user review](sprint-3/sprint3-user-review.md)).
- **US13–US17:** built on the `sprint-4` branch; manual testing and Product Owner approval are pending ([Sprint 4 user stories](sprint-4/sprint4-user-story.md)).
- **US03 upload acceptance:** verify JPG/JPEG, PNG and WebP uploads at or below 8 MB, and rejection of unsupported formats and files above 8 MB.
- **Test framework:** use Vitest and actual manual/integration checks for this React/Vite project; the earlier Pest reference is superseded.
- **Partner validation:** the 17 November review is done; confirm the OBS01 observation and use findings to refine the backlog.
- **Studio follow-up (19 November 2026):** enquiries go to the studio's WhatsApp through the contact form (email optional later); booking management stays simple; booking tracking by reference number is not needed; US08–US09 retired. See [Refinement 3](sprint-1/sprint1-refinement.md#refinement-3--19-november-2026-studio-follow-up).
- **Customer feedback without accounts (US10):** decided 21 December 2026: the staff member sends a feedback link on WhatsApp (US11) and the wedding couple submits without an account.
- **Sprint 3 scope:** re-planned on 21 December 2026 as US09–US12 (13 points).

Record approved scope changes and their reasons in the relevant sprint refinement document.

## Backlog refinement and story mapping

The contributor supplied a refined backlog dated 11 November 2026. Local documentation was aligned on 15 November; this is not evidence of a meeting or team/Product Owner approval. Approval remains pending team and Product Owner confirmation. Calendar dates follow the previously confirmed project schedule above.

| Previous story | Refined story | Change |
| --- | --- | --- |
| US06 + US07 | US06 | Merge booking review, availability, consultations and confirmation; 8 points. |
| US13 | US07 | Move heritage education into Sprint 2; 3 points, Should. |
| US09 | US08 | Private client albums in Sprint 3; 8 points, Should. |
| US10 | US09 | Customer selection/download in Sprint 3; 8 points, Must. |
| US08 | US10 | AI summaries in Sprint 4; 5 points, Must. |
| US11–US12 | US11–US12 | Retain FAQ and feedback in Sprint 4. |

**Renumbering, 4 December 2026** (Phang; team and Product Owner confirmation pending). The original US08–US09 were retired on 19 November 2026, and the original US10 is replaced by a new AI story. Their numbers are reused so the active stories stay consecutive:

| Previous story | New story | Change |
| --- | --- | --- |
| US08, US09 (private albums, selection/download) | — | Retired 19 November 2026; numbers reused. |
| US10 (AI booking enquiry summaries) | — | Replaced by AI help writing the enquiry message. |
| US11 (AI FAQ assistant) | US08 | Moved to Sprint 3; 5 points, Could. |
| — | US09 | New: AI help writing the enquiry message; 5 points, Could, Sprint 3. |
| US12 (customer ratings and feedback) | US10 | Sprint 4; 3 points, Could. |

**Renumbering, 10 December 2026** (Phang; Sprint 3 had not started). Admin heritage management is split from US07 as a new US08; the later stories move up by one:

| Previous story | New story | Change |
| --- | --- | --- |
| US07 AC7 (heritage checked before publication) | US08 | New: admin heritage management; 2 points, Should, Sprint 2. |
| US08 (AI FAQ assistant) | US09 | Sprint 3; 5 points, Could. |
| US09 (AI help writing the enquiry message) | US10 | Sprint 3; 5 points, Could. |
| US10 (customer ratings and feedback) | US11 | Sprint 4; 3 points, Could. |

**Re-plan, 21 December 2026** (Sprint 3 not started): US10 becomes customer reviews (previously US11 customer ratings and feedback, Sprint 4); the AI enquiry message story is dropped; US11 admin feedback link and review hiding, and US12 Most Loved, are new; US13 booking reminders and US14 language toggle are in the backlog.

Documents dated before 4 December 2026 use the previous numbers (for example, Sprint 1 Refinement 3's "US08–US09 retired" refers to the private album stories). Kanban issue numbers are unchanged; only their titles changed.

Sprint 1 remains US01–US04. Retain subsequent agreed details: username-only login, 8 MB image limit, event-type portfolio filtering and Latest Work. Historical evidence may use previous IDs; interpret it using this mapping. GitHub Projects was aligned on 16 November 2026: 12 active stories and 64 points, matching story details, priorities, estimates, planned sprint dates and order. At that time US01–US04 were In review, US05 and US06 were In progress, and US07–US12 remain Backlog. US06 development is on sprint-2-us06-booking-management, created from the US05 branch; it is not merged into main. The superseded standalone consultation issue is closed as not planned and removed from the board; its scope is included in US06. Issue numbers remain unchanged to preserve history.

**Update 19 November 2026 (studio follow-up, relayed by Naqyuddin):** US08–US09 retired; WhatsApp enquiries are enough for now; booking tracking is not needed. The public site redesign with Packages and Contact pages was merged in [#76](https://github.com/phangsx25/ThenFrame_AppForge/pull/76).

**Update 18 November 2026 (after the Sprint 1 review):** US01–US04 are Done on the Kanban and all 26 Sprint 1 subtasks are closed. US01 is retired and wedding couple accounts were removed from the website; the review changes are recorded in [Sprint 1 refinement](sprint-1/sprint1-refinement.md#refinement-2--18-november-2026-after-the-sprint-1-user-review) and [#75](https://github.com/phangsx25/ThenFrame_AppForge/issues/75).
