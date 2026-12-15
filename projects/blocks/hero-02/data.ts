export const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export interface Metric {
  id: string
  label: string
  /** What the big number says: the sum of the week, or its worst day. */
  total: 'sum' | 'max'
  caption: string
  unit: string
  values: number[]
}

export const metrics: Metric[] = [
  { id: 'requests', label: 'Requests', total: 'sum', caption: 'requests this week', unit: '', values: [168400, 181200, 192600, 188300, 201500, 124800, 117200] },
  { id: 'errors', label: 'Errors', total: 'sum', caption: 'failed requests this week, 0.11% of all', unit: '', values: [212, 198, 240, 187, 265, 92, 81] },
  { id: 'latency', label: 'Latency', total: 'max', caption: 'p95 on the slowest day', unit: ' ms', values: [182, 176, 191, 174, 188, 161, 158] },
]
