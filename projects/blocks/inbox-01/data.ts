export interface Message {
  from: string
  time: string
  text: string
}

export interface Thread {
  id: string
  subject: string
  unread: boolean
  /** Oldest first. */
  messages: Message[]
}

/** The signed-in person: replies go out under this name. */
export const me = 'Ana Ruiz'

export const threads: Thread[] = [
  {
    id: 'deploy-482',
    subject: 'Deploy #482 failed on checkout-api',
    unread: true,
    messages: [
      { from: 'Ben Okafor', time: '10:12', text: 'The build passed but the health check timed out after 30s. I held the traffic on #481.' },
      { from: 'Ben Okafor', time: '10:20', text: 'Logs point at the new database pool size. Can you check before I retry?' },
    ],
  },
  {
    id: 'usage-limit',
    subject: 'API usage is at 80% of the monthly limit',
    unread: true,
    messages: [
      { from: 'Mei Lin', time: '09:41', text: 'We used 4,012,300 of 5,000,000 requests with 7 days left. The search-agent project made most of the new calls.' },
    ],
  },
  {
    id: 'agent-tools',
    subject: 'Review the support agent tool access',
    unread: false,
    messages: [
      { from: 'Sam Patel', time: 'Yesterday', text: 'The support agent asks for write access to refunds. I would keep it read-only until we add an approval step.' },
      { from: 'Ana Ruiz', time: 'Yesterday', text: 'Agreed. Leave it read-only.' },
    ],
  },
  {
    id: 'invoice',
    subject: 'November invoice is ready',
    unread: false,
    messages: [{ from: 'Sam Patel', time: 'Nov 20', text: 'Total is $1,240.00. It is in billing settings if finance asks.' }],
  },
]
