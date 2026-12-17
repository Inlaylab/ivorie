/** People already on the list. */
export const waiting = 1247
/** Invites sent each week. */
export const perWeek = 50
export const inviteUrl = 'https://acme.example/agents?invite=7kq2'

export const uses = [
  { value: 'rollbacks', label: 'Roll back bad deploys' },
  { value: 'reviews', label: 'Review pull requests' },
  { value: 'triage', label: 'Triage alerts' },
]

export const included = [
  { title: 'Watch a deploy', text: 'The agent compares error rate and latency with the last release.' },
  { title: 'Act with approval', text: 'It proposes a rollback and waits until someone on your team agrees.' },
  { title: 'Read the log', text: 'Every step it took is listed with the data it saw.' },
]
