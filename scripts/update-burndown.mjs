import { readProject } from './read-project.mjs';
import { readSubtasks } from './read-subtasks.mjs';
import { klDate, sprintOn, sprints, sprintStories } from './sprints.mjs';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// Read-only GitHub access. No project fields or issue statuses are modified.
// Updates the burndown of the sprint running today (Kuala Lumpur time), or the
// sprint given with --sprint N. Outside that sprint's dates nothing changes.
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const argValue = flag => {
  const index = process.argv.indexOf(flag);
  if (index === -1) return undefined;
  if (!process.argv[index + 1]) throw new Error(`${flag} requires a value`);
  return process.argv[index + 1];
};
const readJson = path => JSON.parse(readFileSync(path, 'utf8').replace(/^﻿/, ''));
const now = new Date();
const localDate = klDate(now);
const chosen = argValue('--sprint');
const sprint = chosen ? sprints.find(s => String(s.number) === chosen) : sprintOn(localDate);
if (!sprint) {
  console.log(chosen ? `Sprint ${chosen} is not configured in scripts/sprints.mjs.`
    : `No configured sprint on ${localDate}: burndown history preserved; no observation added.`);
  process.exit(chosen ? 1 : 0);
}
const { number: n, start, end } = sprint;
if (localDate < start || localDate > end) {
  console.log(`Outside Sprint ${n}: historical burndown preserved; no observation added.`);
  process.exit(0);
}

const gh = process.env.THENFRAME_GH_PATH || 'gh';
const boardFile = argValue('--input');
const subtaskFile = argValue('--subtasks');
const board = boardFile ? readJson(boardFile) : readProject(gh);
if (!Array.isArray(board.items) || board.items.length < board.totalCount) {
  throw new Error('Incomplete project response; no snapshot saved');
}
const points = Object.fromEntries(sprint.stories.map(story => [story.id, story.points]));
const subtasks = subtaskFile ? readJson(subtaskFile) : readSubtasks(Object.keys(points), gh);
// Sprint 1 cards were readable with the workflow token; later story cards are
// in a private repository, so their status comes from their subtasks.
const fromSubtasks = id => (subtasks.filter(task => task.story === id).every(task => task.closedAt)
  ? 'Done (all subtasks closed)' : 'Open (subtasks remaining)');
// Use the subtasks for every later sprint so local and scheduled runs agree.
const stories = n === 1 ? sprintStories(sprint, board) : sprintStories(sprint, { items: [] }, fromSubtasks);
const subtaskCount = Object.fromEntries(Object.keys(points)
  .map(id => [id, subtasks.filter(task => task.story === id).length]));
for (const [id, count] of Object.entries(subtaskCount)) {
  if (!count) throw new Error(`No subtasks found for ${id}; no snapshot saved`);
}

const docDir = resolve(root, `docs/sprint-${n}`);
const base = `sprint${n}-burndown`;
const dataPath = resolve(docDir, `${base}.json`);
const total = Object.values(points).reduce((sum, p) => sum + p, 0);
const done = stories.filter(story => story.status === 'Done').reduce((sum, story) => sum + story.points, 0);
const history = existsSync(dataPath)
  ? JSON.parse(readFileSync(dataPath, 'utf8'))
  : { sprint: n, start, end, timezone: 'Asia/Kuala_Lumpur', totalPoints: total,
    estimateSource: `../PRODUCT_BACKLOG.md: ${sprint.stories.map(s => `${s.id}=${s.points}`).join(', ')}`, snapshots: [] };
if (history.start !== start || history.end !== end || history.totalPoints !== total) {
  throw new Error('Sprint baseline changed; reconcile history before saving');
}
// Record story statuses daily and on change, without hourly duplicate commits.
const previous = history.snapshots.at(-1);
if (!previous || previous.date !== localDate || JSON.stringify(previous.stories) !== JSON.stringify(stories)) {
  history.snapshots.push({ date: localDate, recordedAt: now.toISOString(),
    completedPoints: done, remainingPoints: total - done, stories });
}

// Burn each story's points evenly across its subtasks, on the day (Kuala Lumpur
// time) each subtask was closed on GitHub.
const dayMs = 86400000;
const dateMs = value => Date.parse(`${value}T00:00:00Z`);
const nextDate = value => new Date(dateMs(value) + dayMs).toISOString().slice(0, 10);
const round = value => Math.round(value * 100) / 100;
const closedBy = date => subtasks.filter(task => task.closedAt && klDate(task.closedAt) <= date);
const plotFrom = sprint.plotFrom === 'start' ? start : history.snapshots[0].date;
const series = [];
for (let date = plotFrom; date <= localDate; date = nextDate(date)) {
  const closed = closedBy(date);
  const burned = closed.reduce((sum, task) => sum + points[task.story] / subtaskCount[task.story], 0);
  series.push({ date, closedSubtasks: closed.length, completedPoints: round(burned),
    remainingPoints: round(total - burned) });
}
history.method = "Story points split evenly across each story's subtasks; a subtask burns its share on the day it is closed (Kuala Lumpur time).";
history.subtasks = subtasks;
history.subtaskBurndown = series;
mkdirSync(docDir, { recursive: true });
writeFileSync(dataPath, `${JSON.stringify(history, null, 2)}\n`);

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const short = date => `${Number(date.slice(8))} ${months[Number(date.slice(5, 7)) - 1]}`;
const period = `${short(start)}–${short(end)} ${end.slice(0, 4)}`;
const longMonths = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September',
  'October', 'November', 'December'];
const long = date => `${Number(date.slice(8))} ${longMonths[Number(date.slice(5, 7)) - 1]}`;
const longPeriod = `${long(start)}–${long(end)} ${end.slice(0, 4)}`;
const ids = sprint.stories.map(s => s.id);
const storyRange = `${ids[0]} to ${ids.at(-1)}`;

const days = (dateMs(end) - dateMs(start)) / dayMs;
const x = date => 85 + ((dateMs(date) - dateMs(start)) / dayMs / days) * 840;
const y = value => 370 - (value / total) * 260;
const escape = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;',
})[char]);
const parts = [
  '<svg xmlns="http://www.w3.org/2000/svg" width="1020" height="510" viewBox="0 0 1020 510" role="img" aria-labelledby="title desc">',
  `<title id="title">ThenFrame Sprint ${n} Burndown</title>`,
  `<desc id="desc">${total} story points across ${storyRange}, burned as subtasks close. Dashed ideal line is a calendar-day reference.</desc>`,
  '<rect width="1020" height="510" rx="16" fill="#fffaf8"/>',
  '<g font-family="Arial, sans-serif" fill="#35262c">',
  `<text x="45" y="42" font-size="25" font-weight="bold">ThenFrame / Sprint ${n} Burndown</text>`,
  `<text x="45" y="68" font-size="14">${period} · ${total} points · ${subtasks.length} subtasks · Kuala Lumpur time</text>`,
];
for (let p = 0; p <= total; p += 4) {
  parts.push(`<line x1="85" y1="${y(p)}" x2="925" y2="${y(p)}" stroke="#e7dddf"/>`,
    `<text x="69" y="${y(p) + 5}" font-size="13" text-anchor="end">${p}</text>`);
}
for (let d = 0; d <= days; d++) {
  const date = new Date(dateMs(start) + d * dayMs).toISOString().slice(0, 10);
  parts.push(`<text x="${x(date)}" y="396" font-size="12" text-anchor="middle">${short(date)}</text>`);
}
parts.push('<text x="22" y="258" font-size="13" transform="rotate(-90 22 258)">Remaining story points</text>',
  `<line x1="${x(start)}" y1="${y(total)}" x2="${x(end)}" y2="${y(0)}" stroke="#9a9fa8" stroke-width="2.5" stroke-dasharray="8 6"/>`,
  `<polyline points="${series.map(point => `${x(point.date)},${y(point.remainingPoints)}`).join(' ')}" fill="none" stroke="#852d4d" stroke-width="3"/>`);
for (const point of series) {
  parts.push(`<circle cx="${x(point.date)}" cy="${y(point.remainingPoints)}" r="6" fill="#852d4d"><title>${escape(point.date)}: ${point.remainingPoints} points remaining, ${point.closedSubtasks}/${subtasks.length} subtasks closed</title></circle>`);
}
const current = series.at(-1);
parts.push(`<text x="${Math.min(x(current.date), 880)}" y="${y(current.remainingPoints) - 15}" font-size="14" text-anchor="middle" fill="#852d4d">${current.remainingPoints} remaining</text>`,
  '<line x1="85" y1="432" x2="125" y2="432" stroke="#9a9fa8" stroke-width="2.5" stroke-dasharray="8 6"/>',
  '<text x="135" y="437" font-size="13">Ideal (calendar days; includes weekends/holidays)</text>',
  '<circle cx="525" cy="432" r="5" fill="#852d4d"/>',
  '<text x="540" y="437" font-size="13">Actual (subtask close dates)</text>',
  "<text x=\"85\" y=\"470\" font-size=\"13\">Each story's points are split evenly across its subtasks.</text>",
  `<text x="85" y="490" font-size="12" fill="#756770">Latest observation: ${escape(now.toISOString())} (UTC)</text>`,
  '</g></svg>');
writeFileSync(resolve(docDir, `${base}.svg`), `${parts.join('\n')}\n`);

const perSubtask = sprint.stories.map(story => {
  const numbers = subtasks.filter(task => task.story === story.id).map(task => `#${task.number}`);
  return `| ${story.id} | ${story.points} | ${numbers.join(', ')} (${numbers.length}) | ${round(story.points / numbers.length)} |`;
});
const storyRows = stories.map(story => {
  const closed = closedBy(localDate).filter(task => task.story === story.id).length;
  const burned = round(story.points * closed / subtaskCount[story.id]);
  return `| [${story.id}](${story.url}) | ${story.points} | ${story.status} | ${closed}/${subtaskCount[story.id]} | ${burned} |`;
});
const named = sprint.stories.map(s => (s.name ? `${s.id} ${s.name} (${s.points})` : `${s.id} (${s.points})`));
const summary = `# Sprint ${n} — Burndown Chart

![Sprint ${n} burndown](${base}.svg)

Sprint: **${longPeriod}**. Baseline: **${total} story points** from ${named.join(', ')} in [PRODUCT_BACKLOG.md](../PRODUCT_BACKLOG.md). Sources: ${n === 1 ? 'story status from the [GitHub Kanban](https://github.com/users/phangsx25/projects/1); ' : ''}subtask close dates from this repository's issues (subtasks are the cards on the [GitHub Kanban](https://github.com/users/phangsx25/projects/1)).
${sprint.note ? `\n${sprint.note}\n` : ''}
## How points burn

Each story's points are split evenly across its subtasks. When a subtask issue is closed, its share is burned on that day (Kuala Lumpur time).

| Story | Points | Subtasks | Points per subtask |
| --- | --- | --- | --- |
${perSubtask.join('\n')}

## Latest status — ${localDate}

| Story | Points | Status | Subtasks closed | Points burned |
| --- | --- | --- | --- | --- |
${storyRows.join('\n')}
| **Total** | **${total}** | | **${current.closedSubtasks}/${subtasks.length}** | **${current.completedPoints}** |

**Remaining: ${current.remainingPoints} points.**

## Daily values

| Date (Kuala Lumpur) | Subtasks closed | Completed | Remaining |
| --- | --- | --- | --- |
${series.map(point => `| ${point.date} | ${point.closedSubtasks}/${subtasks.length} | ${point.completedPoints} | ${point.remainingPoints} |`).join('\n')}

Values come from the dates subtasks were closed on GitHub, so they show when the board was updated, which can be later than when the work was done. The dashed ideal line declines linearly from ${total} to 0 over calendar days, including weekends and holidays; it is a reference, not reported work.

## Update

This file is updated automatically every hour during the sprint by the [burndown workflow](../BURNDOWN_SYNC.md). To update it by hand, run from the repository root:

\`\`\`powershell
node scripts/update-burndown.mjs
\`\`\`

Requires Node.js and GitHub CLI signed in with project read access. Story statuses and subtask close dates are saved in [${base}.json](${base}.json). The script does not modify GitHub cards or issues.
`;
writeFileSync(resolve(docDir, `${base}.md`), summary);
console.log(`Sprint ${n}: ${current.closedSubtasks}/${subtasks.length} subtasks closed, ${current.remainingPoints} of ${total} points remaining (${localDate}). Chart: docs/sprint-${n}/${base}.svg`);
