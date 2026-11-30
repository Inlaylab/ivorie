# Roadmap

Upcoming releases and work not done yet. Shipped work lives in the [CHANGELOG](CHANGELOG.md) and git history. Updated 2026-11-30. The why: [PLAN](docs/PLAN.md). Rules: [CLAUDE.md](CLAUDE.md).

## Status

Latest on npm: 1.6.0. Next:

1. **1.7.0** is one commit on `feat/ai-ready`. Left, in order:
   1. `smoke-ssr` green. On 2026-11-30 it timed out on a different page in most runs, on a busy machine. Run it on a quiet one. If it still fails, compare Angular 22.2 and 22.3.
   2. PR into `main`, CI green, merge, tag `v1.7.0`.
   3. Publish both packages (ask first). Publish right after the merge: the site's `npx ivorie@1.7` and `ivorie@latest mcp` commands need it.
   4. In a fresh app, start `npx -y ivorie@latest mcp` from Claude Code, also on Windows. The `cmd /c` hint on the AI tools page is not tested with a real client.
2. **2.0.0:** expand into tasks and get an OK.

Open items:

- `[user]` Trademark and company legal OK for the name, if still open.
- Post the launch drafts in [docs/LAUNCH.md](docs/LAUNCH.md).
- Tags: retarget the GitHub releases from the old tags `1.1.0` to `1.5.1` (no `v`) to their `v` tags, then delete the old tags.
- Watch: the docs first load is 903 kB of its 910 kB budget. The next large addition to it fails `build-docs`: trim it (see Backlog) or raise the budget on purpose.

## Releases

| Release | What | Status |
|---|---|---|
| 1.7.0 | AI-ready: AGENTS.md, llms.txt, MCP server | committed, not published |
| 2.0.0 | New themes; legacy themes and 1.5 aliases removed; carousel gutter after each slide | planned |

Order is by benefit to users: features first.

## 2.0.0

- Remove the legacy themes (vega, maia, rhea, lyra) and the 1.5 names: `style-<name>.css`, `.style-<name>`, `graphite`, `--preset`, `--style`, `--theme <accent>`, old `components.json` keys.
- Carousel gutter after each slide (`-mr-4` / `pr-4`), so a snapped slide shows whole. It moved out of 1.6.0 because it breaks custom gutters.
- New themes.

## Any time

- **Angular 23** (due about June 2027; majors are yearly since 22): watch the `angular-next` CI job. Then `ng update`, `npm run check`, and raise the peer range. See [COMPAT](docs/COMPAT.md). It lands in whichever phase is open.

## Backlog

Not scheduled.

- **AI tools:** CLI guide icon example for non-lucide apps; block docs mix import bases; the import line for a top-level `path`; name the chart pages in the MCP tool description; an npm variant of the AGENTS.md block; no note when CLAUDE.md is a link to AGENTS.md; bundled versions in `THIRD-PARTY-LICENSES.txt`; stronger tests for the SDK import and the `soon` rule.
- **AI tools, later:** `ivorie mcp init`, a shadcn-style skill, `llms-full.txt`.
- **Build:** the optional `@angular/build:library` builder in place of ng-packagr.
- **Docs bundle:** drop `@lucide/angular` from the docs. Blocked on `<ng-icon>` sizing: its unlayered host styles beat Tailwind `size-*`, and its `@layer ng-icon` color beats `text-*`. Needs a small CSS shim first. Then the playground scene icons follow the icon library.
- **Mono font slot:** `--font-mono` (preset `fontMono`, CLI `--font-mono`, playground picker, more mono fonts). Mono and its titles read it.
- **Toast:** move focus somewhere sensible after an action closes the toast (today it drops to `<body>`).
- **Site:** the header menu's docs nav can arrive a beat late on a slow first tap; the side nav's links before hydration do a full page load.
- **Tests:** Playwright visual regression.
- **Docs:** search, versioned docs.
- **CLI:** `ivorie list`, `ivorie diff`, third-party registries, an interactive picker.
- **AI parts** from shadcn (attachment, bubble, code-block, marker, message, message-scroller, questionnaire, trace) and **Typography** directives.
- Not needed: `direction`. `@angular/cdk/bidi` `Dir` covers it.
