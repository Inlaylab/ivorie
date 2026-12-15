export interface Quote {
  name: string
  initials: string
  role: string
  text: string
}

/** Sample quotes from made-up people. Use only real quotes, with permission, on your own site. */
export const quotes: Quote[] = [
  { name: 'Ana Ruiz', initials: 'AR', role: 'Platform lead', text: 'We moved 12 services over in two weeks. The longest part was cleaning up our own environment variables.' },
  { name: 'Ben Okafor', initials: 'BO', role: 'Backend engineer', text: 'A bad release on a Friday took one click to undo. The previous version was serving again in under a minute.' },
  { name: 'Mei Lin', initials: 'ML', role: 'Frontend engineer', text: 'Designers review the preview URL on the pull request. I no longer record screen videos for them.' },
  { name: 'Sam Patel', initials: 'SP', role: 'Engineering manager', text: 'The usage page shows which agent spent the tokens. We found one stuck in a retry loop the first day.' },
]
