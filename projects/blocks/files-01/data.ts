export interface Folder {
  id: string
  name: string
  /** The parent folder; `null` for the root. */
  parent: string | null
}

export interface StoredFile {
  id: string
  name: string
  folder: string
  size: string
  /** `YYYY-MM-DD`. */
  modified: string
}

/** The root comes first. */
export const folders: Folder[] = [
  { id: 'root', name: 'Acme', parent: null },
  { id: 'agents', name: 'Agents', parent: 'root' },
  { id: 'prompts', name: 'Prompts', parent: 'agents' },
  { id: 'traces', name: 'Traces', parent: 'agents' },
  { id: 'deploys', name: 'Deploys', parent: 'root' },
  { id: 'reports', name: 'Usage reports', parent: 'root' },
]

const file = (folder: string, name: string, size: string, modified: string): StoredFile => ({
  id: `${folder}/${name}`,
  name,
  folder,
  size,
  modified,
})

export const files: StoredFile[] = [
  file('root', 'acme.config.ts', '2 KB', '2026-11-23'),
  file('root', 'README.md', '6 KB', '2026-11-18'),
  file('root', 'env.example', '1 KB', '2026-11-02'),
  file('agents', 'reviewer.agent.json', '4 KB', '2026-11-22'),
  file('agents', 'triage.agent.json', '3 KB', '2026-11-16'),
  file('prompts', 'review-pull-request.md', '5 KB', '2026-11-21'),
  file('prompts', 'summarize-incident.md', '3 KB', '2026-11-13'),
  file('traces', 'run_8c21.json', '184 KB', '2026-11-23'),
  file('deploys', 'api-4.2.log', '92 KB', '2026-11-23'),
  file('deploys', 'dashboard-2.9.log', '61 KB', '2026-11-20'),
  file('reports', 'usage-2026-10.csv', '48 KB', '2026-11-01'),
  file('reports', 'usage-2026-09.csv', '44 KB', '2026-10-01'),
]
