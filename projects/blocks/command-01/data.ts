export interface Command {
  id: string
  label: string
  /** `Go to` opens a page; `Actions` does something. */
  group: 'Go to' | 'Actions'
  /** Extra words the search matches. */
  keywords: string[]
}

export const commands: Command[] = [
  { id: 'overview', label: 'Overview', group: 'Go to', keywords: ['home', 'dashboard'] },
  { id: 'deploys', label: 'Deploys', group: 'Go to', keywords: ['builds', 'logs', 'rollback'] },
  { id: 'usage', label: 'API usage', group: 'Go to', keywords: ['requests', 'limits'] },
  { id: 'agents', label: 'Agents', group: 'Go to', keywords: ['runs', 'traces'] },
  { id: 'deploy', label: 'Deploy to production', group: 'Actions', keywords: ['ship', 'release'] },
  { id: 'key', label: 'Create API key', group: 'Actions', keywords: ['token', 'secret'] },
  { id: 'invite', label: 'Invite teammate', group: 'Actions', keywords: ['member', 'person'] },
]

/** What the person used last, newest first. Load it from your storage. */
export const recentIds = ['deploys', 'key']
