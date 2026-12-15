export interface Period {
  id: string
  label: string
  /** API requests per region, in millions. */
  regions: { name: string; value: number }[]
}

export const periods: Period[] = [
  {
    id: '30d',
    label: '30 days',
    regions: [
      { name: 'US East', value: 812 },
      { name: 'EU West', value: 598 },
      { name: 'US West', value: 436 },
      { name: 'EU Central', value: 271 },
      { name: 'Asia Pacific', value: 197 },
    ],
  },
  {
    id: '7d',
    label: '7 days',
    regions: [
      { name: 'US East', value: 190 },
      { name: 'EU West', value: 140 },
      { name: 'US West', value: 102 },
      { name: 'EU Central', value: 63 },
      { name: 'Asia Pacific', value: 46 },
    ],
  },
]
