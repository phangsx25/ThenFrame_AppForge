# Burndown Automation Guide

**Status:** Active since 15 November 2026. `PROJECTS_READ_TOKEN` is configured and the workflow runs hourly. The steps below are only needed to set it up again (for example, after the token expires).

The interactive [GitHub Projects Kanban](https://github.com/users/phangsx25/projects/1) is the only Kanban. No Markdown board copy is generated.

The updater charts the sprint running today. Sprint dates, stories, points and Project item IDs are listed in `scripts/sprints.mjs`; Sprint 1 and Sprint 3 are configured. **To chart a new sprint (for example Sprint 4), add its entry there.** Sprint 2 was charted by hand and is not regenerated.

## Behavior

`.github/workflows/sync-burndown.yml` reads the Project hourly at minute 17 (UTC). On a day inside a configured sprint (Kuala Lumpur time) it updates that sprint's `docs/sprint-N/sprintN-burndown.json`, `.md` and `.svg`. Between sprints it does nothing and succeeds. GitHub may delay runs. You can also use **Actions → Sync Sprint Burndown → Run workflow**.

Only closed subtasks burn points. Subtasks are the issues in this repository whose titles start with the story number (`US09: …`); issues closed as "not planned" are ignored. A new day or changed story status creates an observation; unchanged same-day runs create no duplicate. After a sprint ends its chart and history stay frozen. The script never changes Project cards or issues.

## Activation

1. The workflow must exist on the default branch (`main`), where it has already been merged. Scheduled workflows do not run from feature branches.
2. Create a dedicated GitHub token with read access to the personal Project. Use a classic PAT with `read:project`. The reader uses verified Project item IDs and statuses without requesting linked issue contents, so private-repository `repo` scope is not needed for this chart. If a story card is deleted and recreated, verify and update its item ID in `scripts/sprints.mjs` rather than guessing its identity. Do not reuse the local CLI credential.
3. Open **ThenFrame_AppForge → Settings → Secrets and variables → Actions → New repository secret**. Add **PROJECTS_READ_TOKEN**, pasting the token only into GitHub Secret, not chat/source. Set an expiry and rotate when needed.
4. The secret reads Projects; the built-in `GITHUB_TOKEN` with `contents: write` commits only the three generated files. Branch rules must permit publishing these commits. If they require PRs, use a PR-based publishing design instead of disabling rules.
5. Run manually once and inspect the successful Actions run and output. The workflow checks token authentication and access to Project 1 without printing the token. The reader uses a direct, paginated personal-Project API query to avoid the GitHub CLI owner-discovery failure. A non-empty Secret alone does not prove valid access.

## Local update

```powershell
node scripts/update-burndown.mjs
```

Requires Node.js and authenticated GitHub CLI. Set `THENFRAME_GH_PATH` to gh.exe if it is absent from PATH. Use `--input path/to/board.json` with a `gh project item-list` export for offline checks. Generated files must be committed/pushed to publish local updates.

Official references: [Projects automation](https://docs.github.com/en/issues/planning-and-tracking-with-projects/automating-your-project/automating-projects-using-actions), [GitHub CLI Project scopes](https://cli.github.com/manual/gh_project), [scheduled workflows](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows).
