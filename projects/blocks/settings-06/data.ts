export interface Member {
  email: string
  name: string
  role: 'Admin' | 'Member' | 'Viewer'
  status: 'Active' | 'Invited'
}

export const roles: Member['role'][] = ['Admin', 'Member', 'Viewer']

export const members: Member[] = [
  { email: 'ada@example.com', name: 'Ada Marsh', role: 'Admin', status: 'Active' },
  { email: 'ben@example.com', name: 'Ben Okafor', role: 'Member', status: 'Active' },
  { email: 'cara@example.com', name: 'Cara Lind', role: 'Viewer', status: 'Invited' },
]

export const seats = 10
