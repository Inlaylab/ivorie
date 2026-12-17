export type Kind = 'deploy' | 'agent' | 'key' | 'member'

export interface Activity {
  id: string
  kind: Kind
  /** Local time, `YYYY-MM-DDTHH:mm`. */
  at: string
  title: string
  detail: string
}

const event = (id: string, kind: Kind, at: string, title: string, detail: string): Activity => ({ id, kind, at, title, detail })

/** Newest first. */
export const activity: Activity[] = [
  event('a1', 'deploy', '2026-11-23T14:12', 'Ben Okafor deployed api to production', 'Version 4.2.0, 3 minutes 8 seconds to build.'),
  event('a2', 'agent', '2026-11-23T11:47', 'Agent reviewer finished a run for Mei Lin', '12 files read, 3 comments, 48,210 tokens.'),
  event('a3', 'key', '2026-11-23T09:05', 'Ana Ruiz created the API key CI pipeline', 'Scopes: deploy and read.'),
  event('a4', 'deploy', '2026-11-22T18:30', 'Mei Lin rolled back dashboard', 'Version 2.9.1 to 2.9.0 after failed health checks.'),
  event('a5', 'member', '2026-11-22T10:02', 'Ana Ruiz invited Jonas Weber', 'Role: Viewer.'),
  event('a6', 'agent', '2026-11-20T16:40', 'Agent triage labelled 14 issues', 'Started by Sam Patel.'),
  event('a7', 'member', '2026-11-20T13:15', 'Sam Patel changed the role of Ben Okafor', 'Developer to Admin.'),
  event('a8', 'key', '2026-11-20T08:22', 'Sam Patel revoked the API key Old staging', 'It was last used in August.'),
]
