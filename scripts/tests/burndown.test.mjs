import { test } from 'node:test';
import assert from 'node:assert/strict';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve, join, dirname, basename } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'thenframe-sync-test-'));
  t.after(() => {
    assert.equal(dirname(root), resolve(tmpdir()));
    assert.ok(basename(root).startsWith('thenframe-sync-test-'));
    rmSync(root, { recursive: true, force: true });
  });
  mkdirSync(join(root, 'scripts'));
  mkdirSync(join(root, 'docs/sprint-1'), { recursive: true });
  for (const name of ['update-burndown.mjs', 'read-project.mjs', 'read-subtasks.mjs', 'sprints.mjs']) {
    copyFileSync(join(repo, 'scripts', name), join(root, 'scripts', name));
  }
  const sprint1Ids = ['PVTI_lAHOC4Vg684BqIppzhJFVVM', 'PVTI_lAHOC4Vg684BqIppzhJFVnE',
    'PVTI_lAHOC4Vg684BqIppzhJFV4I', 'PVTI_lAHOC4Vg684BqIppzhJFWIY'];
  const board = { totalCount: 12, items: Array.from({ length: 12 }, (_, i) => ({
    id: sprint1Ids[i] || `fixture-item-${i}`,
    title: `US${String(i + 1).padStart(2, '0')} — Story`, status: i < 4 ? 'In review' : 'Backlog',
    content: { url: `https://github.com/phangsx25/AppDev_G03_AppForge_ThenFrame/issues/${i + 1}` },
  })) };
  // Two subtasks per story; none closed unless a test closes one.
  const subtasks = ['US01', 'US01', 'US02', 'US02', 'US03', 'US03', 'US04', 'US04']
    .map((story, i) => ({ story, number: 100 + i, closedAt: null }));
  const run = (date = '2026-11-14T12:00:00Z') => {
    writeFileSync(join(root, 'board.json'), JSON.stringify(board));
    writeFileSync(join(root, 'subtasks.json'), JSON.stringify(subtasks));
    // Freeze the test process and inherited child-process clock.
    const clock = join(root, 'clock.mjs');
    writeFileSync(clock, `const OriginalDate = Date; globalThis.Date = class extends OriginalDate { constructor(...args) { super(...(args.length ? args : [${JSON.stringify(date)}])); } static now() { return new OriginalDate(${JSON.stringify(date)}).getTime(); } };`);
    return spawnSync(process.execPath, [join(root, 'scripts/update-burndown.mjs'), '--input', join(root, 'board.json'), '--subtasks', join(root, 'subtasks.json')], {
      encoding: 'utf8', env: { ...process.env, NODE_OPTIONS: `--import=${pathToFileURL(clock).href}` },
    });
  };
  const read = name => readFileSync(join(root, 'docs/sprint-1', name), 'utf8');
  return { board, subtasks, run, read };
}

test('same-day unchanged sync is idempotent; Done and reopened cards update remaining points', t => {
  const f = fixture(t);
  let result = f.run();
  assert.equal(result.status, 0, result.stderr);
  const first = f.read('sprint1-burndown.json');
  result = f.run('2026-11-14T13:00:00Z');
  assert.equal(result.status, 0, result.stderr);
  assert.equal(f.read('sprint1-burndown.json'), first);
  f.board.items[0].status = 'Done';
  result = f.run('2026-11-14T14:00:00Z');
  assert.equal(result.status, 0, result.stderr);
  let history = JSON.parse(f.read('sprint1-burndown.json'));
  assert.equal(history.snapshots.at(-1).remainingPoints, 13);
  assert.equal(history.snapshots.length, 2);
  f.board.items[0].status = 'In review';
  result = f.run('2026-11-15T14:00:00Z');
  assert.equal(result.status, 0, result.stderr);
  history = JSON.parse(f.read('sprint1-burndown.json'));
  assert.equal(history.snapshots.at(-1).remainingPoints, 16);
  assert.equal(history.snapshots[0].date, '2026-11-14');
  assert.ok(!history.snapshots.some(s => s.date < '2026-11-14'));
});

test('incomplete input fails without publishing a partial snapshot', t => {
  const f = fixture(t);
  assert.equal(f.run().status, 0);
  const history = f.read('sprint1-burndown.json');
  f.board.items.pop();
  assert.notEqual(f.run().status, 0);
  assert.equal(f.read('sprint1-burndown.json'), history);
});

test('after Sprint 1 ends burndown history is frozen', t => {
  const f = fixture(t);
  assert.equal(f.run().status, 0);
  const history = f.read('sprint1-burndown.json');
  f.board.items[0].status = 'Done';
  const result = f.run('2026-11-19T12:00:00Z');
  assert.equal(result.status, 0, result.stderr);
  assert.equal(f.read('sprint1-burndown.json'), history);
});

test('closed subtasks burn their share of story points on their close date', t => {
  const f = fixture(t);
  f.subtasks[4].closedAt = '2026-11-15T02:00:00Z'; // US03 half: 2.5 points
  f.subtasks[0].closedAt = '2026-11-15T17:30:00Z'; // US01 half, 16 Nov in Kuala Lumpur: 1.5 points
  const result = f.run('2026-11-16T12:00:00Z');
  assert.equal(result.status, 0, result.stderr);
  const history = JSON.parse(f.read('sprint1-burndown.json'));
  assert.deepEqual(history.subtaskBurndown.map(p => [p.date, p.remainingPoints]),
    [['2026-11-16', 12]]);
  assert.equal(history.subtaskBurndown.at(-1).closedSubtasks, 2);
  assert.match(f.read('sprint1-burndown.svg'), /12 remaining/);
});

test('a story without subtasks fails without saving', t => {
  const f = fixture(t);
  assert.equal(f.run().status, 0);
  const history = f.read('sprint1-burndown.json');
  f.subtasks.splice(6, 2);
  assert.notEqual(f.run('2026-11-14T15:00:00Z').status, 0);
  assert.equal(f.read('sprint1-burndown.json'), history);
});

test('the sprint running today is charted from its start date in its own folder', t => {
  const f = fixture(t);
  const ids = ['PVTI_lAHOC4Vg684BqIppzhQLZlY', 'PVTI_lAHOC4Vg684BqIppzhJFYD0',
    'PVTI_lAHOC4Vg684BqIppzhQLJs8', 'PVTI_lAHOC4Vg684BqIppzhQLNws'];
  f.board.items.push(...ids.map(id => ({ id, status: 'In Progress' })));
  f.board.totalCount = f.board.items.length;
  f.subtasks.splice(0, f.subtasks.length, ...['US09', 'US09', 'US10', 'US11', 'US12']
    .map((story, i) => ({ story, number: 200 + i, closedAt: null })));
  f.subtasks[0].closedAt = '2026-12-11T03:00:00Z'; // US09 half: 2.5 points
  const result = f.run('2026-12-12T04:00:00Z');
  assert.equal(result.status, 0, result.stderr);
  const history = JSON.parse(f.read('../sprint-3/sprint3-burndown.json'));
  assert.deepEqual(history.subtaskBurndown.map(p => [p.date, p.remainingPoints]),
    [['2026-12-10', 13], ['2026-12-11', 10.5], ['2026-12-12', 10.5]]);
  assert.match(f.read('../sprint-3/sprint3-burndown.svg'), /10.5 remaining/);
  assert.match(f.read('../sprint-3/sprint3-burndown.md'), /Sprint 3 — Burndown Chart/);
});

test('a hidden story card takes its status from its subtasks', t => {
  const f = fixture(t);
  f.subtasks.splice(0, f.subtasks.length, ...['US09', 'US10', 'US11', 'US12']
    .map((story, i) => ({ story, number: 300 + i, closedAt: i === 0 ? '2026-12-11T03:00:00Z' : null })));
  const result = f.run('2026-12-12T04:00:00Z');
  assert.equal(result.status, 0, result.stderr);
  const history = JSON.parse(f.read('../sprint-3/sprint3-burndown.json'));
  assert.deepEqual(history.snapshots.at(-1).stories.map(s => s.status),
    ['Done (all subtasks closed)', 'Open (subtasks remaining)', 'Open (subtasks remaining)', 'Open (subtasks remaining)']);
});

test('between sprints nothing is written', t => {
  const f = fixture(t);
  const result = f.run('2026-12-28T04:00:00Z');
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /No configured sprint/);
});
