/** A model column. Prices are USD per million tokens; the timings only drive the demo stream. */
export interface Model {
  id: string
  name: string
  inputPrice: number
  outputPrice: number
  firstTokenMs: number
  /** Characters per 100 ms. */
  speed: number
  /** The sample reply. Plain text, so it reads well with or without provideIvMarkdown. */
  reply: string
}

export const defaultPrompt = 'A deploy of acme-api fails its health check. What should I look at first?'

export const models: Model[] = [
  {
    id: 'balanced',
    name: 'Balanced',
    inputPrice: 3,
    outputPrice: 15,
    firstTokenMs: 600,
    speed: 14,
    reply: `Start with the path the health check calls.

1. Open the deploy log and find the failed check. A 404 means the path is wrong. A timeout means the app is not listening yet.
2. Compare the port in acme.deploy.json with the port the app binds to.
3. If both match, raise the start period. A cold start can take longer than 10 seconds.`,
  },
  {
    id: 'fast',
    name: 'Fast',
    inputPrice: 0.8,
    outputPrice: 4,
    firstTokenMs: 300,
    speed: 26,
    reply: `Check three things in this order: the health check path, the port, and the start period. The deploy log shows the status code of each failed check.`,
  },
  {
    id: 'deep',
    name: 'Deep',
    inputPrice: 15,
    outputPrice: 75,
    firstTokenMs: 1800,
    speed: 9,
    reply: `A failed health check has a short list of causes, and the deploy log separates them.

- 404: the check asks a path the app does not serve, often /healthz against /health.
- Connection refused: the app binds to another port, or only to localhost.
- Timeout: the app starts too slowly, or the handler waits on a database.
- 500: the handler runs and fails. Read the app log, not the deploy log.

Before you change anything, compare with the last good deploy. If only the config changed, roll back first and fix the config after.`,
  },
]
