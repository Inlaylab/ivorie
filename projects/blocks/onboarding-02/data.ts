export interface SetupTask {
  id: string
  title: string
  text: string
  action: string
  done: boolean
}

export const tasks: SetupTask[] = [
  { id: 'profile', title: 'Complete your profile', text: 'Add your name and a photo.', action: 'Edit profile', done: true },
  { id: 'project', title: 'Create a project', text: 'A project holds your pages and files.', action: 'New project', done: false },
  { id: 'invite', title: 'Invite a teammate', text: 'Work on the same project together.', action: 'Send invite', done: false },
  { id: 'domain', title: 'Connect a domain', text: 'Publish under your own address.', action: 'Add domain', done: false },
]
