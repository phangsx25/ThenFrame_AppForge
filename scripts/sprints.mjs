// Sprint baselines for the burndown updater. Project item IDs are not
// credentials; each was checked against its story card on the board.
// To chart a new sprint, add an entry with its dates, stories, points and
// Project item IDs. Subtasks are found by their "USxx:" title prefix.
export const sprints = [
  {
    number: 1, start: '2026-11-05', end: '2026-11-18', plotFrom: 'first-observation',
    stories: [
      { id: 'US01', points: 3, item: 'PVTI_lAHOC4Vg684BqIppzhJFVVM', issue: 1 },
      { id: 'US02', points: 3, item: 'PVTI_lAHOC4Vg684BqIppzhJFVnE', issue: 2 },
      { id: 'US03', points: 5, item: 'PVTI_lAHOC4Vg684BqIppzhJFV4I', issue: 3 },
      { id: 'US04', points: 5, item: 'PVTI_lAHOC4Vg684BqIppzhJFWIY', issue: 4 },
    ],
  },
  {
    number: 3, start: '2026-12-10', end: '2026-12-23', plotFrom: 'start',
    note: 'The baseline was 8 points (US09 and US10) when the chart started on 10 December. On 21 December the team estimated US11 (2, replacing admin collection stats) and US12 (3), so the baseline became 13 from the start of the sprint. The custom domain / DNS task has no points.',
    stories: [
      { id: 'US09', name: 'AI FAQ assistant', points: 5, item: 'PVTI_lAHOC4Vg684BqIppzhQLZlY', issue: 47 },
      { id: 'US10', name: 'Customer reviews', points: 3, item: 'PVTI_lAHOC4Vg684BqIppzhJFYD0', issue: 12 },
      { id: 'US11', name: 'Admin feedback link, review hiding and save counts', points: 2, item: 'PVTI_lAHOC4Vg684BqIppzhQLJs8', issue: 41 },
      { id: 'US12', name: 'Most Loved section', points: 3, item: 'PVTI_lAHOC4Vg684BqIppzhQLNws', issue: 46 },
    ],
  },
  {
    number: 4, start: '2026-12-24', end: '2027-01-06', plotFrom: 'start',
    note: 'The baseline is 16 points (US13 2, US14 5, US15 2, US16 2, US17 5). On 31 December the admin-page translation was taken out of US14; the studio admin stays in English. The work is on the sprint-4 branch until the team merges it.',
    stories: [
      { id: 'US13', name: 'Booking confirmation and reminders on WhatsApp', points: 2, item: 'PVTI_lAHOC4Vg684BqIppzhQLJt8', issue: 42 },
      { id: 'US14', name: 'English / BM language toggle', points: 5, item: 'PVTI_lAHOC4Vg684BqIppzhQLJwY', issue: 43 },
      { id: 'US15', name: 'Smoother enquiry', points: 2, item: 'PVTI_lAHOC4Vg684BqIppzhWeObI', issue: 49 },
      { id: 'US16', name: 'Share albums with family', points: 2, item: 'PVTI_lAHOC4Vg684BqIppzhWeOnc', issue: 50 },
      { id: 'US17', name: 'Monthly studio report', points: 5, item: 'PVTI_lAHOC4Vg684BqIppzhWeO08', issue: 51 },
    ],
  },
];

const kualaLumpur = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Kuala_Lumpur', year: 'numeric', month: '2-digit', day: '2-digit',
});
export const klDate = value => kualaLumpur.format(new Date(value));

// The sprint running on a Kuala Lumpur date, or undefined between sprints.
export const sprintOn = date => sprints.find(s => date >= s.start && date <= s.end);

// fallback(id) gives a status from the story's subtasks when the card is not
// visible to the token (story cards live in a private repository).
export function sprintStories(sprint, board, fallback) {
  return sprint.stories.map(story => {
    const matches = board.items.filter(item => item.id === story.item);
    if (fallback && (matches.length === 0 || (matches.length === 1 && !matches[0].status))) {
      return { id: story.id, points: story.points, status: fallback(story.id),
        url: `https://github.com/phangsx25/AppDev_G03_AppForge_ThenFrame/issues/${story.issue}` };
    }
    if (matches.length !== 1 || !matches[0].status)
      throw new Error(`Expected one Project item with status for ${story.id}; check the configured item ID before saving`);
    return {
      id: story.id, points: story.points, status: matches[0].status,
      url: `https://github.com/phangsx25/AppDev_G03_AppForge_ThenFrame/issues/${story.issue}`,
    };
  });
}
