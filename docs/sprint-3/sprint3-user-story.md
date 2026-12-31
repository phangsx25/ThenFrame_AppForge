# Sprint 3 — User Story Details

AI FAQ Assistant, Customer Reviews and Most Loved

- Planned dates: 10–23 December 2026.
- Total: 13 points.
- Status: all four stories built and live on `main`. Every acceptance criterion passed manual tests on 21 December 2026 ([test report](sprint3-test-report.md)). Product Owner sign-off at the Sprint 3 review is pending.
- Changes made while building are listed under each story and in the [refinement record](sprint3-refinement.md).
- Basis: the team's Sprint 3 plan, refined on 21 December 2026; [story mapping](../PRODUCT_BACKLOG.md#backlog-refinement-and-story-mapping).
- Numbering: on 10 December 2026 the team re-planned Sprint 3. US09 is the AI FAQ assistant, US10 customer reviews (moved from Sprint 4), US11 the admin side of reviews and save counts (21 December, replacing admin collection stats) and US12 the Most Loved section. The AI enquiry message story was dropped. Issues on GitHub keep their numbers.

| US | Story | User | Priority | Points |
| --- | --- | --- | --- | --- |
| US09 | AI FAQ assistant | Wedding couple | Could | 5 |
| US10 | Customer reviews (wedding couple chooses whether to show) | Wedding couple | Could | 3 |
| US11 | Admin feedback link, review hiding and save counts | Studio staff | Could | 2 |
| US12 | "Most Loved" section | Wedding couple | Could | 3 |
| Task | Custom domain / DNS | — | — | — |

## US09 — AI FAQ assistant

**User story:** As a wedding couple, I want to ask an AI assistant common questions about packages and the studio, so that I get quick answers anytime without waiting for a reply.

**Priority:** Could · **Estimate:** 5 points · **User:** Wedding couple · **Evidence:** ASM01

### Scope

- **In scope:** the floating chat button opens the ThenFrame Assistant (it replaces "coming soon"). It answers questions about packages, prices, services, add-ons, booking steps and studio details, using only the studio's FAQ and the package data on the site. It replies in English or Malay. When it can't answer, it offers a WhatsApp button.
- **Out of scope:** taking bookings or payments in the chat, checking date availability, remembering chats between visits.
- **Data rules:** it does not ask for or store names, phone numbers or emails. The Gemini API key stays in a Supabase Edge Function, never in the website code.

### Dependencies and risks

- Needs the studio's FAQ list (Naqyuddin to ask the studio) and the package data from US05.
- The AI could give wrong answers. To reduce this, it answers only from the FAQ, says when it's not sure, and never makes up prices.
- The Gemini free tier has limits. The site and the WhatsApp button must still work without the AI.

**As built (21 December 2026):** Gemini 3.1 Flash-Lite answers first, with Gemini 3.6 Flash as a backup when it is busy. Greetings and thanks get an instant reply without the AI. The chat has an "About this assistant & terms of use" note. The assistant never writes the studio's number; it shows the WhatsApp button instead. Limits: 15 questions per visit and 300 answers a day across the site.

### Acceptance criteria

1. On any public page, the wedding couple can open the ThenFrame Assistant from the floating chat button, on phone and desktop.
2. When the wedding couple asks about packages, prices, services or studio details, the assistant answers from the studio's FAQ and package information, in English or Malay to match the question.
3. If the question is outside the FAQ or the assistant is not sure, it says so and shows a "Chat with the studio on WhatsApp" button. It never invents a price or date.
4. The assistant does not ask for the wedding couple's name, phone number or email.
5. If the assistant is unavailable, the wedding couple sees a clear message and the WhatsApp button, and the rest of the site still works.
6. If the wedding couple sends too many messages, they see a message to continue on WhatsApp.

### Tasks

| Task | Evidence |
| --- | --- |
| Collect the studio's FAQ and get the answers approved | FAQ list confirmed by the studio |
| Build the Gemini Edge Function, grounded on the FAQ and packages | Working function; API key not in Git |
| Build the chat window (replace "coming soon") | [Chat window screenshot](evidence/us09-chat-window.png) |
| Add the message limit, the WhatsApp fallback and AI usage logging | Limit and failure checks |
| Test answers, out-of-scope questions, failures and privacy | [Test report](sprint3-test-report.md#us09--ai-faq-assistant); [English](evidence/us09-answer-english.png) and [Malay](evidence/us09-answer-malay.png) answers |

## US10 — Customer reviews (customer chooses whether to show)

**User story:** As a wedding couple, I want to submit a rating and review after our photo session and choose whether it is shown on the website, so that I can share my experience and help future wedding couples decide.

**Priority:** Could · **Estimate:** 3 points · **User:** Wedding couple · **Evidence:** ASM01 · Moved from Sprint 4 on 10 Dec; mechanism changed on 21 Dec

### Scope

- **In scope:** a review form with no account needed (display name, a 1–5 star rating, a comment, and a "Show my review on the website" checkbox). Public reviews appear straight away in a reviews section.
- **Out of scope:** admin approval before showing, AI filtering, wedding couple accounts, replying to reviews.
- **Data rules:** no phone numbers or emails are shown. Wedding couples can add reviews and read public reviews only.

### Dependencies and risks

- The wedding couple reaches the form through the feedback link from US11.
- Spam or rude reviews appear immediately. To reduce this, submissions are rate-limited, comments have a length limit, and the staff member can hide a review (US11).

**As built (21 December 2026):** the feedback link is personal to one booking, works once and expires after 30 days. Reviews can only be submitted through a valid link. Until real reviews exist, the home page shows three example reviews marked "Example", which the staff member can hide. The home page shows the newest reviews with a "View all reviews" link. The average rating and review count were removed at the Product Owner's request (AC07 updated).

### Acceptance criteria

1. The wedding couple can submit a review with a display name, a rating from 1 to 5 stars and a comment (up to 500 characters), without an account.
2. The form has a "Show my review on the website" checkbox, unticked by default.
3. If the box is ticked, the review appears in the public reviews section straight away.
4. If the box is not ticked, the review is sent to the studio but is not shown on the website.
5. After submitting, the wedding couple sees a thank-you message.
6. A missing rating, an empty comment or an over-long comment shows a clear error and nothing is saved.
7. The public reviews section shows public reviews newest first.

### Tasks

| Task | Evidence |
| --- | --- |
| Create the reviews table and row-level security rules | Migration; access checks |
| Build the review form, checkbox and validation | [Rating error](evidence/us10-error-rating.png), [name error](evidence/us10-error-name.png), [thank-you page](evidence/us10-thank-you-public.png) |
| Show public reviews | Public page screenshot |
| Test submission, public and private choice, and errors | [Test report](sprint3-test-report.md#us10--customer-reviews-customer-chooses-whether-to-show); [private review thank-you page](evidence/us10-thank-you-private.png) |

## US11 — Admin feedback link, review hiding and save counts

**User story:** As a ThenFrame studio staff member, I want to send wedding couples the feedback link, hide inappropriate reviews and see how many people saved each collection, so that I can collect genuine reviews, keep the website professional and know which styles are popular.

**Priority:** Could · **Estimate:** 2 points · **User:** Studio staff · **Evidence:** INT01 (the studio uses WhatsApp)

### Scope

- **In scope:** a "Send feedback link" button and a copy-link button on bookings, a staff member list of all reviews with Hide and Unhide, and a save count next to each collection in the admin collection list.
- **Out of scope:** automatic sending, email, deleting reviews, a full statistics page.

### Dependencies and risks

- Depends on US06 (bookings and the wedding couple's phone number), US10 (reviews) and US12 (save counts).
- The test WhatsApp number must be changed to the studio's real number before launch. *(Done: the studio number was restored on 21 December 2026.)*

**As built (21 December 2026):** the feedback buttons appear only on **Completed** bookings, and the database enforces this. Each booking shows the link status (sent and expiry date, expired, or reviewed). The admin reviews list shows the booking reference (TF-…) and also lists the example reviews.

### Acceptance criteria

1. On a booking, the staff member can press "Send feedback link", which opens WhatsApp to the wedding couple's number with a ready-made message containing the review form link.
2. The staff member can also copy the feedback link to share it another way.
3. In the admin dashboard, the staff member sees all reviews, both public and private, newest first, with the name, rating, comment, date and whether it is public.
4. The staff member can hide a public review so it disappears from the website straight away, and can unhide it.
5. The admin collection list shows the number of saves for each collection.
6. Only the logged-in staff member can see the reviews list, hide or unhide reviews, and see the save counts.

### Tasks

| Task | Evidence |
| --- | --- |
| Add the "Send feedback link" and copy-link buttons on bookings | UI screenshots; test WhatsApp message |
| Build the admin reviews list with Hide and Unhide | UI screenshots |
| Show the save count in the admin collection list | UI screenshot |
| Add security rules so only the staff member can hide reviews and read private reviews | Access checks |
| Test sending the link, hiding, unhiding, save counts and access | Test report results |

## US12 — "Most Loved" section

**User story:** As a wedding couple, I want to see the studio's most loved collections, so that I can quickly find the styles other wedding couples liked.

**Priority:** Could · **Estimate:** 3 points · **User:** Wedding couple · **Evidence:** ASM01

### Scope

- **In scope:** recording each save and unsave in the database (anonymous count only), plus Latest / Most Loved tabs on the home page showing up to 6 collections each.
- **Out of scope:** recording views, a statistics page, personalised recommendations.
- **Data rules:** only the collection and its count are stored, with no wedding couple details.

### Dependencies and risks

- Depends on US04 (collections) and US05 (saving albums). Saves are currently kept only in the wedding couple's browser, so a count in the database is needed.
- Counts start from release day, so Most Loved stays hidden until there's enough data.

**As built (21 December 2026):** the Latest / Most Loved tabs are also on the Portfolio page, above the event type filter. The Portfolio search box was removed. Save counts use the site's heart icon in ThenFrame wine.

### Acceptance criteria

1. When a wedding couple saves an album, its save count goes up by 1. When they unsave it, the count goes down by 1, never below 0.
2. The home page has Latest and Most Loved tabs.
3. The Most Loved tab shows up to 6 published collections with the most saves, highest first, each with its ❤️ count.
4. Clicking a collection opens it, the same as in the portfolio.
5. When fewer than 3 collections have saves, only the Latest tab is shown.
6. The section works on phone and desktop.

### Tasks

| Task | Evidence |
| --- | --- |
| Create the save-count table, security rules and the "top saved" query | Migration; access checks |
| Update the count when an album is saved or unsaved | Count visible in Supabase |
| Build the Latest / Most Loved tabs on the home page | Phone and desktop screenshots |
| Test counting, ordering, the hidden state and layouts | Test report results |

## Refinement and completion

Apply the [Definition of Done](../PRODUCT_BACKLOG.md#definition-of-done), using Vitest and appropriate actual integration/manual checks. Record decisions without treating proposals as acceptance.
