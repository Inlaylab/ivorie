export type ChangeType = 'Added' | 'Changed' | 'Fixed'

export interface Release {
  version: string
  title: string
  date: string
  dateLabel: string
  changes: { type: ChangeType; text: string }[]
}

/** Releases shown before "Show older releases". */
export const PAGE = 3

/** Newest first. */
export const releases: Release[] = [
  {
    version: '4.8.0', title: 'Agents roll back deploys', date: '2026-12-08', dateLabel: 'December 8, 2026',
    changes: [
      { type: 'Added', text: 'Agents can roll back a deploy when the error rate passes your limit.' },
      { type: 'Added', text: 'Approve or reject an agent action from the deploy page.' },
      { type: 'Changed', text: 'Builds start in 9 seconds on the median, down from 40.' },
    ],
  },
  {
    version: '4.7.0', title: 'Spend limits for API usage', date: '2026-11-24', dateLabel: 'November 24, 2026',
    changes: [
      { type: 'Added', text: 'Set a monthly spend cap per project, with an alert at 80 percent.' },
      { type: 'Fixed', text: 'Usage totals no longer count retried requests twice.' },
    ],
  },
  {
    version: '4.6.1', title: 'Runner image rollback', date: '2026-11-12', dateLabel: 'November 12, 2026',
    changes: [{ type: 'Fixed', text: 'New builds failed to start after a bad runner image.' }],
  },
  {
    version: '4.6.0', title: 'Usage reports by key', date: '2026-11-03', dateLabel: 'November 3, 2026',
    changes: [
      { type: 'Added', text: 'See calls, tokens and cost for each API key, and export a month as CSV.' },
      { type: 'Changed', text: 'The usage page loads 90 days instead of 30.' },
    ],
  },
  {
    version: '4.5.0', title: 'Preview deploys', date: '2026-10-20', dateLabel: 'October 20, 2026',
    changes: [
      { type: 'Added', text: 'Every pull request gets its own preview address.' },
      { type: 'Fixed', text: 'Environment variables with line breaks now reach the build unchanged.' },
    ],
  },
]
