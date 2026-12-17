export interface Deploy {
  build: number
  service: string
  env: 'production' | 'preview'
  author: string
  commit: string
  status: 'live' | 'building' | 'failed'
}

export const deploys: Deploy[] = [
  { build: 4821, service: 'api', env: 'production', author: 'Ana Ruiz', commit: 'Cache usage totals per key', status: 'live' },
  { build: 4820, service: 'agents', env: 'preview', author: 'Ben Okafor', commit: 'Ask before a rollback', status: 'live' },
  { build: 4819, service: 'web', env: 'production', author: 'Mei Lin', commit: 'Show spend on the usage page', status: 'live' },
  { build: 4818, service: 'api', env: 'preview', author: 'Sam Patel', commit: 'Try the new rate limiter', status: 'failed' },
]
