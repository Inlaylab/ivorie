/** The workspace's money, in USD. Replace with your billing API. */
export const account = {
  balance: 187.6,
  spent: 312.4,
  limit: 500,
  /** The highest limit the slider offers. */
  maxLimit: 2000,
  period: 'Dec 1 to Dec 31',
}

export interface Invoice {
  id: string
  date: string
  item: string
  amount: number
}

export const invoices: Invoice[] = [
  { id: 'INV-1042', date: 'Dec 1, 2026', item: 'Team plan, 4 seats', amount: 96 },
  { id: 'INV-1031', date: 'Nov 18, 2026', item: 'API credits', amount: 250 },
  { id: 'INV-1017', date: 'Nov 1, 2026', item: 'Team plan, 4 seats', amount: 96 },
  { id: 'INV-0996', date: 'Oct 1, 2026', item: 'Team plan, 4 seats', amount: 96 },
]

export const alerts = [
  { id: 'half', label: 'Email at 50% of the limit', note: 'Sent to Ana Ruiz and Ben Okafor.', on: false },
  { id: 'most', label: 'Email at 80% of the limit', note: 'Sent to Ana Ruiz and Ben Okafor.', on: true },
  { id: 'pause', label: 'Pause API requests at the limit', note: 'Deploys keep running.', on: true },
]

export const topUps = [50, 100, 250]
