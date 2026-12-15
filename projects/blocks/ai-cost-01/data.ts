/** A model and its price in USD per million tokens. */
export interface Model {
  id: 'deep' | 'balanced' | 'fast'
  name: string
  inputPrice: number
  outputPrice: number
  /** Typical day, used to make the demo rows. */
  requests: number
  inputPerRequest: number
  outputPerRequest: number
  p95: number
}

export const models: Model[] = [
  { id: 'deep', name: 'Deep', inputPrice: 15, outputPrice: 75, requests: 240, inputPerRequest: 3200, outputPerRequest: 900, p95: 4200 },
  { id: 'balanced', name: 'Balanced', inputPrice: 3, outputPrice: 15, requests: 2100, inputPerRequest: 1800, outputPerRequest: 520, p95: 1600 },
  { id: 'fast', name: 'Fast', inputPrice: 0.8, outputPrice: 4, requests: 6400, inputPerRequest: 700, outputPerRequest: 210, p95: 520 },
]

/** One model on one day. Replace with rows from your usage API. */
export interface Usage {
  date: string
  model: Model['id']
  requests: number
  inputTokens: number
  outputTokens: number
  /** 95th percentile latency in ms. */
  p95: number
}

// 14 days up to Dec 10, 2026. Weekends are quiet.
const LOAD = [1.04, 0.46, 0.41, 0.97, 1.08, 1.12, 1.15, 1.02, 0.52, 0.44, 1.1, 1.21, 1.18, 1.26]

export const usage: Usage[] = LOAD.flatMap((load, day) => {
  const date = new Date(Date.UTC(2026, 10, 27 + day)).toISOString().slice(0, 10)
  return models.map((m, i) => {
    const requests = Math.round(m.requests * load)
    // A fixed wobble, so the server and the browser draw the same points.
    const wobble = (((day + 1) * (i + 3) * 7) % 11) - 5
    return {
      date,
      model: m.id,
      requests,
      inputTokens: requests * (m.inputPerRequest + wobble * 40),
      outputTokens: requests * (m.outputPerRequest + wobble * 18),
      p95: m.p95 + wobble * Math.round(m.p95 / 40) + Math.round(load * m.p95 * 0.08),
    }
  })
})

/** USD for one row. */
export function cost(row: Usage): number {
  const model = models.find((m) => m.id === row.model)!
  return (row.inputTokens * model.inputPrice + row.outputTokens * model.outputPrice) / 1_000_000
}
