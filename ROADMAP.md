# Roadmap

What comes next for Ivorie. Updated 2026-12-14. Shipped work is in the [CHANGELOG](CHANGELOG.md). Project rules are in [CLAUDE.md](CLAUDE.md) and [DECISIONS](docs/DECISIONS.md).

## Status

npm has 1.7.0. The next release is 2.0.0, on the `release/v2.0.0` branch as one commit. All of its parts are built: milestones 0 to 7b below.

`[user]` Next: OK the push, the PR, the tag and the npm publish. Then follow [LAUNCH](docs/LAUNCH.md).

Open before the tag:

- The packed tarball in a fresh `ng new` app on Linux. Windows is covered by `npm run smoke:cli`.
- Lighthouse performance of the templates on a quiet machine. See milestone 8.

2.0.0 also holds the work first planned as 1.8.0. 1.8.0 was never published.

## 2.0.0

App templates, AI and data parts, effects, product site blocks, eight own themes, a new site, and every breaking change. It stays on Angular 22.

Totals: 125 parts, 104 blocks, 3 templates, 8 themes.

### 1. Breaking changes and `ivorie migrate`

- [x] 2.0-1 Remove the themes vega, maia, rhea and lyra. Maia stays as a base file, because Bento and Clay build on it.
- [x] 2.0-2 Remove the 1.5 names and flags: `style-<name>.css`, `.style-<name>`, `graphite`, `--preset`, `--style`, `--theme <accent>` and the old `components.json` keys. Share codes still decode.
- [x] 2.0-3 Carousel: the gap sits after each slide (`-mr-4` / `pr-4`), so a snapped slide shows in full.
- [x] 2.0-4 API audit (`tools/structure/api-audit.ts` lists every input, output and model). One name changed: `IvSelectPicker` takes `aria-label`, not `ariaLabel`.
- [x] 2.0-5 `ivorie migrate` moves a 1.x app to 2.0. It is tested on a 1.x fixture app.
- [x] 2.0-6 Migration page with every breaking change, before and after.

### 2. First look

- [x] 2.0-7 Nacre theme.
- [x] 2.0-8 One WebGL helper in `projects/ui/core/`. It handles resize, off screen, hidden tab, reduced motion and no WebGL.
- [x] 2.0-9 `light-field`: a surface lit by the pointer, colored from tokens.
- [x] 2.0-10 A dark home page. Replaced in 2.0-34.

### 3. Effects and typography

Each effect is 3 kB gzipped or less. `background` is 4.5 kB or less.

- [x] 2.0-11 `typography`, `marquee`, `animated-number`, `text-reveal`, `reveal`, `pattern`, `progressive-blur`, `connector` and `device-frame`.
- [x] 2.0-12 `background` (first built as `particle-field`), `tilt-card`, `spotlight` and `border-beam`.

### 4. Data parts

- [x] 2.0-13 `filters`, `kanban`, `sortable`, `tree`, `timeline`, `status` and `copy-button`.
- [x] 2.0-14 `description-list`, `banner`, `toolbar`, `action-bar`, `tour`, `scroll-spy`, `hotkeys` and `event-calendar`.
- [x] 2.0-15 `@angular/aria` as an optional peer, for `tree` and `toolbar`.
- [x] 2.0-16 Data table: virtual rows, column resize, pinned columns and a sticky header. Chart: calendar heatmap with a cohort grid.
- [x] 2.0-17 Frame theme.

### 4b. Charts and agent views

- [x] 2.0-18 Charts: scatter with bubble size, funnel, and bars with a line on a second axis.
- [x] 2.0-19 `flow`: a node graph with pan, zoom, drag, keyboard moves and a status on each node. Users cannot draw new edges.
- [x] 2.0-20 `trace-waterfall`, `voice-input` (the app turns the recording into text) and `json-viewer`.

### 5. App blocks and the Dashboard template

- [x] 2.0-21 Tables, board, calendar, inbox, files, activity, project, command palette and error blocks.
- [x] 2.0-22 AI usage and cost, agent runs, model compare, retention, billing and knowledge base blocks.
- [x] 2.0-23 Dashboard template on the Frame theme. First load is 180 kB or less.

### 6. Product site blocks and the Landing template

- [x] 2.0-24 27 marketing blocks: navbar, hero, logos, features, how it works, code example, stats, testimonials, pricing, FAQ, newsletter and call to action.
- [x] 2.0-25 12 page blocks: blog, changelog, contact, team, integrations, waitlist and footers.
- [x] 2.0-26 Landing template, fully prerendered. First load is 111 kB against a 115 kB gate. The first target was 90 kB, but Angular, its router and hydration take about 105 kB.

### 7. Site

- [x] 2.0-27 Docs, components, blocks, templates, changelog and playground share one look.
- [x] 2.0-30 Eight own themes, Nacre the default. The shadcn themes and Midnight are gone.
- [x] 2.0-31 Home leads with an agent that builds a real screen. Then agent setup, blocks, code and templates.
- [x] 2.0-32 Blocks and components show as pictures that lead to the live part.
- [x] 2.0-33 `background` has eight drawings. Docs pages open in Claude or ChatGPT.
- [x] 2.0-34 One editorial look in saffron, black and white, with its own fonts, light first. The rules are in [DESIGN](DESIGN.md). Components has a filter. The theme wall is on the Themes page.
- [x] 2.0-35 Nacre takes the site's look. Demos, blocks and pictures follow.
- [x] 2.0-36 Blocks and templates open in their own tab with a theme bar. The Themes page has the same bar.
- [x] 2.0-37 Home demos stand on our own drawings, a different one in each section. Docs pages fill the width. Buy Me a Coffee sits beside GitHub in the header.

### 8. Release

- [x] 2.0-28 Screenshots compared in every block, light and dark. Final review of the site from 375 to 2560 px.
- [x] 2.0-29 Counts, CHANGELOG, versions, README, LAUNCH, release image and release notes.

Exit gate: `npm run check`, `npm run smoke:pack` and `npm run smoke:cli` pass, and a fresh `ng new` app works from the packed tarball on Windows and Linux. Templates: Lighthouse mobile performance 95 or more, accessibility 100, layout shift under 0.05.

Lighthouse on 2026-12-14, mobile, three runs each: accessibility is 100 and layout shift 0.02 or less on all three templates. Performance is 65 to 91, so it misses the gate. First paint is under 1.1 s; the time goes to Angular starting and hydrating. The machine was busy (an empty page scored 94), so measure again on a quiet one.

Known issue: `smoke-ssr` can time out on a busy machine, for example right after the docs build. Run it again on its own.

## Later

- **3.0.0: Angular 23**, due about June 2027. The `angular-next` CI job warns early. When it ships: `ng update`, `npm run check`, then raise the peer range. See [COMPAT](docs/COMPAT.md).

## Backlog

Not scheduled. Issues from users decide what moves up.

- **AI tools:** a CLI guide example for apps that do not use Lucide; block docs that mix import bases; the import line for a top-level `path`; chart page names in the MCP tool description; an npm variant of the `AGENTS.md` section; a note when `CLAUDE.md` is a link to `AGENTS.md`; bundled versions in `THIRD-PARTY-LICENSES.txt`; stronger tests for the SDK import and the `soon` rule; `ivorie mcp init`; `llms-full.txt`.
- **CLI:** third-party registries and an interactive picker.
- **Themes:** a mono font slot (`--font-mono`) with a `fontMono` preset key, a CLI flag, a picker and more mono fonts.
- **Toast:** move focus somewhere useful after an action closes the toast. Today it drops to `<body>`.
- **Site:** versioned docs. On a slow first load, the menu's docs nav can arrive late, side nav links reload the page before hydration, and the Themes page toolbar loses its styles for a moment while Angular hydrates (layout shift 0.03).
- **Build:** the optional `@angular/build:library` builder in place of ng-packagr.
