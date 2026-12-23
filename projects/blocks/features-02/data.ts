export const log = [
  { time: '14:02:11', level: 'info', text: 'POST /v1/chat 200 in 412 ms' },
  { time: '14:02:12', level: 'info', text: 'GET /v1/deploys 200 in 38 ms' },
  { time: '14:02:14', level: 'warn', text: 'Key ak_live_7Q is at 90% of its rate limit' },
  { time: '14:02:15', level: 'error', text: 'POST /v1/embeddings 502 from upstream' },
  { time: '14:02:17', level: 'info', text: 'POST /v1/embeddings 200 on retry' },
]

export const secrets = [
  { name: 'DATABASE_URL', value: 'postgres://api:s3cret@db.internal/acme' },
  { name: 'WEBHOOK_SECRET', value: 'whsec_8f2a91c4d7' },
]

export const regions = [
  { id: 'eu', label: 'Europe', city: 'Frankfurt', latency: 34 },
  { id: 'us', label: 'America', city: 'Virginia', latency: 41 },
  { id: 'ap', label: 'Asia', city: 'Singapore', latency: 58 },
]

export const hook = 'https://api.acme.dev/hooks/deploy/dh_4Kp9'
