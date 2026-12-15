export interface ProjectEvent {
  /** ISO time, for the `<time>` element. */
  datetime: string
  time: string
  title: string
  text: string
}

export const project = {
  name: 'checkout-api',
  description: 'Takes payments for the Acme store.',
  repository: 'git.acme.dev/acme/checkout-api',
  branch: 'main',
  domain: 'checkout.acme.dev',
  region: 'eu-west',
  runtime: 'Node 24',
  owner: 'Ana Ruiz',
  /** The number of the last deploy. */
  lastDeploy: 482,
}

/** Newest first. */
export const events: ProjectEvent[] = [
  { datetime: '2026-11-23T10:12:00Z', time: 'Nov 23, 10:12 UTC', title: 'Deploy #482 is live', text: 'Ana Ruiz shipped "Retry card captures". Built in 1m 48s.' },
  { datetime: '2026-11-21T16:05:00Z', time: 'Nov 21, 16:05 UTC', title: 'Rolled back to deploy #480', text: 'Ben Okafor rolled back #481 after the error rate reached 2.4%.' },
  { datetime: '2026-11-19T09:30:00Z', time: 'Nov 19, 09:30 UTC', title: 'Environment variable added', text: 'Mei Lin added PAYMENT_TIMEOUT_MS to production.' },
  { datetime: '2026-10-02T11:00:00Z', time: 'Oct 2, 11:00 UTC', title: 'Project created', text: 'Sam Patel connected the repository.' },
]
