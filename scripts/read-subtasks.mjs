import { execFileSync } from 'node:child_process';

// Subtasks live as issues in this public repository, titled
// "USxx: <story> | <task> (<owner>)". Reading them needs no extra token scope.
// Issues closed as "not planned" do not count.
const repo = 'phangsx25/ThenFrame_AppForge';

export function readSubtasks(storyIds, gh = 'gh', execute = execFileSync) {
  const prefix = new RegExp(`^(${storyIds.join('|')}):`);
  const issues = [];
  for (let page = 1; ; page++) {
    const batch = JSON.parse(execute(gh, ['api', `repos/${repo}/issues?state=all&per_page=100&page=${page}`],
      { encoding: 'utf8' }));
    if (!Array.isArray(batch)) throw new Error('Subtask issue query failed; no snapshot saved');
    issues.push(...batch);
    if (batch.length < 100) break;
  }
  return issues
    .filter(issue => !issue.pull_request && prefix.test(issue.title) && issue.state_reason !== 'not_planned')
    .map(issue => ({
      story: issue.title.match(prefix)[1],
      number: issue.number,
      closedAt: issue.state === 'closed' ? issue.closed_at : null,
    }))
    .sort((a, b) => a.number - b.number);
}
