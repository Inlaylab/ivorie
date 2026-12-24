# Contributing

Thanks for helping. Read the [Code of Conduct](CODE_OF_CONDUCT.md) first.

## Set up

Use the Node version in [.nvmrc](.nvmrc). The checks need Chrome.

```bash
npm install
npm start          # docs at http://localhost:4200
```

## Find your way

[docs/README.md](docs/README.md) lists the project docs by what you want to do. Start with [ARCHITECTURE](docs/ARCHITECTURE.md) for the folders, and read [CONVENTIONS](docs/CONVENTIONS.md) before you write component code.

## Change code

- Components copy the classes, variants and behavior of [shadcn/ui](https://github.com/shadcn-ui/ui). Port the idea, not the React code.
- Change behavior, change its tests and its docs demo in the same PR. A bug fix comes with a test that fails without it.
- A big design choice adds or updates a rule in [DECISIONS](docs/DECISIONS.md).

## Check your work

| Command | What it does |
|---|---|
| `npm run check` | Builds the library, CLI, registry, docs and templates, then runs every test and browser smoke. No network. Must pass before a PR. |
| `npm run check -- --only test-ui,test-docs` | Some gates only. The names are in `tools/check.ts`. |
| `npx ng test ui --watch=false --include <spec>` | One spec file. |
| `npm run smoke:pack` | Builds the docs and the NgModule app against the `npm pack` tarball. |
| `npm run smoke:cli` | Sets up fresh `ng new --ssr` apps with the CLI, the MCP server and the package, and checks that they match. Needs network. |
| `npm run docs:build` | Builds the static docs site in `dist/docs/browser`. |

Each gate writes a log to `.check/<name>.log`. `smoke-ssr` can time out on a busy machine: run it again on its own.

## Pull requests

- Branch from `main`: `feat/<name>`, `fix/<name>` or `chore/<name>`. One topic per PR.
- Write [Conventional Commits](https://www.conventionalcommits.org/), for example `fix(select): keep focus after close`.
- Fill in the PR template. CI must be green.

## Report a bug or idea

Open an [issue](https://github.com/Inlaylab/ivorie/issues). What is planned is in the [ROADMAP](ROADMAP.md). For a security problem, follow [SECURITY.md](SECURITY.md) and do not open a public issue.

By contributing, you agree to release your work under the [MIT license](LICENSE).
