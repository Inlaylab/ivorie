export const managers = [
  { id: 'npm', command: 'npm install --global @acme/cli' },
  { id: 'pnpm', command: 'pnpm add --global @acme/cli' },
  { id: 'bun', command: 'bun add --global @acme/cli' },
]

export const session = `$ acme deploy
Packaging api, 2.4 MB
Building in eu-west
Tests: 128 passed, 0 failed
Live at https://api-4821.acme.dev
Done in 41 s`
