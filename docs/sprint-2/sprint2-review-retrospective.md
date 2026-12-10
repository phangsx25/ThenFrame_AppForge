# Sprint 2 — Review and Retrospective

**Sprint:** 19 November–9 December 2026 · US05–US07.
**Status:** Pre-filled on 8 December 2026 from the repository and test results; meeting outcomes and decisions to be recorded after the review.

## Sprint Review

| Field | Value |
| --- | --- |
| Actual date / participants | 9 December 2026 [TO CONFIRM]; team (Munif, Ezz, Naqyuddin, Phang, Awwab) and the ThenFrame studio manager [TO CONFIRM] |
| Sprint goal and outcome | Goal: customers send a booking enquiry that reaches the studio on WhatsApp; the admin tracks enquiries, bookings and payments; visitors read a public Malay wedding heritage guide. Outcome: US05 and US06 built and passing automated checks; US07 page built but has no content yet. [TO CONFIRM after manual tests] |
| Demonstrated deployment / commit | `feat/sprint2-booking-enquiries` @ `10da6ec` on a Vercel preview [TO CONFIRM URL, or main after merge] |
| Completed stories and acceptance evidence | US05 and US06: 4 of 5 subtasks each Done; US07: 0 of 5. 8 criteria passed by automated checks (US05 AC1, AC2, AC5; US06 AC3–AC5; US07 AC4, AC6); 15 manual tests pending ([test report](sprint2-test-report.md)). No story formally accepted yet. [TO CONFIRM after the manual tests] |
| Incomplete work and next disposition | US07 content (#93) and accuracy check (#95): finish early in Sprint 3 or carry over [TO CONFIRM]. QA #85, #90 if not run by 9 Dec. Merge to main. |
| Actual user / Product Owner feedback and decision | [TO CONFIRM after meeting]. Decisions to ask for: approve the 29 Nov and 4 Dec refinement proposals; confirm package prices; daily booking capacity; who reviews heritage content. |

Use [test evidence](sprint2-test-report.md), [user feedback](sprint2-user-review.md) and [burndown](sprint2-burndown.md); code completion alone is not acceptance.

## Separate retrospective

| Field | Value |
| --- | --- |
| Actual date / team participants | 9 December 2026 [TO CONFIRM]; Munif, Ezz, Naqyuddin, Phang, Awwab |
| Start | [GUESS] Create subtasks on the Kanban at Sprint Planning and close them the day they finish, so the burndown is real. Open a PR to main early in the sprint. Start the US07 content research at the start of the sprint. |
| Stop | [GUESS] Keeping all sprint code on one long branch until the end. Changing acceptance criteria mid-build without getting PO sign-off. |
| Continue | [GUESS] Writing automated tests with each feature (122 passing). Recording refinement decisions in the repo. Using the studio's real packages and WhatsApp flow. |

| Agreed improvement action | Owner | Target date | How success will be checked |
| --- | --- | --- | --- |
| Create all Sprint 3 subtasks on day 1 and update the board daily [GUESS] | Phang [GUESS] | 10 December 2026 | Sprint 3 burndown shows a step every working day |
| Merge each story to main through its own PR [GUESS] | Story backend owner [GUESS] | Throughout Sprint 3 | No sprint branch more than a few days ahead of main |
| Run QA manual tests during the sprint, not only at the end [GUESS] | Awwab | 17 December 2026 (mid Sprint 3) [GUESS] | Test report has dated results before review day |
| Get PO decisions within 2 days of each refinement [GUESS] | Naqyuddin (studio contact) [GUESS] | Throughout Sprint 3 | No "Pending" decisions at sprint review |

Keep the retrospective separate from the user-facing review. Record decisions after they occur; link resulting tasks in the shared Kanban and ongoing activity in [daily log](../daily-log.md).
