# Roadmap

What comes next for Ivorie. Updated 2026-12-21. Shipped work is in the [CHANGELOG](CHANGELOG.md). Project rules are in [CLAUDE.md](CLAUDE.md) and [DECISIONS](docs/DECISIONS.md).

## Status

npm has 1.7.0. 2.0.0 is built, on the `release/v2.0.0` branch as one commit. Milestone 8 (below) adds four items from the 2.1.0 outline to it, plus the playground bar and the Home hero work (2.0-75 to 2.0-81). All are built; 2.0-72 is next. Then the exit gate runs again and the release commit is made again.

`[user]` OK the push (a force-push: the branch on GitHub has the earlier release commit), the PR, the tag and the npm publish. Then follow [LAUNCH](docs/LAUNCH.md).

Open before the tag:

- Carousel and animated number with Windows animation effects on: the slide moves and the number counts. Both follow reduced motion, and this machine had it on, so neither moved in review.
- The packed tarball in a fresh `ng new` app on Linux. Windows is covered by `npm run smoke:cli`.
- Lighthouse performance of the templates on a quiet machine. See the exit gate below.

## 2.0.0

App templates, AI and data parts, effects, product site blocks, eight own themes, a new site, and every breaking change. It stays on Angular 22. It also holds the work first planned as 1.8.0, which was never published.

Totals: 125 parts, 104 blocks, 3 templates, 8 themes. Built in milestones 1 to 7d (2.0-1 to 2.0-63): breaking changes and `ivorie migrate`, Nacre and Frame, effects, data parts, charts and agent views, app and product site blocks, the Dashboard and Landing templates, the site, and two review rounds (contrast in every theme, then the UI review of 2026-12-21). The CHANGELOG lists what each one shipped.

Exit gate: `npm run check`, `npm run smoke:pack` and `npm run smoke:cli` pass, and a fresh `ng new` app works from the packed tarball on Windows and Linux. Templates: Lighthouse mobile performance 95 or more, accessibility 100, layout shift under 0.05.

Lighthouse on 2026-12-14, mobile, three runs each: accessibility is 100 and layout shift 0.02 or less on all three templates. Performance is 65 to 91, so it misses the gate. First paint is under 1.1 s; the time goes to Angular starting and hydrating. The machine was busy (an empty page scored 94), so measure again on a quiet one.

Known issue: `smoke-ssr` can time out on a busy machine, for example right after the docs build. Run it again on its own.

### Milestone 8: from the 2.1.0 outline (tasks, wait for OK)

None of these break an app. Each task: a failing spec first, then the code, then its check.

- [x] **2.0-64 Animated number rolls.** A new input `animation: 'count' | 'roll'`, default `'count'`. With `roll`, each digit is a column of 0 to 9 that slides to its value with a CSS transition. The parts come from `Intl.NumberFormat.formatToParts`, so signs, groups, decimals, currency and compact units stay plain text. The server renders the final number. Reduced motion shows the number with no slide. The screen reader text is the same as before. Demo and docs.
- [x] **2.0-65 Mono font slot.** Tailwind already sets `--font-mono` (the system mono stack). The preset gets `fontMono` (default `system`, left out of the share code, so old codes stay valid). The CLI takes any font name, like `fontHeading`; the playground lists only mono fonts. The CLI gets `--font-mono`, `components.json` gets `fontMono`, and the look writes `--font-mono` and installs its font. The playground gets a "Mono font" picker. Three more mono fonts: Fira Code, Source Code Pro and Roboto Mono (`@fontsource-variable`). The mono theme takes Geist Mono. Docs: theming and CLI pages.
- [x] **2.0-66 `ivorie mcp init --client <claude|cursor|vscode|codex|opencode>`.** It writes the project config the MCP page shows (`.mcp.json`, `.cursor/mcp.json`, `.vscode/mcp.json`, `.codex/config.toml`, `opencode.json`). It merges into a file that is there and keeps its other servers. It changes nothing when `ivorie` is already set. Without `--client` it asks, or with `--yes` it stops with the list. The MCP page shows the command first.
- [x] **2.0-67 `llms-full.txt`.** The docs build writes the plain Markdown of every page (guides, components, charts) into one file next to `llms.txt`. `llms.txt` links to it.
- [x] **2.0-68 Toast `position`.** `top-left`, `top-center`, `top-right`, `bottom-left`, `bottom-center`, `bottom-right` (default). Set by `provideIvToast({ position })` or `<iv-toast-container position>`. A top stack grows down.
- [x] **2.0-69 Toast `loading` and `promise()`.** `loading(message)` shows a spinner and stays until it is changed or closed. `promise(p, { loading, success, error })` shows the loading toast, then the same toast becomes success or error. Each can be text or a function of the result. Both return the id. `update(id, …)` changes an open toast.
- [x] **2.0-70 Swipe to dismiss.** Dragging a toast toward its edge (right for right positions, left for left, down or up for center) moves it with the pointer. Past 45 px, or with a fast flick, it closes. Shorter drags snap back. A drag pauses the timer. Touch, pen and mouse.
- [x] **2.0-71 Focus returns.** When the toast that has focus closes (action, close button or timer), focus goes back to the element that had it before focus entered the toaster, if that element is still in the page.
- [x] **2.0-73 Playground locks.** Each playground choice gets a lock: theme, base color, accent, chart color, menu highlight, radius, the three fonts and each dial (tint, panels, blur and the rest). Shuffle changes only what is unlocked, and now shuffles the dials too, within what the theme takes. Locks live in the page only, not in the share code or URL.
- [x] **2.0-74 Playground full width and Focus.** The playground uses the whole window: header and theme tiles stay, the rail keeps its width, the preview fills the rest. The wall's gap and padding grow with the preview (about 16 px on a phone to 32 px wide), and a fourth column comes only when a card stays about 300 px wide. A Focus button (key F) hides the header, theme tiles and rail; Esc or the button brings them back. Layout only, no browser fullscreen.
- [x] **2.0-75 Playground bar.** Shuffle and Copy link sit on the playground bar, not in the More menu. More keeps Keyboard shortcuts.
- [x] **2.0-76 Home hero themes.** A bar on the hero window holds the eight themes; the picked one has the border beam. A new theme sweeps in from the left. When the hero comes into view, it tours every theme once, 2.5 s each, with a line that fills under the shown one. Any action in the hero, Pause, a hidden tab or scrolling away stops it; it never starts under reduced motion. The bar links to the playground with the shown look. The bar's code loads when the page is idle, so Home's first load stays under budget.
- [x] **2.0-77 Angular first.** "Angular" in the headline is set in the accent blue, and the line under it starts "For Angular 22: signals, zoneless, SSR."
- [x] **2.0-78 Facts you can check.** Each fact under the hero links to what it counts (the license to GitHub). The four counts roll up once with the animated number.
- [x] **2.0-80 Two-tone headline.** "Angular" in the accent, "UI your agent" quiet, the end in the text color. A dark-field hero with chips was tried and taken back: the hero, the window under it and the facts section stay as before.
- [x] **2.0-81 Aspekta and a plain code stage.** Headings and text use Aspekta (OFL), one family in place of Syne and Manrope, with an Arial fallback sized to it. The code example shows its demo on the plain page, with no ground or card. The site opens in dark mode unless light is saved.
- [x] **2.0-79 No empty drawings.** The hero rings and the four Home backdrops (rosette, lattice, contours, rings) are gone, with their CSS and files. DESIGN.md's motion rule and DECISIONS.md say why.
- [ ] **2.0-72 Release again.** CHANGELOG 2.0.0 and the docs changelog list the new items. The thumbnails are rebuilt (a theme changed). Exit gate: `npm run check`, `npm run smoke:pack`, `npm run smoke:cli`. The release commit is made again. This rewrites the branch's one commit, so ask first.

## 2.1.0 (outline)

Minor: new options and parts, no breaking change. Tasks are written out and OK'd before the build. Toast, animated number, the mono font slot and the AI tools moved to 2.0.0 (milestone 8).

- **Carousel:** dots and an API (`select`, `scrollTo`, current index), as shadcn exposes from Embla. Optional autoplay that stops on hover, focus and reduced motion.
- **CLI:** an interactive picker for `ivorie add`, and third-party registries.

## 3.0.0 (outline)

Major: Angular 23, due about June 2027. The `angular-next` CI job warns early. Tasks are written out and OK'd before the build.

- `ng update` to Angular 23. Raise the peer range to `^23`, and drop 22. See [COMPAT](docs/COMPAT.md).
- Replace any API Angular 23 deprecates, and take its stable successors (the zoneless, signal forms and `@angular/aria` APIs as they leave preview).
- `ivorie migrate` moves a 2.x app to 3.0, tested on a 2.x fixture app. A "Migrate to 3.0" page shows each change.
- Collect the breaking changes that wait for a major here, so 2.x stays compatible.

## Backlog

Not scheduled. Issues from users decide what moves up.

- **AI tools:** a CLI guide example for apps that do not use Lucide; block docs that mix import bases; the import line for a top-level `path`; chart page names in the MCP tool description; an npm variant of the `AGENTS.md` section; a note when `CLAUDE.md` is a link to `AGENTS.md`; bundled versions in `THIRD-PARTY-LICENSES.txt`; stronger tests for the SDK import and the `soon` rule.
- **Site:** versioned docs. On a slow first load, the menu's docs nav can arrive late, side nav links reload the page before hydration, and the Themes page toolbar loses its styles for a moment while Angular hydrates (layout shift 0.03). The docs first-load bundle is 1.17 MB against a 1 MB budget warning.
- **Build:** the optional `@angular/build:library` builder in place of ng-packagr.
