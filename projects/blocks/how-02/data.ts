export interface Stage {
  title: string
  text: string
  seconds: number
}

/** One real deploy of a mid-size service. Feed these from your build logs. */
export const stages: Stage[] = [
  { title: 'Queued', text: 'A runner in your region picks up the commit.', seconds: 4 },
  { title: 'Install', text: 'Dependencies come from the cache. Only changed packages are downloaded.', seconds: 21 },
  { title: 'Build', text: 'Your build command runs. The log streams to the terminal and the dashboard.', seconds: 38 },
  { title: 'Checks', text: 'Tests and health checks run on a private URL. A failure stops the release here.', seconds: 33 },
  { title: 'Release', text: 'Traffic moves to the new version. The old one stays ready for rollback.', seconds: 12 },
]
