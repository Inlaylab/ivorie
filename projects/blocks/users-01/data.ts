export interface Member {
  id: string
  name: string
  email: string
  role: 'Owner' | 'Admin' | 'Developer' | 'Viewer'
  status: 'Active' | 'Invited' | 'Suspended'
  /** Deploys in the last 30 days. */
  deploys: number
  /** `YYYY-MM-DD`, empty before the first sign in. */
  lastActive: string
}

const member = (name: string, role: Member['role'], status: Member['status'], deploys: number, lastActive: string): Member => {
  const id = name.toLowerCase().replace(' ', '.')
  return { id, name, email: `${id}@acme.example`, role, status, deploys, lastActive }
}

export const members: Member[] = [
  member('Ana Ruiz', 'Owner', 'Active', 48, '2026-11-23'),
  member('Ben Okafor', 'Admin', 'Active', 112, '2026-11-23'),
  member('Mei Lin', 'Developer', 'Active', 87, '2026-11-22'),
  member('Sam Patel', 'Admin', 'Active', 64, '2026-11-23'),
  member('Iris Novak', 'Developer', 'Active', 31, '2026-11-20'),
  member('Tomas Berg', 'Developer', 'Active', 22, '2026-11-19'),
  member('Lena Fischer', 'Viewer', 'Active', 0, '2026-11-18'),
  member('Omar Haddad', 'Developer', 'Suspended', 0, '2026-10-02'),
  member('Priya Nair', 'Developer', 'Active', 53, '2026-11-21'),
  member('Jonas Weber', 'Viewer', 'Invited', 0, ''),
  member('Chloe Martin', 'Developer', 'Active', 17, '2026-11-17'),
  member('Diego Santos', 'Viewer', 'Invited', 0, ''),
]
