export type Area = 'Platform' | 'Agents' | 'Product'

export interface Member {
  name: string
  initials: string
  role: string
  area: Area
  bio: string
  email: string
}

export const members: Member[] = [
  { name: 'Ana Ruiz', initials: 'AR', role: 'Head of product', area: 'Product', bio: 'Decides what ships next and reads every support thread on Fridays.', email: 'ana@acme.example' },
  { name: 'Ben Okafor', initials: 'BO', role: 'Platform engineer', area: 'Platform', bio: 'Looks after builds and runners. Cut the median start time to 9 seconds.', email: 'ben@acme.example' },
  { name: 'Mei Lin', initials: 'ML', role: 'Agent engineer', area: 'Agents', bio: 'Builds the deploy agent and the approval steps that keep it in check.', email: 'mei@acme.example' },
  { name: 'Sam Patel', initials: 'SP', role: 'Reliability engineer', area: 'Platform', bio: 'Runs the on call rotation and writes the incident reports.', email: 'sam@acme.example' },
]
