export type Category = 'Source' | 'Alerts' | 'Chat' | 'Data'

export interface Integration {
  name: string
  category: Category
  summary: string
  connected: boolean
}

export const integrations: Integration[] = [
  { name: 'Gitbarn', category: 'Source', summary: 'Deploy on push and open a preview for each pull request.', connected: true },
  { name: 'Forkline', category: 'Source', summary: 'Mirror repositories and deploy from tags.', connected: false },
  { name: 'Pagewell', category: 'Alerts', summary: 'Page the person on call when error rate passes your limit.', connected: true },
  { name: 'Sirenbox', category: 'Alerts', summary: 'Send failed builds to a shared alert inbox.', connected: false },
  { name: 'Huddlepost', category: 'Chat', summary: 'Post deploys to a channel and approve agent actions there.', connected: true },
  { name: 'Mailcrate', category: 'Chat', summary: 'Email a weekly summary of deploys and spend.', connected: false },
  { name: 'Logpile', category: 'Data', summary: 'Stream runtime logs and keep them for 30 days.', connected: false },
  { name: 'Tallyhouse', category: 'Data', summary: 'Export API usage each night for your finance reports.', connected: false },
]
