export type Category = 'Engineering' | 'Product' | 'Guides'

export interface Post {
  title: string
  summary: string
  href: string
  category: Category
  author: string
  initials: string
  /** ISO date, and the same date in words. */
  date: string
  dateLabel: string
  minutes: number
}

/** Posts shown before "Show more posts". */
export const PAGE = 4

const ana = { author: 'Ana Ruiz', initials: 'AR' }
const ben = { author: 'Ben Okafor', initials: 'BO' }
const mei = { author: 'Mei Lin', initials: 'ML' }
const sam = { author: 'Sam Patel', initials: 'SP' }

/** Newest first. */
export const posts: Post[] = [
  { title: 'How we cut build start time from 40 to 9 seconds', summary: 'Warm runner pools, a smaller base image, and one cache we should have had a year ago.', href: '#', category: 'Engineering', date: '2026-12-08', dateLabel: 'Dec 8, 2026', minutes: 7, ...ben },
  { title: 'Agents can now roll back a deploy', summary: 'An agent watches the error rate and rolls back when it passes your limit. You approve it, or let it act.', href: '#', category: 'Product', date: '2026-12-01', dateLabel: 'Dec 1, 2026', minutes: 4, ...mei },
  { title: 'Set a spend limit for API usage', summary: 'Pick a monthly cap, choose who is told at 80 percent, and decide what happens at 100.', href: '#', category: 'Guides', date: '2026-11-24', dateLabel: 'Nov 24, 2026', minutes: 5, ...ana },
  { title: 'What happened during the Nov 12 outage', summary: 'A bad runner image stopped new builds for 49 minutes. Here is the timeline and what we changed.', href: '#', category: 'Engineering', date: '2026-11-17', dateLabel: 'Nov 17, 2026', minutes: 8, ...sam },
  { title: 'Preview deploys for every pull request', summary: 'Connect your repository and each branch gets its own address in about two minutes.', href: '#', category: 'Guides', date: '2026-11-10', dateLabel: 'Nov 10, 2026', minutes: 6, ...ben },
  { title: 'Usage reports by team and by key', summary: 'See which key made which calls, and export the month as a CSV file.', href: '#', category: 'Product', date: '2026-11-03', dateLabel: 'Nov 3, 2026', minutes: 3, ...ana },
  { title: 'Rotate API keys with no downtime', summary: 'Run two keys side by side, move your services over, then retire the old one.', href: '#', category: 'Guides', date: '2026-10-27', dateLabel: 'Oct 27, 2026', minutes: 5, ...sam },
]
