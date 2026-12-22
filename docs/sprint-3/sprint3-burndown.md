# Sprint 3 — Burndown Chart

![Sprint 3 burndown](sprint3-burndown.svg)

Sprint: **10 December–23 December 2026**. Baseline: **13 story points** from US09 AI FAQ assistant (5), US10 Customer reviews (3), US11 Admin feedback link, review hiding and save counts (2), US12 Most Loved section (3) in [PRODUCT_BACKLOG.md](../PRODUCT_BACKLOG.md). Sources: subtask close dates from this repository's issues (subtasks are the cards on the [GitHub Kanban](https://github.com/users/phangsx25/projects/1)).

The baseline was 8 points (US09 and US10) when the chart started on 10 December. On 21 December the team estimated US11 (2, replacing admin collection stats) and US12 (3), so the baseline became 13 from the start of the sprint. The custom domain / DNS task has no points.

## How points burn

Each story's points are split evenly across its subtasks. When a subtask issue is closed, its share is burned on that day (Kuala Lumpur time).

| Story | Points | Subtasks | Points per subtask |
| --- | --- | --- | --- |
| US09 | 5 | #107, #108, #109, #110, #111 (5) | 1 |
| US10 | 3 | #118, #121, #122, #142 (4) | 0.75 |
| US11 | 2 | #119, #120, #141, #143, #144 (5) | 0.4 |
| US12 | 3 | #126, #140, #145, #146 (4) | 0.75 |

## Latest status — 2026-12-23

| Story | Points | Status | Subtasks closed | Points burned |
| --- | --- | --- | --- | --- |
| [US09](https://github.com/phangsx25/AppDev_G03_AppForge_ThenFrame/issues/47) | 5 | Done (all subtasks closed) | 5/5 | 5 |
| [US10](https://github.com/phangsx25/AppDev_G03_AppForge_ThenFrame/issues/12) | 3 | Done (all subtasks closed) | 4/4 | 3 |
| [US11](https://github.com/phangsx25/AppDev_G03_AppForge_ThenFrame/issues/41) | 2 | Done (all subtasks closed) | 5/5 | 2 |
| [US12](https://github.com/phangsx25/AppDev_G03_AppForge_ThenFrame/issues/46) | 3 | Done (all subtasks closed) | 4/4 | 3 |
| **Total** | **13** | | **18/18** | **13** |

**Remaining: 0 points.**

## Daily values

| Date (Kuala Lumpur) | Subtasks closed | Completed | Remaining |
| --- | --- | --- | --- |
| 2026-12-10 | 0/18 | 0 | 13 |
| 2026-12-11 | 0/18 | 0 | 13 |
| 2026-12-12 | 0/18 | 0 | 13 |
| 2026-12-13 | 0/18 | 0 | 13 |
| 2026-12-14 | 0/18 | 0 | 13 |
| 2026-12-15 | 0/18 | 0 | 13 |
| 2026-12-16 | 0/18 | 0 | 13 |
| 2026-12-17 | 0/18 | 0 | 13 |
| 2026-12-18 | 0/18 | 0 | 13 |
| 2026-12-19 | 0/18 | 0 | 13 |
| 2026-12-20 | 0/18 | 0 | 13 |
| 2026-12-21 | 18/18 | 13 | 0 |
| 2026-12-22 | 18/18 | 13 | 0 |
| 2026-12-23 | 18/18 | 13 | 0 |

Values come from the dates subtasks were closed on GitHub, so they show when the board was updated, which can be later than when the work was done. The dashed ideal line declines linearly from 13 to 0 over calendar days, including weekends and holidays; it is a reference, not reported work.

## Update

This file is updated automatically every hour during the sprint by the [burndown workflow](../BURNDOWN_SYNC.md). To update it by hand, run from the repository root:

```powershell
node scripts/update-burndown.mjs
```

Requires Node.js and GitHub CLI signed in with project read access. Story statuses and subtask close dates are saved in [sprint3-burndown.json](sprint3-burndown.json). The script does not modify GitHub cards or issues.
