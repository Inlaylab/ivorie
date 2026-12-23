export interface Plan {
  name: string
  text: string
  /** Dollars per seat per month, paid monthly. */
  monthly: number
  /** Dollars per seat per month, paid yearly. */
  yearly: number
  features: string[]
  /** The plan to suggest: a label and the hero card. */
  recommended?: boolean
}

export const plans: Plan[] = [
  { name: 'Hobby', text: 'For one person and side projects.', monthly: 0, yearly: 0, features: ['1 seat', '300 build minutes a month', '5 GB storage', 'Preview URL per pull request'] },
  { name: 'Pro', recommended: true, text: 'For a team that ships every day.', monthly: 20, yearly: 16, features: ['Up to 10 seats', '3,000 build minutes a month', '100 GB storage', 'Instant rollback', 'Roles and spend alerts'] },
  { name: 'Scale', text: 'For many teams under one bill.', monthly: 50, yearly: 40, features: ['Unlimited seats', '15,000 build minutes a month', '1 TB storage', 'Single sign-on and audit log', 'Reply within 4 hours'] },
]
