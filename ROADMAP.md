# Roadmap

Upcoming releases and work not done yet. Shipped work lives in the [CHANGELOG](CHANGELOG.md) and git history. Updated 2026-12-02. The why: [PLAN](docs/PLAN.md). Rules: [CLAUDE.md](CLAUDE.md).

## Status

Latest on npm: 1.6.0. Next:

1. **1.7.0** is one commit on `feat/ai-ready`. Left, in order:
   1. `smoke-ssr` green. On 2026-11-30 it timed out on a different page in most runs, on a busy machine. Run it on a quiet one. If it still fails, compare Angular 22.2 and 22.3.
   2. PR into `main`, CI green, merge, tag `v1.7.0`.
   3. Publish both packages (ask first). Publish right after the merge: the site's `npx ivorie@1.7` and `ivorie@latest mcp` commands need it.
   4. In a fresh app, start `npx -y ivorie@latest mcp` from Claude Code, also on Windows. The `cmd /c` hint on the AI tools page is not tested with a real client.
2. `[user]` **2.0.0:** final plan below and in [docs/PLAN-2.0.md](docs/PLAN-2.0.md). The `next` prerelease train is confirmed. Give the OK, then start phase A once 1.7.0 is on npm.

Open items:

- `[user]` Trademark and company legal OK for the name, if still open.
- Post the launch drafts in [docs/LAUNCH.md](docs/LAUNCH.md).
- Tags: retarget the GitHub releases from the old tags `1.1.0` to `1.5.1` (no `v`) to their `v` tags, then delete the old tags.
- Watch: the docs first load is 903 kB of its 910 kB budget. The next large addition to it fails `build-docs`: trim it (see Backlog) or raise the budget on purpose.

## Releases

| Release | What | Status |
|---|---|---|
| 1.7.0 | AI-ready: AGENTS.md, llms.txt, MCP server | committed, not published |
| 2.0.0 | 114 components, 96 blocks, 3 templates, themes Inlay, Frame and Pearl; legacy themes and 1.5 aliases removed. Ships as `2.0.0-next.N`, phases A to G | planned, waiting for OK |

Order is by benefit to users: features first.

## 2.0.0

Final plan, 2026-12-02. Specs, effort, schedule, breaking changes and risks: [docs/PLAN-2.0.md](docs/PLAN-2.0.md). Starts after 1.7.0 is on npm.

Target: 114 components, 96 blocks in 39 categories, 3 templates, 3 new own themes (Inlay, Frame, Pearl). Each phase is one PR into `main` and one `2.0.0-next.N` prerelease under the npm tag `next`. 1.x fixes ship from `release/1.x`. Effort is in dev-days at the 1.x pace: 103 in all, 123 with slack. About 25 weeks for one developer, about 19 for two.

### Phase A — foundation and breaking changes (`next.0`, 17.5 days)

1. Release train: `release/1.x`, changesets pre mode, dist-tag in the Release workflow, "2.0 preview" note, DECISIONS and DEPLOY. (0.5)
2. Remove the legacy themes (vega, maia, rhea, lyra) and the 1.5 names: `style-<name>.css`, `.style-<name>`, `graphite`, `--preset`, `--style`, `--theme <accent>`, old `components.json` keys. Keep maia and nova as sync sources. (1)
3. Carousel gutter after each slide (`-mr-4` / `pr-4`), so a snapped slide shows whole. (0.25)
4. `ivorie migrate` learns the 2.0 rules; a 1.7 fixture app tests it. (1.5)
5. API audit of all inputs, outputs and models; fix drift; a migrate rule per rename. (1.5)
6. Parts base look for Ivorie-only parts in `parts.css`; coverage test knows shadcn hooks from parts hooks. (1.5)
7. Motion: spike `animate.leave` with cdk overlay, then motion tokens and close animations for every overlay, height animation for accordion and collapsible. (2)
8. `hotkeys` entry: service, `ivHotkey`, shortcuts dialog, platform keys in `iv-kbd`. (1)
9. `@angular/aria` peer. (0.5)
10. `size` gate: a gzipped budget per entry. (0.5)
11. `vr` gate: screenshots at 375, 768 and 1280 px, light and dark; accepted set kept outside git. (1.5)
12. Docs: drop `@lucide/angular` from the docs first (budget), then search, nav groups, blocks gallery. (4)
13. Block `category` and `tags`; `ivorie list`, `ivorie diff`; MCP search by category and tag. (1.5)
14. "Design an Ivorie-only part" in CONVENTIONS.md: blend method and calm rules. (0.25)

Exit: `npm run check` with the new gates, `smoke:pack`, migrate fixture. Publish `next.0` (ask first).

### Phase B — forms (`next.1`, 13.25 days)

1. Components: `date-picker`, `time-field`, `number-field`, `tags-input`, `password-input`, `file-upload`, `color-picker`, `rating`, `stepper`, `editable`, `mention` (P1). (7.75)
2. Blocks: auth 4, onboarding 2, settings 7. (5.5)

### Phase C — data and productivity (`next.2`, 19 days)

1. Components: `filters`, `kanban`, `sortable`, `tree`, `timeline`, `avatar-group`, `status`, `copy-button`, `description-list`, `banner`, `toolbar`, `action-bar`, `tour`, `scroll-spy`, `event-calendar` (P1). (9.5)
2. Data table: virtual rows, column resize, column pin, sticky header. (2)
3. Chart: calendar heatmap. (0.5)
4. Blocks: tables 3, kanban, calendar, inbox 2, files, activity, detail, command, errors 3. (7)

### Phase D — AI (`next.3`, 13.5 days)

1. shadcn ports: `message`, `bubble`, `attachment`, `marker`, `message-scroller`, `questionnaire`, `trace`, `code-block`. (4)
2. Components: `prompt-input`, `response`, `reasoning`, `tool`, `sources`, `suggestions`, `context-meter`, `model-picker`, `shimmer`. No AI SDK dependency; Markdown and highlighter are injected. (5.5)
3. Blocks: chat 2, chat with artifact, prompt, answer, agent, AI settings. (3.5)
4. Adapter recipes: `fetch` with SSE, AI SDK UI message stream. (0.5)

### Phase E — effects, typography, themes, marketing (`next.4`, 16 days)

1. Components: `typography`, `marquee`, `animated-number`, `text-reveal`, `reveal`, `pattern`, `progressive-blur`, `connector`, `device-frame`. (3.25)
2. Themes: Inlay (paper and ink), Frame (lines as structure), Pearl (depth by shadow). Each follows base color, accent, radius and dials. (6)
3. Marketing blocks: navbar 3, hero 5, logos 2, features 4, stats 2, testimonials 3, pricing 3, FAQ, CTA 2. (6.25)
4. `vr` set for the new themes. (0.5)

### Phase F — templates (`next.5`, release candidate, 16 days)

1. `ivorie create <dir> --template <name>`; `templates/<name>/` workspace projects; gates for build, SSR, axe and Lighthouse. (3)
2. Dashboard template, theme Frame. (4)
3. AI chat template, theme Pearl. (3)
4. Landing template, theme Inlay. (2.5)
5. Blocks from the templates: blog 2, changelog, contact 2, team 2, integrations, waitlist, footer 3. (3)
6. A docs page per template. (0.5)
7. Stretch: Docs template. (2.5)

### Phase G — harden and release (`2.0.0`, 7.5 days)

1. Fresh review of the whole change. (2)
2. Accessibility pass: axe plus a keyboard walk of every new part. (2)
3. `vr` across all themes. (1)
4. Docs: "What's new in 2.0" and the migration page. (1.5)
5. Launch drafts. (0.5)
6. `changeset pre exit`, release commit, tag `v2.0.0`, publish to `latest` (ask first). (0.5)

Exit: the targets in PLAN-2.0, `npm run check`, `smoke:pack`, `smoke:cli`, migrate fixture. Show the output.

## Any time

- **Angular 23** (due about June 2027; majors are yearly since 22): watch the `angular-next` CI job. Then `ng update`, `npm run check`, and raise the peer range. See [COMPAT](docs/COMPAT.md). It lands in whichever phase is open.

## Backlog

Not scheduled.

- **AI tools:** CLI guide icon example for non-lucide apps; block docs mix import bases; the import line for a top-level `path`; name the chart pages in the MCP tool description; an npm variant of the AGENTS.md block; no note when CLAUDE.md is a link to AGENTS.md; bundled versions in `THIRD-PARTY-LICENSES.txt`; stronger tests for the SDK import and the `soon` rule.
- **AI tools, later:** `ivorie mcp init`, a shadcn-style skill, `llms-full.txt`.
- **Build:** the optional `@angular/build:library` builder in place of ng-packagr.
- **Docs bundle** (in 2.0 phase A): drop `@lucide/angular` from the docs. Blocked on `<ng-icon>` sizing: its unlayered host styles beat Tailwind `size-*`, and its `@layer ng-icon` color beats `text-*`. Needs a small CSS shim first. Then the playground scene icons follow the icon library.
- **Mono font slot:** `--font-mono` (preset `fontMono`, CLI `--font-mono`, playground picker, more mono fonts). Mono and its titles read it.
- **Toast:** move focus somewhere sensible after an action closes the toast (today it drops to `<body>`).
- **Site:** the header menu's docs nav can arrive a beat late on a slow first tap; the side nav's links before hydration do a full page load.
- **Docs:** versioned docs.
- **CLI:** third-party registries, an interactive picker.
- Not needed: `direction`. `@angular/cdk/bidi` `Dir` covers it.
