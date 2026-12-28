# Decisions

The rules this project follows, and why. Each rule says what is true now. When a rule changes, edit it in place: git history keeps the old version.

To add one: put it under its topic as `Rule. Why. (since YYYY-MM-DD)`.

## Product

- One source ships in two ways: the npm package `@inlaylab/ivorie`, and the CLI `ivorie`, which copies the source into an app. Users choose. (since 2026-10-23)
- The org Inlaylab owns the project (npm scope, repo `github.com/Inlaylab/ivorie`). The brand and the `iv` prefix are Ivorie. (since 2026-10-30)
- Look and behavior follow shadcn/ui (`github.com/shadcn-ui/ui`), read from a local sparse clone in `.ref/shadcn`. Keyboard and ARIA follow Radix. Where we differ, a rule here says so. (since 2026-10-23)
- New themes are our own design, chosen from what users ask for. They are never ports of another project's theme. (since 2026-11-16)
- The futuristic look (dark, shaders, glass, light) lives in effect parts and the Glass theme, not on the site. Other themes stay calm. (since 2026-12-14)

## Versions

- Build for the latest only: Angular 22 (`>=22.0.0 <23.0.0`), Tailwind `^4.0.0` (dev on 4.3), Vitest, zoneless. Raise the range per Angular major. Details: [COMPAT.md](COMPAT.md). (since 2026-10-23)
- Angular 23 is 3.0.0. The owner starts it when Angular 23 is out and the repo has 50 GitHub stars. Until then an app on Angular 23 cannot install Ivorie. It holds only Angular 23 and breaking changes; new features ship in 2.x. (since 2026-12-24)
- Angular 22 is the minimum. Code, CLI (`MIN_ANGULAR`, cdk pin) and tests assume it. Support for 21 and 20 is parked. (since 2026-11-06)
- Signals API only (`input()`, `model()`, `output()`), so there is no breaking change later. (since 2026-10-23)
- No `@angular/animations`: it is deprecated. Animations are CSS from `tw-animate-css`. (since 2026-10-23)
- Node 24 runs `tools/*.ts` directly with type stripping. No `tsx` or `ts-node`. (since 2026-10-23)

## Naming

- Selector `iv-x` or `[ivX]`, class `IvX` with no `Component`/`Directive` suffix, per the Angular style guide. (since 2026-10-23)
- Services keep a suffix only when the bare name clashes: `IvDialog`, `IvAlertDialog`, but `IvSidebarService`, `IvToastService`. (since 2026-10-23)
- Import arrays end in `_IMPORTS` (`IV_CARD_IMPORTS`); injection tokens do not (`IV_DIALOG_DATA`). (since 2026-10-23)
- Files drop `ui-`, `.component` and `.directive` (`button/button.ts`); `.service`, `.model` and `.spec` stay. (since 2026-10-23)
- `IV_*_IMPORTS` stay `as const`: the compiler needs the tuple type across entries (NG1010). NgModule apps spread them (`...IV_X_IMPORTS`). (since 2026-10-29)
- Renames go through one explicit word-boundary map, which `ivorie migrate` reuses. No ts-morph: names are unique and prefixed. (since 2026-10-23)

## Components

- Components carry shadcn's `cn-*` hook classes verbatim and layout only. Their look lives in theme CSS in `@layer components`, so user classes win. (since 2026-10-28)
- A card footer has `mt-auto`, which shadcn does not: cards of one height in a grid keep the footer at the bottom edge. (since 2026-12-26)
- Data parts (meter, gauge, stat, delta, tracker, bar list, sparkline) take their plain look from `tools/styles/parts.css`, so every theme can restyle them. (since 2026-11-23)
- Status colors are fixed: tracker ok/warn/error are green, orange and red in every theme, delta good is green, meter warn is amber. `--tracker-ok` is an opt-in override. (since 2026-11-25)
- Menus are solid. shadcn's `.cn-menu-translucent` stays empty. Glass is the exception: its menus are glass, with the blur on the menu box. (since 2026-11-04)
- Carousel uses CSS scroll-snap, not embla: no dependency, native touch and wheel, plain SSR. No loop or autoplay. The gutter sits after each slide (`-mr-4` / `pr-4`), so a snapped slide shows in full. (since 2026-11-02, gutter 2026-12-11)
- Data table is five standalone features (`ivFilter`, `ivSort`, `ivPagination`, `ivRowSelection`, `ivColumnVisibility`), rows in and rows out, with `manual` for server mode. `ivDataTable` is an optional bundle. (since 2026-11-05)
- Charts are SVG parts on `d3-scale` + `d3-shape`, on the shadcn/Recharts model. The chart entry stays under 48 kB gzipped (about 47 kB today, with heatmap, scatter and funnel). A chart config `icon` is any Angular component, so the entry has no icon dependency. (since 2026-11-11)
- Effects are opt-in parts. One small WebGL helper in `projects/ui/core/` serves the shader parts; no graphics dependency. The server renders a still frame, so a page works without WebGL. An effect entry is 3 kB gzipped or less; `background` may take 4.5 kB, because it holds eight drawings. (since 2026-12-13)
- Code blocks ship no highlighter. `provideIvHighlighter(fn)` returns tokens, not HTML: Ivorie renders them as text, so a highlighter can't inject markup and no `bypassSecurityTrust` is needed. (since 2026-12-07)
- `prompt-input` uses the AI SDKs' status names (`ready`, `submitted`, `streaming`, `error`), so an app passes its chat status straight through. It emits `{ text, files }` and clears itself; sending is the app's job. (since 2026-12-07)
- `response` takes a Markdown function that returns HTML, not tokens, and binds it with `[innerHTML]` so Angular's sanitizer always runs. Ivorie ships no parser: the app picks one and its size. (since 2026-12-07)
- `tree` and `toolbar` are built on Angular Aria, an optional peer, so only apps that add them install it. Aria needs the same `cdk` release. (since 2026-12-11)
- Long data tables use their own fixed-height windowing, not `cdk` virtual scroll, which fights native table layout. (since 2026-12-11)
- No `avatar-group` entry: the group, count and presence badge already ship in `avatar`. (since 2026-12-11)
- No `direction` entry: `Dir` from `@angular/cdk/bidi` covers it. (since 2026-12-10)

## Icons

- Components draw icons with `<svg ivIcon>` and Lucide shapes copied into the library. `@lucide/angular` is one 10.7 MB file that `ng serve` loads whole. (since 2026-11-02)
- `IvIcon` uses static attribute bindings and no effects: faster, and the same markup on server and client. (since 2026-11-04)
- Each `icons/<lib>` entry holds only the component icons. Apps draw their own icons with `<ng-icon>`; `ivorie migrate icons` renames them between libraries. Components keep `<svg ivIcon>` because `ng-icon` host styles beat Tailwind `size-*`. (since 2026-11-04)

## Themes

- One concept: theme. A theme is a CSS file (`theme-<name>.css`, `.theme-<name>`) plus its own defaults: accent, base color, fonts, radius and dials. Users change any default. (since 2026-11-23)
- 2.0 removed the 1.5 names. `RETIRED_THEMES` (`projects/cli/src/preset.ts`) maps each renamed or removed theme to its replacement: old share codes decode through it and `ivorie migrate` uses it. (since 2026-12-11)
- The default theme is Nacre with the blue accent and Atkinson Hyperlegible Next, for `ivorie init`, the three templates, the playground and demos in the docs. It is also the look of the site, so every picture and demo belongs to one brand. Slate moved from zinc and blue to mist and teal, so no two themes start on the same accent. Saffron stays an accent anyone can pick. No theme starts on violet. (since 2026-12-18)
- The site is Night: a black field on Home's close, and on its first screen in dark mode (white in light, so the white window does not sit on black), white pages between, one blue accent (`#2563EB`) for the chosen item. Home has one live product shot, the hero window: the showcase, a few main parts of the wall in one grid, under a bar of the eight themes (since 2026-12-22). The full wall lives in the playground. Other UI libraries show one composed shot, and none lets the visitor theme the home page. The window follows the site mode, never scrolls, and fades into the black at its foot, with one faint blue light behind it. (since 2026-12-18)
- Eight themes, all our own: nacre, slate, frame, glass, bento, clay, mono and tint. There are no shadcn themes: people who want those looks have shadcn. Nova and maia are synced only as bases (`tools/styles/base/`). (since 2026-12-13)
- Any two themes differ in at least two of these: surface, edge, chosen item, hero, data marks and type. Color does not count. (since 2026-11-20)
- Themes derive from pure shadcn nova or maia with `tools/styles/derive.ts`. `tools/styles/sync.ts` refreshes those two bases. Generated theme files are never edited by hand. (since 2026-12-13)
- Every radius token scales from `--radius`, and the scale is re-declared on every theme element so a `--radius` set below `:root` reaches it. Radius options follow shadcn: `default`, `none`, `small`, `medium`, `large`; no `full`, which would round cards into pills. (since 2026-11-09)
- Theme colors that vary go through CSS variables (`--calendar-*`, `--tracker-ok`), so themes recolor without `!important`. (since 2026-11-23)
- Accents are shadcn's 17 and our `saffron`, merged in shadcn's order: base color, accent, chart colors, menu accent, radius. (since 2026-11-13)
- Every theme, light and dark, names its focus ring, field edge and track (`--<theme>-focus`, `-edge`, `-track`; Slate's are `--graphite-*`) and draws with them. Each is 3:1 on page and pane for every base color and accent, the ring at its weakest 50% alpha. A theme keeps its material: Bento's and Clay's wells keep their fill and gain a rim. `contrast.test.ts` checks it, because axe does not test non-text contrast. (since 2026-12-17)
- Error text is 4.5:1 on every page and pane: the themes darken shadcn's light `--destructive` a little (`derive.ts`). (since 2026-12-18)
- Charts have two palettes, both from the chart color (the accent by default). `--chart-series-1` to `5` are stored per base and accent color: the first is the color itself at 3:1, the other four are picked by `tools/registry/chart-series.ts` to stay apart under color-blind simulation, 3:1 on every theme's page. Themes never set them, so a new accent recolors every chart (since 2026-12-18). Every series in the docs, blocks and templates uses them. `--chart-1` to `5` stay shadcn's one-hue ramp from the accent, for steps of one value: its light steps are under 3:1 for every accent, so it cannot carry a series. (since 2026-12-17)
- An accent too light to show on white (lime, yellow, saffron) marks state and never fills the main button. The main button is ink. (since 2026-12-17)
- Parts keep shadcn's text sizes, 12px included. The 14px floor is for the site only. (since 2026-12-17)
- A thumbnail on the site leads to the live part and never replaces it. No photographs on the site or in the packages: a ground or a picture is drawn by our own `background`. The grounds behind the theme previews are stills of it (`apps/docs/src/backdrops/`, `tools/docs/backdrops.ts`). (since 2026-12-14)

## Dials

- Dials tune a theme without changing what makes it distinct. Every theme takes density, contrast and motion. Some also take panels, rim, shadow, blur and ambient. A dial that a theme does not take is dropped with a note. (since 2026-11-19)
- Density sets `--spacing` on `:root`, so it scales all of the app's Tailwind spacing. The default theme leaves it at `default`. (since 2026-11-26)
- High contrast reaches muted text through `--iv-muted-keep`, because themes declare `--muted-foreground` on every element. (since 2026-11-26)
- The switch track is sized in spacing units, so density scales track and thumb together. (since 2026-11-23)

## Presets and share codes

- A look is data, shared as `ivp1_<base64url JSON>`. There is no `ivp2_`: new fields are optional keys left out at their default, so every old code stays valid. (since 2026-10-28)
- The `ivp1_` JSON keys never change; only the codec maps them (wire `style` is the theme, wire `theme` the accent). (since 2026-11-23)
- `components.json` keeps the whole look as `preset` when the user set a dial. `apply <theme>` carries those dials; a theme's own dial defaults are not saved. (since 2026-11-26)
- Preset fonts are `@fontsource-variable/<name>` packages. The CLI installs them. The playground loads them from jsdelivr in the browser only, except fonts the site self-hosts (Atkinson Hyperlegible Next, Science Gothic, Geist, Geist Mono). `npm run check` stays offline. (since 2026-11-02)

## CLI and registry

- The registry is shadcn registry JSON with universal items. `npx shadcn add` is not supported: items name their dependencies (`core`), and shadcn looks bare names up in its own registry. The build rewrites `@inlaylab/ivorie/<name>` imports to `../<name>/public-api`. (since 2026-10-27)
- The CLI has no runtime dependencies. Tests run the TS source on Node 24; npm gets JS from `tsc`. (since 2026-10-28)
- The CLI uses its bundled registry. `--registry <url>` points at the hosted copy (`/r/`). (since 2026-10-28)
- `ivorie mcp` is the MCP server. Its SDK (`@modelcontextprotocol/server`) is bundled into `dist/cli/mcp.js` with esbuild, with the license texts, so the CLI keeps no runtime dependencies. We do not write the protocol ourselves: two versions are in use. (since 2026-11-30)
- The MCP `add_components` tool writes files and never installs or overwrites. It returns the install command. npm output on stdout would break the protocol, and the user sees the command before it runs. (since 2026-11-30)
- The registry ships the docs as plain Markdown (`docs/<name>.md`), so agents read the docs of the version they use. The site's `llms.txt` and `docs/<page>.md` come from the same build. (since 2026-11-30)
- `init` owns only the marked section in `AGENTS.md`. It never edits `CLAUDE.md`. (since 2026-11-30)
- `add` reads the workspace, not one app, so it works with several apps. It checks the workspace before it writes. (since 2026-11-30)
- The prefix rewrite is four regexes (`iv-x`, `ivX`, `IvX`, `IV_`); the `iv` prefix is unique. (since 2026-10-28)
- Blocks are self-contained app source with no code shared between blocks. `add` rewrites imports per file and renames icons to the app's library. (since 2026-11-05)
- `init` and `apply` change only Ivorie's own theme names (registry themes and aliases). An app's `theme-dark` class or `theme-overrides.css` import stays. (since 2026-11-26)
- `add` warns when the app's theme file lacks the rules a data part needs, instead of shipping fallback colors in the component. (since 2026-11-26)
- A template is a workspace project in `templates/<name>/` that imports from `@inlaylab/ivorie/*`, so the gates build and test it. `ivorie create` writes the project files itself, then copies the parts in with `init` and `add`: the app depends on no Ivorie package. Its gate is a first-load JS budget (in `tools/check.ts`) and an axe run in a browser, not Lighthouse. Landing's budget is 115 kB, not the 90 kB first planned: Angular, its router and hydration take about 105 kB of it. (since 2026-12-13)

## Docs site

- `apps/docs` is the docs and the playground, with SSR from day one, to find SSR bugs early. (since 2026-10-23)
- Content is markdown compiled at build time (marked + shiki). Its HTML is trusted because it is build output from repo files. (since 2026-10-28)
- Demos are one-file default-export components. They feed the docs pages and the SSR route `/all`. (since 2026-10-28)
- The site deploys as a static prerender. `/all` renders only on the Node server, for the SSR smoke. (since 2026-10-28)
- The site's look is Night (see Themes), dark first. The rules are in [DESIGN.md](DESIGN.md). Its tokens are set on `.docs-shell` in `styles.css`, never in generated files. Preview pages, themed stages and doc demos keep the real theme. (since 2026-12-14)
- The site has its own fonts: Aspekta for headings (700) and text (400, 700), one family (Syne and Manrope until 2026-12-22: Syne's wide shapes fought the plain product-hero look), Atkinson Hyperlegible Mono for code. Self-hosted from `@fontsource-variable`. Previews keep the Nacre theme's fonts; Geist stays only for theme previews. Clash Display and Satoshi were the first pick, but the ITF Free Font License forbids putting them in a public repository, so we use OFL fonts. (since 2026-12-18)
- Site drawings are inline-SVG components in `apps/docs/src/app/ui/line-art/`: theme tokens only, a finished drawing under reduced motion. No icon or animation library. (since 2026-11-27)
- The docs side nav and its page list load after the first paint (`@defer (hydrate on idle)` with incremental hydration). The server still renders them. This keeps the first load under budget. (since 2026-11-27)
- The playground preview is a same-origin iframe (`/preview/:kind/:name`) with its own look. Look changes arrive by `postMessage`, dark mode by the `storage` event. (since 2026-11-04)
- A block or a template opens in a tab of its own at `/view/:kind/:name`: one bar with the theme choices, then the screen in a frame, so the bar covers nothing. A template demo is a separate build on the same origin and knows nothing of the site. The site puts the theme on its `<body>`, so the template people copy has no demo code. (since 2026-12-14)
- Copied commands pin the CLI minor (`npx ivorie@2.0`), or the exact version for a prerelease. A copied command then runs the version its page describes. (since 2026-11-26)
- The Release workflow deploys the site after npm publish, not a push to `main`, so a visitor never reads about a version that npm lacks. A docs fix deploys by hand with the Docs workflow. (since 2026-12-24)
- The site is at `ivorie.inlaylab.dev`, on GitHub Pages, with Cloudflare for DNS only. GitHub redirects the old `inlaylab.github.io/ivorie` links, so search engines keep one site. (since 2026-12-24)
- `styles.pack.css` is generated from `styles.css`, so the pack smoke builds the real site. (since 2026-11-26)
- Home motion is made of Ivorie's own parts: the hero window tours the eight themes once, a new theme sweeps in, the border beam marks the picked one, and the counts roll up. The site then shows what the library does, and one still moment read as quiet next to other libraries. Each plays once or answers a person, stops off screen, and shows finished under reduced motion. Gradient text, glow and fade-up entrances stay banned. Drawings that mean nothing are gone from Home. The headline has two tones: "Angular" in the accent, the middle quiet. (since 2026-12-22)

## Testing

- Unit specs run on jsdom with Vitest and mock layout sizes. No Vitest browser mode, no Playwright for unit specs. (since 2026-10-27)
- The SSR smoke uses `playwright-core` with system Chrome (`SMOKE_BROWSER`), with no browser download. (since 2026-10-28)
- `npm run check` runs every gate offline and prints pass or fail per gate. (since 2026-10-28)
- CI tests the newest Tailwind on main and weekly, not on pull requests. (since 2026-12-16)
- Every entry has a gzipped size budget in `tools/size/budgets.json`, about 15% over its size when set; the `size` gate fails above it or when an entry has none. A raise is a choice made on purpose, not a fix for a red gate. (since 2026-12-07)
- Animated number's budget is 2.3 kB, up from 2 kB: the roll writes each digit in the number's own numbering system (Arabic-Indic and others), not only 0 to 9. (since 2026-12-22)
- Toast's budget is 5.2 kB, up from 3 kB: the 2.0 stack (measured heights, an action, pause on hover and focus), then swipe to dismiss, the loading variant, `promise()`, position and focus return. Cutting back means dropping one of those. (since 2026-12-22)
- The docs first load is budgeted gzipped, as visitors download it: the `size-docs` gate sums the scripts and stylesheets the prerendered home page loads, under 285 kB. Raw bytes overstate CSS: the site's theme copy repeats its scope on every selector and grows with each part, yet compresses about tenfold. Angular's raw `initial` budget (1200 kB) stays as a backstop. (since 2026-12-07)
- Overlays leave with `animate.leave` and one `iv-leave` keyframe in `theme.css`; dialog, drawer and sheet keep their own close. Collapsible and accordion keep the grid-row height transition: `interpolate-size` works in fewer browsers. (since 2026-12-08)
- The docs draw icons with `@ng-icons`, like the blocks and the CLI: one icon system. `@lucide/angular` is gone; the `lucide` package stays for the `ivIcon` demo. (since 2026-12-07)

## Process and release

- SemVer with one shared version. A feature is a minor, a fix a patch, a break a major. (since 2026-11-02)
- Branches `feat/`, `fix/`, `chore/` plus a short name. Conventional Commits. Tag `vX.Y.Z` on `main` after each release. (since 2026-11-02)
- One release is one commit: `<type>: release X.Y.Z — <summary>`. No commits between tasks. (since 2026-11-09)
- Changesets bumps both packages and writes the CHANGELOGs. It finds them through `lerna.json`; npm workspaces would link `@inlaylab/ivorie` to the source and break `smoke:pack`. (since 2026-11-02)
- Releases follow user benefit: features first, small releases sooner. The owner can override the semver rule (1.5.1 shipped two themes in a patch). (since 2026-11-03)
- Each release gets one fresh review of the whole change before it ships. A fix that changes what users see goes in before the release. (since 2026-11-20)
- 2.0.0 ships the finished 1.8 work, the data, effects, marketing and template work, and every breaking change, on Angular 22. `ivorie migrate` moves an app in one run. (since 2026-12-10)
- No prereleases on npm. `npm run smoke:pack` and a fresh `ng new` app installed from the packed tarball test each release before publish. (since 2026-12-07)
- After 2.0.0, 1.7.x fixes ship from `release/1.x` (made from `v1.7.0`) for three months. (since 2026-12-10)
- Dependabot, not Renovate: it is built into GitHub. Angular majors are ignored there and done with `ng update`. (since 2026-10-28)
