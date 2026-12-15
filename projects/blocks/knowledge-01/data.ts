export type IndexState = 'indexing' | 'ready' | 'failed'

/** One file in the knowledge base. Replace with your storage and indexing API. */
export interface KnowledgeFile {
  id: string
  name: string
  /** Bytes. */
  size: number
  addedBy: string
  state: IndexState
  /** Percent, while indexing. */
  progress: number
  error?: string
}

export const files: KnowledgeFile[] = [
  { id: '1', name: 'deploy-guide.md', size: 18_432, addedBy: 'Ana Ruiz', state: 'ready', progress: 100 },
  { id: '2', name: 'incident-runbook.pdf', size: 1_258_291, addedBy: 'Ben Okafor', state: 'ready', progress: 100 },
  { id: '3', name: 'api-reference.md', size: 96_256, addedBy: 'Mei Lin', state: 'indexing', progress: 40 },
  { id: '4', name: 'pricing-faq.txt', size: 6_144, addedBy: 'Sam Patel', state: 'ready', progress: 100 },
  { id: '5', name: 'scanned-contract.pdf', size: 4_404_019, addedBy: 'Sam Patel', state: 'failed', progress: 0, error: 'No text found. The pages are images.' },
]

export const currentUser = 'Ana Ruiz'
export const accept = '.pdf,.md,.txt,.csv'
export const maxSize = 10 * 1024 * 1024
