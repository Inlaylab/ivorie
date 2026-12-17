export interface ApiKey {
  id: string
  name: string
  hint: string
  created: string
  lastUsed: string
  scopes: string[]
}

export const keys: ApiKey[] = [
  { id: '1', name: 'CI pipeline', hint: 'sk_…9f2c', created: 'Aug 12, 2026', lastUsed: 'Today', scopes: ['read', 'write'] },
  { id: '2', name: 'Reporting script', hint: 'sk_…41ab', created: 'Jun 3, 2026', lastUsed: 'Nov 20, 2026', scopes: ['read'] },
]
