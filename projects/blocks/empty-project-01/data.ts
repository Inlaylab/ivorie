export const projectName = 'billing-worker'

export const steps = [
  { title: 'Install the CLI', command: 'npm install -g @acme/cli' },
  { title: 'Link your folder', command: `acme link ${projectName}` },
  { title: 'Deploy', command: 'acme deploy --prod' },
]
