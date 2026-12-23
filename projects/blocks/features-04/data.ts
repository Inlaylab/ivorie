import type { IvSpan } from '@inlaylab/ivorie/trace-waterfall'

export const previews = [
  { pr: 212, title: 'New rate limiter', url: 'https://pr-212.acme.dev' },
  { pr: 214, title: 'Usage export to your bucket', url: 'https://pr-214.acme.dev' },
  { pr: 217, title: 'Agent approval emails', url: 'https://pr-217.acme.dev' },
]

export const builds = [
  { build: 4821, commit: 'Cache usage totals per key', when: 'Today 14:02', author: 'Ana Ruiz' },
  { build: 4820, commit: 'Ask before a rollback', when: 'Today 09:41', author: 'Ben Okafor' },
  { build: 4819, commit: 'Show spend on the usage page', when: 'Yesterday 16:20', author: 'Mei Lin' },
]

export const spans: IvSpan[] = [
  { id: 'run', name: 'release-watcher', kind: 'agent', start: 0, duration: 4200 },
  { id: 'logs', parentId: 'run', name: 'read_logs', kind: 'tool', start: 120, duration: 900 },
  { id: 'think', parentId: 'run', name: 'compare error rates', kind: 'llm', start: 1100, duration: 1800, tokens: 3140, cost: 0.0121 },
  { id: 'ask', parentId: 'run', name: 'write approval request', kind: 'llm', start: 3000, duration: 1200, tokens: 860, cost: 0.0034 },
]
