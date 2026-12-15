export interface Notification {
  id: number
  text: string
  time: string
  unread: boolean
  /** Someone named you. */
  mention: boolean
}

export const notifications: Notification[] = [
  { id: 1, text: 'Ben Okafor mentioned you on deploy #482 of checkout-api', time: '4 minutes ago', unread: true, mention: true },
  { id: 2, text: 'Deploy #481 of web is live', time: '26 minutes ago', unread: true, mention: false },
  { id: 3, text: 'API usage passed 80% of the monthly limit', time: '1 hour ago', unread: true, mention: false },
  { id: 4, text: 'Mei Lin mentioned you in the support agent run notes', time: 'Yesterday', unread: false, mention: true },
  { id: 5, text: 'Sam Patel joined the team', time: 'Nov 20', unread: false, mention: false },
]
