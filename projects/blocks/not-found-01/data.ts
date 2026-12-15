export interface Page {
  label: string
  href: string
  hint: string
}

export const pages: Page[] = [
  { label: 'Overview', href: '/', hint: 'Health of every project' },
  { label: 'Deploys', href: '/deploys', hint: 'History, logs and rollbacks' },
  { label: 'API usage', href: '/usage', hint: 'Requests, errors and limits' },
  { label: 'Agents', href: '/agents', hint: 'Runs, tools and traces' },
  { label: 'API keys', href: '/settings/keys', hint: 'Create and revoke secrets' },
]
