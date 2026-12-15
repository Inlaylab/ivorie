import type { IvKanbanColumn } from '@inlaylab/ivorie/kanban'

export interface Issue {
  id: number
  title: string
  assignee: string
  label: 'Bug' | 'Feature' | 'Chore'
}

export const people = ['Ana Ruiz', 'Ben Okafor', 'Mei Lin', 'Sam Patel']

const issue = (id: number, title: string, assignee: string, label: Issue['label']): Issue => ({ id, title, assignee, label })

export const board: IvKanbanColumn<Issue>[] = [
  {
    id: 'backlog',
    title: 'Backlog',
    items: [
      issue(148, 'Show build cache hit rate per project', 'Mei Lin', 'Feature'),
      issue(151, 'Remove the legacy webhook signer', 'Sam Patel', 'Chore'),
      issue(153, 'Alert when an agent run passes its token budget', 'Ana Ruiz', 'Feature'),
    ],
  },
  {
    id: 'progress',
    title: 'In progress',
    items: [
      issue(139, 'Builds in eu-west wait too long to start', 'Ben Okafor', 'Bug'),
      issue(144, 'Preview deploys for monorepo packages', 'Mei Lin', 'Feature'),
    ],
  },
  { id: 'review', title: 'In review', items: [issue(136, 'Usage export drops the last day', 'Sam Patel', 'Bug')] },
  {
    id: 'done',
    title: 'Done',
    items: [
      issue(131, 'Rotate API keys without downtime', 'Ana Ruiz', 'Feature'),
      issue(133, 'Move runners to Node 24', 'Ben Okafor', 'Chore'),
    ],
  },
]
