export const samples = [
  {
    id: 'typescript',
    label: 'TypeScript',
    file: 'deploy.ts',
    code: `import { Acme } from '@acme/sdk'

const acme = new Acme({ token: process.env.ACME_TOKEN })

const deploy = await acme.deploys.create({
  service: 'api',
  ref: 'main',
})

console.log(deploy.url)`,
  },
  {
    id: 'python',
    label: 'Python',
    file: 'deploy.py',
    code: `import os
from acme import Acme

acme = Acme(token=os.environ["ACME_TOKEN"])

deploy = acme.deploys.create(
    service="api",
    ref="main",
)

print(deploy.url)`,
  },
  {
    id: 'go',
    label: 'Go',
    file: 'deploy.go',
    code: `client := acme.New(os.Getenv("ACME_TOKEN"))

deploy, err := client.Deploys.Create(ctx, acme.DeployParams{
    Service: "api",
    Ref:     "main",
})
if err != nil {
    log.Fatal(err)
}

fmt.Println(deploy.URL)`,
  },
  {
    id: 'curl',
    label: 'cURL',
    file: 'Terminal',
    code: `curl https://api.acme.dev/v1/deploys \\
  -H "Authorization: Bearer $ACME_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{"service": "api", "ref": "main"}'`,
  },
]
