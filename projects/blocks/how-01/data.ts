export interface Step {
  title: string
  text: string
  command: string
}

export const steps: Step[] = [
  { title: 'Install the CLI', text: 'One package for macOS, Linux and Windows. It signs you in through the browser.', command: 'npm install -g @acme/cli' },
  { title: 'Link your repository', text: 'Run this in your project. Acme reads the framework and writes an acme.json you can edit.', command: 'acme link' },
  { title: 'Push to deploy', text: 'Every push to main goes live. Every pull request gets its own preview URL.', command: 'git push origin main' },
]
