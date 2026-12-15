export interface Plan {
  name: string
  price: string
}

export interface Feature {
  name: string
  /** One per plan, in `plans` order. `true` is a tick, `false` a dash. */
  values: (string | boolean)[]
}

export const plans: Plan[] = [
  { name: 'Hobby', price: 'Free' },
  { name: 'Pro', price: '$20 a seat' },
  { name: 'Scale', price: '$50 a seat' },
]

export const groups: { name: string; features: Feature[] }[] = [
  {
    name: 'Deploys',
    features: [
      { name: 'Build minutes a month', values: ['300', '3,000', '15,000'] },
      { name: 'Builds at the same time', values: ['1', '4', '16'] },
      { name: 'Preview URLs', values: [true, true, true] },
      { name: 'Instant rollback', values: [false, true, true] },
    ],
  },
  {
    name: 'Usage',
    features: [
      { name: 'API requests a month', values: ['100,000', '5 million', '50 million'] },
      { name: 'Agent runs a month', values: ['50', '2,000', '20,000'] },
      { name: 'Storage', values: ['5 GB', '100 GB', '1 TB'] },
    ],
  },
  {
    name: 'Team',
    features: [
      { name: 'Seats', values: ['1', 'Up to 10', 'Unlimited'] },
      { name: 'Roles and spend alerts', values: [false, true, true] },
      { name: 'Single sign-on', values: [false, false, true] },
      { name: 'Audit log', values: [false, false, true] },
    ],
  },
]
