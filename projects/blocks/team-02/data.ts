export interface Person {
  name: string
  initials: string
  role: string
  owns: string[]
  zone: string
  email: string
  onCall?: boolean
}

export const people: Person[] = [
  { name: 'Ana Ruiz', initials: 'AR', role: 'Head of product', owns: ['Roadmap', 'Billing', 'Pricing'], zone: 'Madrid, UTC+1', email: 'ana@acme.example' },
  { name: 'Ben Okafor', initials: 'BO', role: 'Platform engineer', owns: ['Builds', 'Runners', 'Preview deploys'], zone: 'Lagos, UTC+1', email: 'ben@acme.example' },
  { name: 'Mei Lin', initials: 'ML', role: 'Agent engineer', owns: ['Deploy agent', 'Approvals', 'API usage'], zone: 'Singapore, UTC+8', email: 'mei@acme.example' },
  { name: 'Sam Patel', initials: 'SP', role: 'Reliability engineer', owns: ['Incidents', 'Status page', 'Security'], zone: 'London, UTC+0', email: 'sam@acme.example', onCall: true },
]

export const roles = [
  { id: 'runtime', title: 'Runtime engineer', place: 'Remote, UTC-5 to UTC+3', summary: 'Make builds and deploys faster and cheaper. You have run containers in production and like measuring things.' },
  { id: 'support', title: 'Support engineer', place: 'Remote, UTC+5 to UTC+10', summary: 'Answer developers, reproduce their problems and fix the docs that let them down.' },
]

export const jobsEmail = 'jobs@acme.example'
