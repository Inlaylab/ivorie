export const builds = [
  { build: 4821, commit: 'Cache usage totals per key', author: 'Ana Ruiz' },
  { build: 4820, commit: 'Ask before a rollback', author: 'Ben Okafor' },
  { build: 4819, commit: 'Show spend on the usage page', author: 'Mei Lin' },
]

export const usage = {
  '7d': { label: '7 days', points: [168400, 181200, 192600, 188300, 201500, 124800, 117200] },
  // The 24 hours are Friday from the week above, in 3 hour steps.
  '24h': { label: '24 hours', points: [11200, 9800, 18400, 33100, 38600, 36900, 32300, 21200] },
}

export const agents = [
  { id: 'release', name: 'Release watcher', task: 'Flags a deploy that raises errors', on: true },
  { id: 'cost', name: 'Cost auditor', task: 'Finds keys that spend more than last week', on: true },
  { id: 'docs', name: 'Docs drafter', task: 'Writes release notes from merged changes', on: false },
]

export const spend = { used: 312, limit: 500 }
