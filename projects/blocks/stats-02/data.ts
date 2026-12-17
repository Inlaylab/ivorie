export interface Figure {
  label: string
  value: number
  /** Written after the number. */
  unit: string
  note: string
}

/** Sample numbers. Replace them with yours before you publish. */
export const figures: Figure[] = [
  { label: 'Deploys in November', value: 412600, unit: '', note: 'Production and preview together.' },
  { label: 'Median build time', value: 38, unit: 's', note: 'With a warm cache.' },
  { label: 'API uptime', value: 99.98, unit: '%', note: 'Over the last 30 days.' },
  { label: 'Regions', value: 14, unit: '', note: 'Pick one or run in all of them.' },
]
