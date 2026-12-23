export interface Story {
  id: string
  name: string
  initials: string
  role: string
  quote: string
  facts: { label: string; value: string }[]
}

/** Sample stories from made-up people. Use only real ones, with permission, on your own site. */
export const stories: Story[] = [
  {
    id: 'ana',
    name: 'Ana Ruiz',
    initials: 'AR',
    role: 'Platform lead',
    quote: 'I used to keep a wiki page on how to deploy each service. Now the answer is the same for all of them: merge the pull request.',
    facts: [{ label: 'Services moved', value: '12' }, { label: 'Time to move', value: '2 weeks' }],
  },
  {
    id: 'ben',
    name: 'Ben Okafor',
    initials: 'BO',
    role: 'Backend engineer',
    quote: 'The health check caught a missing database migration before any user saw it. The release stopped and the old version kept serving.',
    facts: [{ label: 'Releases a week', value: '35' }, { label: 'Rollback time', value: '40 s' }],
  },
  {
    id: 'mei',
    name: 'Mei Lin',
    initials: 'ML',
    role: 'Frontend engineer',
    quote: 'Every pull request has a URL I can send to a designer. Comments land on the change while it is still easy to fix.',
    facts: [{ label: 'Build time before', value: '6 min' }, { label: 'Build time now', value: '38 s' }],
  },
  {
    id: 'sam',
    name: 'Sam Patel',
    initials: 'SP',
    role: 'Engineering manager',
    quote: 'We set a monthly budget for agent runs. I get a message at 80 percent instead of a surprise on the invoice.',
    facts: [{ label: 'Engineers', value: '9' }, { label: 'Agent budget', value: '$400' }],
  },
]
