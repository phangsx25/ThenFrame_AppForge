# Sprint 4 — Burndown Chart

![Sprint 4 burndown](sprint4-burndown.svg)

Sprint: **24 December–6 January 2027**. Baseline: **16 story points** from US13 Booking confirmation and reminders on WhatsApp (2), US14 English / BM language toggle (5), US15 Smoother enquiry (2), US16 Share albums with family (2), US17 Monthly studio report (5) in [PRODUCT_BACKLOG.md](../PRODUCT_BACKLOG.md). Sources: subtask close dates from this repository's issues (subtasks are the cards on the [GitHub Kanban](https://github.com/users/phangsx25/projects/1)).

The baseline is 16 points (US13 2, US14 5, US15 2, US16 2, US17 5). On 31 December the admin-page translation was taken out of US14; the studio admin stays in English. The work is on the sprint-4 branch until the team merges it.

## How points burn

Each story's points are split evenly across its subtasks. When a subtask issue is closed, its share is burned on that day (Kuala Lumpur time).

| Story | Points | Subtasks | Points per subtask |
| --- | --- | --- | --- |
| US13 | 2 | #129, #130, #131, #132 (4) | 0.5 |
| US14 | 5 | #134, #135, #136, #137 (4) | 1.25 |
| US15 | 2 | #148, #149, #150 (3) | 0.67 |
| US16 | 2 | #151, #152, #153, #154 (4) | 0.5 |
| US17 | 5 | #155, #156, #157, #158, #159 (5) | 1 |

## Latest status — 2027-01-03

| Story | Points | Status | Subtasks closed | Points burned |
| --- | --- | --- | --- | --- |
| [US13](https://github.com/phangsx25/AppDev_G03_AppForge_ThenFrame/issues/42) | 2 | Open (subtasks remaining) | 3/4 | 1.5 |
| [US14](https://github.com/phangsx25/AppDev_G03_AppForge_ThenFrame/issues/43) | 5 | Open (subtasks remaining) | 3/4 | 3.75 |
| [US15](https://github.com/phangsx25/AppDev_G03_AppForge_ThenFrame/issues/49) | 2 | Open (subtasks remaining) | 2/3 | 1.33 |
| [US16](https://github.com/phangsx25/AppDev_G03_AppForge_ThenFrame/issues/50) | 2 | Open (subtasks remaining) | 3/4 | 1.5 |
| [US17](https://github.com/phangsx25/AppDev_G03_AppForge_ThenFrame/issues/51) | 5 | Open (subtasks remaining) | 4/5 | 4 |
| **Total** | **16** | | **15/20** | **12.08** |

**Remaining: 3.92 points.**

## Daily values

| Date (Kuala Lumpur) | Subtasks closed | Completed | Remaining |
| --- | --- | --- | --- |
| 2026-12-24 | 0/20 | 0 | 16 |
| 2026-12-25 | 0/20 | 0 | 16 |
| 2026-12-26 | 0/20 | 0 | 16 |
| 2026-12-27 | 0/20 | 0 | 16 |
| 2026-12-28 | 0/20 | 0 | 16 |
| 2026-12-29 | 0/20 | 0 | 16 |
| 2026-12-30 | 5/20 | 2.83 | 13.17 |
| 2026-12-31 | 15/20 | 12.08 | 3.92 |
| 2027-01-01 | 15/20 | 12.08 | 3.92 |
| 2027-01-02 | 15/20 | 12.08 | 3.92 |
| 2027-01-03 | 15/20 | 12.08 | 3.92 |

Values come from the dates subtasks were closed on GitHub, so they show when the board was updated, which can be later than when the work was done. The dashed ideal line declines linearly from 16 to 0 over calendar days, including weekends and holidays; it is a reference, not reported work.

## Update

This file is updated automatically every hour during the sprint by the [burndown workflow](../BURNDOWN_SYNC.md). To update it by hand, run from the repository root:

```powershell
node scripts/update-burndown.mjs
```

Requires Node.js and GitHub CLI signed in with project read access. Story statuses and subtask close dates are saved in [sprint4-burndown.json](sprint4-burndown.json). The script does not modify GitHub cards or issues.
