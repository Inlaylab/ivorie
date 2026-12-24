# Ivorie

Angular 22 UI library `@inlaylab/ivorie` and the CLI `ivorie`, which copies its source into an app. Ported from shadcn/ui. Both packages share one version.

## Session start

1. Read the **Status** section of [ROADMAP.md](ROADMAP.md). It names the next work. For an item marked `[user]`, ask the user. Do not act on it.
2. Read [docs/CONVENTIONS.md](docs/CONVENTIONS.md) before you write component code. Read other docs only when the task needs them.

## Standards

- **Versions:** latest only. Angular 22, Tailwind 4.3, zoneless, Vitest, Node 24. No deprecated or experimental APIs. List: [docs/COMPAT.md](docs/COMPAT.md#code-rules-stay-working-on-new-versions).
- **Components:** signals (`input`, `model`, `output`, `computed`), OnPush, `host: {}`, `inject()`, a `class` input merged with `cn()`, SSR safe, ids from `IvIdGenerator`. Look lives in theme CSS (`cn-*` hooks), never in the component.
- **shadcn first:** copy its classes, variants and behavior. Port the idea, not React code. Keyboard and ARIA follow Radix.
- **Tests first:** write the failing spec, watch it fail, then fix. Every component spec runs axe. A bug fix comes with the test that reproduces it.
- **Smallest change** that solves the whole task. Fix the root cause in shared code. Add no option that nobody asked for.
- **Generated files** are never edited by hand: `projects/ui/styles/theme-*.css` (`tools/styles/derive.ts`, `sync.ts`), `apps/docs/src/generated/`, `apps/docs/src/styles.pack.css`, `apps/docs/public/` (`r/`, `docs/`, `llms.txt`, `llms-full.txt`, `thumbs/`), icon data.
- **Docs and comments:** short, plain sentences. Say what it does and why. No filler, no marketing words.
- **Big choice:** add or update its rule in [docs/DECISIONS.md](docs/DECISIONS.md).

## Process

- For a phase marked outline: write its tasks in ROADMAP.md, get an OK, then build.
- Per task: test, implement, run its check, update **Status** in ROADMAP.md. No commit between tasks.
- A phase is done when its exit gate passes. Run the commands and show the output.
- New component: "Add a component" in CONVENTIONS.md. New block: `projects/blocks/<name>/` with `<name>.ts` (`export const meta`), `components/`, optional `data.ts`, a spec.
- Docs site UI work: read [docs/DESIGN.md](docs/DESIGN.md) first, and use the frontend-design skill.

## Git and release

- One phase = one minor release = one branch = one PR into `main`. Patch = bug fixes only. Breaking = major.
- Branches from `main`: `feat/<name>`, `fix/<name>`, `chore/<name>`. Lowercase, no version.
- Conventional Commits. No `Co-Authored-By` or AI attribution in commits or PRs.
- One release = one commit:
  1. Exit gate green (`npm run check`, `npm run smoke:pack`, `npm run smoke:cli`). Make the thumbnails again if a block, demo or theme changed.
  2. `npx changeset version` bumps both packages and writes the CHANGELOGs.
  3. Commit `<type>: release X.Y.Z — <summary>`. The body lists the tasks.
  4. PR, merge, run the Release workflow (npm, then the site), tag `vX.Y.Z` on `main`. Steps: [docs/DEPLOY.md](docs/DEPLOY.md).
- `CHANGELOG.md` headings must stay `## X.Y.Z — YYYY-MM-DD`: the docs changelog page parses them.

## Ask first

- Every npm publish (Release workflow or `npm run publish:all`). It is public and permanent. See [docs/DEPLOY.md](docs/DEPLOY.md).
- Every force-push or history rewrite.

## Commands

| What | Command |
|---|---|
| All gates (offline) | `npm run check` |
| Some gates | `npm run check -- --only <gate>,<gate>` (names in `tools/check.ts`) |
| Library build | `npx ng build ui` |
| Unit tests | `npx ng test ui --watch=false` (one file: `--include <spec>`) |
| Block tests | `npx ng test blocks --watch=false` |
| CLI and tools tests | `node --test "projects/cli/**/*.test.ts" "tools/**/*.test.ts"` |
| Docs app | `npm start` (http://localhost:4200) |
| Block and demo thumbnails | `npm run docs:build && node tools/docs/thumbs.ts` (needs Chrome) |
| Package smoke | `npm run smoke:pack` |
| CLI smoke (network) | `npm run smoke:cli` |
| Own theme CSS | `node tools/styles/derive.ts --all` |

## Layout

Folders and what is in them: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md#repo-layout). Project docs by task: [docs/README.md](docs/README.md).

`docs/superpowers/` holds local plans, specs and the launch plan. Never commit or link them.
