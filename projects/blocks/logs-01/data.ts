export interface Log {
  id: string
  /** ISO time, UTC. */
  time: string
  level: 'info' | 'warn' | 'error'
  method: 'GET' | 'POST' | 'DELETE'
  path: string
  status: number
  ms: number
  region: 'us-east' | 'eu-west' | 'ap-south'
  /** Set on warnings and errors. */
  message?: string
}

const ROUTES: [Log['method'], string][] = [
  ['GET', '/v1/deployments'],
  ['POST', '/v1/deployments'],
  ['GET', '/v1/usage'],
  ['POST', '/v1/agents/runs'],
  ['GET', '/v1/agents/runs/run_8c21'],
  ['DELETE', '/v1/keys/key_41f0'],
  ['GET', '/v1/projects'],
]
const REGIONS: Log['region'][] = ['us-east', 'eu-west', 'ap-south']
const END = Date.UTC(2026, 10, 23, 14, 32, 7)

/** Sample requests, newest first. Computed from the index, so every render is the same. */
export const logs: Log[] = Array.from({ length: 4000 }, (_, i): Log => {
  const [method, path] = ROUTES[(i * 5) % ROUTES.length]
  const level = i % 47 === 3 ? 'error' : i % 19 === 7 ? 'warn' : 'info'
  const status = level === 'error' ? 502 : level === 'warn' ? 429 : method === 'POST' ? 201 : 200
  return {
    id: `req_${(918_273 - i * 7).toString(36)}`,
    time: new Date(END - i * 1700).toISOString(),
    level,
    method,
    path,
    status,
    ms: level === 'error' ? 30_000 : 18 + ((i * 37) % 420),
    region: REGIONS[i % REGIONS.length],
    ...(level === 'error' && { message: 'Upstream runner did not answer in 30 s.' }),
    ...(level === 'warn' && { message: 'Rate limit of 100 requests per minute reached.' }),
  }
})

/** The full record the detail panel shows. Replace it with the one your log store returns. */
export function record(log: Log) {
  return {
    id: log.id,
    time: log.time,
    level: log.level,
    request: {
      method: log.method,
      path: log.path,
      region: log.region,
      headers: { 'user-agent': 'acme-cli/4.2.0', authorization: 'Bearer [redacted]' },
    },
    response: { status: log.status, durationMs: log.ms, ...(log.message && { message: log.message }) },
  }
}
