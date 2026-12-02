# Roadmap

Upcoming releases and work not done yet. Shipped work lives in the [CHANGELOG](CHANGELOG.md) and git history. Updated 2026-12-02. The why: [PLAN](docs/PLAN.md). Rules: [CLAUDE.md](CLAUDE.md).

## Status

Latest on npm: 1.6.0. Next:

1. **1.7.0** is one commit on `feat/ai-ready`. Left, in order:
   1. `smoke-ssr` green. On 2026-11-30 it timed out on a different page in most runs, on a busy machine. Run it on a quiet one. If it still fails, compare Angular 22.2 and 22.3.
   2. PR into `main`, CI green, merge, tag `v1.7.0`.
   3. Publish both packages (ask first). Publish right after the merge: the site's `npx ivorie@1.7` and `ivorie@latest mcp` commands need it.
   4. In a fresh app, start `npx -y ivorie@latest mcp` from Claude Code, also on Windows. The `cmd /c` hint on the AI tools page is not tested with a real client.
2. `[user]` **2.0.0:** the plan is below, phases A to G. Confirm it and the five decisions at its end. Then start phase A.

Open items:

- `[user]` Trademark and company legal OK for the name, if still open.
- Post the launch drafts in [docs/LAUNCH.md](docs/LAUNCH.md).
- Tags: retarget the GitHub releases from the old tags `1.1.0` to `1.5.1` (no `v`) to their `v` tags, then delete the old tags.
- Watch: the docs first load is 903 kB of its 910 kB budget. The next large addition to it fails `build-docs`: trim it (see Backlog) or raise the budget on purpose.

## Releases

| Release | What | Status |
|---|---|---|
| 1.7.0 | AI-ready: AGENTS.md, llms.txt, MCP server | committed, not published |
| 2.0.0 | ~115 components, ~95 blocks, 3 templates, new themes; legacy themes and 1.5 aliases removed. Ships as `2.0.0-next.N` prereleases, phases A to G | planned, waiting for OK |

Order is by benefit to users: features first.

## 2.0.0

Plan written 2026-12-02. Waiting for an OK. Starts after 1.7.0 is on npm.

### Goal

2.0 makes Ivorie enough to build a whole product: about 115 components, about 95 blocks in 25 categories, and 3 templates (a 4th if time allows). It stays fast, accessible and SSR safe. Today: 61 components, 25 blocks in 7 categories, no templates.

Targets (the 2.0.0 exit gate checks them):

| Measure | 1.7 | 2.0 target |
|---|---|---|
| Components (entry point + docs page) | 61 | ≥ 100, plan is ~115 |
| Blocks | 25 in 7 categories | ≥ 90 in ≥ 25 categories |
| Templates | 0 | 3 (dashboard, AI chat, landing); docs site is a stretch |
| Template Lighthouse, mobile | — | performance ≥ 95, accessibility, best practices and SEO 100, CLS < 0.05 |
| Size | chart entry only | every entry has a gzipped budget; each effect ≤ 3 kB |
| Responsive | spec per block | screenshots at 375, 768 and 1280 px, light and dark, for every block and main demo |

### How we ship it: a prerelease train

A major with ~55 new components does not fit one PR. Each phase below is one branch and one PR into `main`, as now, but publishes `2.0.0-next.N` under the npm tag `next`. `latest` stays on 1.7 until 2.0.0.

- 1.x fixes go on a `release/1.x` branch made from `v1.7.0`. They ship as 1.7.x from there.
- The site deploys from `main`, so it shows 2.0 docs during the train. Copied commands already pin the exact prerelease. Add a "2.0 preview" note to the header until 2.0.0.
- Each phase can ship alone. If the train runs late, cut the items marked (P1) first.
- Rules that change go in DECISIONS.md and DEPLOY.md in phase A.

### Rules for all new work

- **shadcn first.** If shadcn has it (AI parts, typography), port shadcn. For the rest, follow Radix and WAI-ARIA keyboard rules.
- **Ideas, not code, from paid sources.** shadcnblocks, shadcn.io Pro, Aceternity Pro and cult-ui Pro are commercial: port the pattern, write our own markup and copy. When we port MIT code (Magic UI, ReUI, shadcn), credit it in `THIRD-PARTY-LICENSES.txt`.
- **One look system.** Ivorie-only parts take their plain look from tokens in `tools/styles/parts.css`, as data parts do now. A theme overrides only what makes it distinct. Without this, ~55 parts × 12 themes is ~660 rule sets to keep.
- **Forms.** Every new control supports signal forms (`[formField]`), reactive and template forms, and `ivField` (label, description, error). Disabled, read-only and invalid states are all in its spec.
- **No new runtime dependency** unless the gain is large and it is in DECISIONS.md. Drag and drop and virtual scroll come from `@angular/cdk`, which is already a peer.
- **Effects** are CSS first. The server renders the final frame. They pause off screen and under `prefers-reduced-motion`. They animate only `transform` and `opacity`.
- **Containers.** Blocks lay out with container queries (`@container`), so a block fits its slot, not only the window.

### Phase A — foundation and breaking changes (`2.0.0-next.0`)

1. Release train: `release/1.x` branch, `next` npm tag, a prerelease path in the Release workflow, and a preview note on the site. Write the rule in DECISIONS.md and DEPLOY.md.
2. Remove the legacy themes (vega, maia, rhea, lyra) and the 1.5 names: `style-<name>.css`, `.style-<name>`, `graphite`, `--preset`, `--style`, `--theme <accent>`, old `components.json` keys.
3. Carousel gutter after each slide (`-mr-4` / `pr-4`), so a snapped slide shows whole. It moved out of 1.6.0 because it breaks custom gutters.
4. `ivorie migrate`: a 1.x app to 2.0. It rewrites theme imports, `.style-*` classes and `components.json` keys from the rename map, and the input renames from step 5. Test it on a 1.7 fixture app.
5. API audit. List every input, output and model across the 61 entries (`open`, `value`, `size`, `variant`, `side`, `align`, `orientation`, `disabled`). Fix drift now: a major is the only time we can. Each rename gets a migrate rule.
6. Base look for Ivorie-only parts: move it into `parts.css` tokens. Teach `tools/styles/coverage.test.ts` which hooks come from shadcn and which from parts.
7. Motion tokens: `--iv-duration-*` and `--iv-ease-*`, driven by the motion dial. Enter and leave use Angular `animate.enter` / `animate.leave` and `@starting-style`. Height uses `interpolate-size` where the browser has it, and jumps where it does not. Reduced motion shows the end state.
8. Hotkeys: an `IvHotkeys` service and an `ivHotkey` directive (`mod+k`, sequences like `g i`, scopes, off inside text inputs). `IvShortcuts` is a dialog that lists the registered keys. `iv-kbd` shows ⌘ or Ctrl for the platform. SSR safe.
9. Angular Aria (stable in 22): use `@angular/aria` for the new tree, toolbar and grid widgets. It becomes a peer (`>=22.0.0 <23.0.0`), which only a major can add. Existing parts stay on cdk.
10. `size` gate: a gzipped budget per entry in `tools/size/budgets.json`. It replaces `size-chart`.
11. `vr` gate: Playwright screenshots of every block and main demo at 375, 768 and 1280 px, light and dark, default theme. Offline. This moves out of the Backlog.
12. Docs at scale. Fix the first-load budget first: drop `@lucide/angular` from the docs (Backlog item, needs the `<ng-icon>` CSS shim). Then add search (⌘K over pages, blocks and templates; the index is built at build time and loads on first open), component groups in the nav (Forms, Data, Overlays, Navigation, Feedback, Layout, AI, Effects), and a blocks gallery with a category filter.
13. Registry and CLI: blocks get `meta.category` and `meta.tags`. Add `ivorie list [--category <c>]` and `ivorie diff <name>`. The MCP server can search by category and tag.

Exit gate: `npm run check` green with the new gates, `smoke:pack` green, `ivorie migrate` passes on the fixture. Publish `next.0` (ask first).

### Phase B — forms (`2.0.0-next.1`)

Components (11):

| Name | What | From |
|---|---|---|
| `date-picker` | Single date and range, presets ("Last 7 days"), two months on wide screens | shadcn, Linear |
| `time-field` | Segmented hour and minute, 12 or 24 h by locale | ReUI, React Aria |
| `number-field` | Steppers, `Intl` format, min, max, step; wheel off by default | ReUI |
| `tags-input` | Chips; paste splits; Backspace edits the last chip; max and validation | ReUI |
| `password-input` | Show or hide, rule list with strength meter (no zxcvbn) | Clerk, Supabase |
| `file-upload` | Dropzone, file list, progress input, image previews, type and size checks. No upload code: the app sends the file | ReUI, Aceternity |
| `color-picker` | Area, hue, alpha, hex and oklch fields, swatches, EyeDropper when present | cult-ui, Figma |
| `rating` | Stars or custom icon, half steps, read-only | ReUI |
| `stepper` | Horizontal or vertical, linear or free, step validity from the form | ReUI |
| `editable` | Inline edit: Enter saves, Escape cancels | Linear, Notion |
| `mention` (P1) | `@` and `/` triggers in a textarea, with a listbox | Notion, AI prompts |

Blocks (13): auth — forgot password, verify code, two-factor, magic link (4); onboarding — step wizard, welcome checklist (2); settings — profile, security, notifications, appearance, billing, team members, API keys (7).

Exit gate: as phase A. Publish `next.1`.

### Phase C — data and productivity (`2.0.0-next.2`)

Components (15):

| Name | What | From |
|---|---|---|
| `filters` | Filter bar: field, operator, value chips; saved views | Linear, ReUI |
| `kanban` | Columns and cards on cdk drag-drop, keyboard moves, live region | ReUI, Linear |
| `sortable` | Sortable list and grid on cdk drag-drop, keyboard moves | ReUI |
| `tree` | Tree on Angular Aria: expand, select, type-ahead, lazy children | ReUI |
| `timeline` | Vertical or horizontal events, activity feed | ReUI |
| `avatar-group` | Stack with overflow count and presence dot | Figma, Linear |
| `status` | Dot plus label: online, busy, degraded, down | Vercel |
| `copy-button` | Copies, shows done, announces it | Vercel, Stripe |
| `description-list` | Key and value rows for detail pages | Stripe |
| `banner` | Page-wide notice, dismissible, persists dismissal through the app | Vercel |
| `toolbar` | Toolbar on Angular Aria, roving focus | Radix |
| `action-bar` | Floating bar for the selected rows: count, actions, clear | Linear, Notion |
| `tour` | Step-by-step coach marks for onboarding, focus trapped per step | Product onboarding |
| `scroll-spy` | Table of contents that follows the scroll | Docs sites |
| `event-calendar` (P1) | Month, week and day views with events | Cal.com |

Also: data table gains virtual rows (cdk virtual scroll), column resize, column pin and a sticky header, as new features beside the five there are now. The chart entry gains a calendar heatmap.

Blocks (14): tables — users with filters and the action bar, invoices, logs with virtual rows (3); kanban board (1); calendar month (1); inbox — list and detail, notification popover (2); file manager — tree and grid (1); activity feed (1); project detail — description list, timeline, tabs (1); command palette (1); states — 404, 500, empty project (3).

Exit gate: as phase A. Publish `next.2`.

### Phase D — AI (`2.0.0-next.3`)

shadcn shipped chat parts (June 2026) and AI Elements (October 2026). We port them, plus the parts its patterns need.

Components (17): `message`, `bubble`, `attachment`, `marker`, `message-scroller`, `questionnaire`, `trace`, `code-block` (shadcn); `prompt-input`, `reasoning`, `tool`, `sources` (with inline citation), `suggestions`, `context-meter`, `model-picker`, `response`, `shimmer`.

Design rules:

- **No AI SDK dependency.** Parts take plain data. One typed message shape (`role`, `parts[]`: text, reasoning, tool call, source, file) covers the common SDKs. Adapters are docs recipes: `fetch` with server-sent events, and the AI SDK UI message stream.
- **Markdown:** `iv-response` gets its renderer from `provideIvMarkdown(fn)`. It closes open fences and emphasis while text streams, so the page does not jump. Angular sanitizes the HTML.
- **Code:** `iv-code-block` gets its highlighter from `provideIvHighlighter(fn)`. The docs show Shiki. It also shows terminal output, logs and diffs, as shadcn's does.
- **Scrolling:** `iv-message-scroller` sticks to the bottom while text streams, stops when the user scrolls up, and shows "Jump to latest".
- **Prompt input:** grows with `field-sizing: content`, takes attachments by paste and drop, has a model picker, submit and stop, and Enter versus Shift+Enter.

Blocks (7): chat, as empty state and thread (2); chat with an artifact panel; prompt hero (centered composer with suggestion chips); answer with sources; agent run (plan, trace, tool calls, approvals); AI settings (models, keys, usage).

Exit gate: as phase A. Publish `next.3`.

### Phase E — effects, typography, themes, marketing (`2.0.0-next.4`)

Components (13): `typography` (shadcn: `ivProse` and heading directives); effects `marquee`, `animated-number`, `text-reveal` (word or letter stagger; also for streamed text), `border-beam`, `spotlight` (glow follows the pointer), `pattern` (dot, grid and line backgrounds with a fade mask), `gradient` (soft mesh background), `grain`, `progressive-blur`, `animated-beam` (an SVG line between two elements), `device-frame` (browser, phone, laptop), `reveal` (enter on scroll with `animation-timeline: view()`, IntersectionObserver where that is missing).

Themes: 3 new own themes. Proposal: **Paper** (editorial, serif headings, warm), **Neo** (neo-brutal: hard borders and offset shadows), **Aurora** (vivid soft gradients, for AI products). Also port any shadcn 2026 styles that Ivorie does not have yet (check `.ref/shadcn`).

Blocks (25, category `marketing`): navbar 3, hero 5, logos 2, features 4 (2 bento), stats 2, testimonials 3, pricing 3 (one with a comparison table), FAQ 1, CTA 2.

Exit gate: as phase A, plus `vr` baselines for the new themes. Publish `next.4`.

### Phase F — templates (`2.0.0-next.5`, release candidate)

A template is a full Angular 22 app: SSR, zoneless, Tailwind 4, the CLI's AGENTS.md section, a theme switcher, dark mode. Mock data sits behind a small service interface, so an app swaps in its own API by changing one file.

1. `ivorie create <dir> --template <name>`: writes the app from the registry and installs it. Templates live in `templates/<name>/` as workspace projects. `npm run check` builds each one, runs the SSR smoke over every route, axe, and a Lighthouse budget.
2. **Dashboard:** sidebar shell, overview, customers table with filters, kanban, calendar, inbox, settings (profile, billing, team, API keys), auth pages, ⌘K.
3. **AI chat:** thread list, composer with attachments and a model picker, streaming answers with reasoning, tools and sources, artifact panel. A mock stream by default; an SSE adapter recipe for a real backend.
4. **Landing:** hero, logos, features, pricing, testimonials, FAQ, blog (Markdown at build), changelog, contact, waitlist, legal. Fully prerendered.
5. Stretch: **Docs** — Markdown pages, side nav, table of contents, search, code blocks.
6. Blocks taken from the templates (12, category `marketing`): blog list, blog post, changelog, contact 2, team 2, integrations, waitlist, footer 3.
7. Docs: a page per template with screenshots, a live demo and the create command.

Exit gate: as phase A, plus the Lighthouse budgets on each template. Publish `next.5`.

### Phase G — harden and release (`2.0.0`)

1. One fresh review of the whole 2.0 change (PLAN rule 6).
2. Accessibility pass: axe in every spec, plus a keyboard walk through every new interactive part.
3. `vr` across all themes for the main demos.
4. Docs: "What's new in 2.0" page and a migration page (1.x to 2.0, with `ivorie migrate`).
5. Update the launch drafts in LAUNCH.md.
6. Release commit as usual (`npx changeset version`), PR, tag `v2.0.0`, publish to `latest` (ask first).

Exit gate (2.0.0): the targets table above, `npm run check`, `npm run smoke:pack`, `npm run smoke:cli` and the migrate fixture all green. Show the output.

### Count

| | Components | Blocks |
|---|---|---|
| Now | 61 | 25 |
| B forms | +11 | +13 |
| C data | +15 | +14 |
| D AI | +17 | +7 |
| E effects, typography | +13 | +25 |
| F templates | — | +12 |
| **2.0.0** | **117** (115 without P1) | **96** |

### Not in 2.0, and why

- Rich text editor: a project of its own. Later, as a Tiptap recipe.
- Phone input: country metadata costs about 100 kB.
- Gantt, maps, image cropper, video player: heavy, and few apps need them.
- WebGL globe, 3D cards, particles: weight, GPU cost, weak accessibility.
- CSS anchor positioning as the overlay engine: Safari 26 and Firefox support is still partial. Keep cdk overlay; look again for 3.0.
- An animation library dependency: CSS and `animate.enter` / `animate.leave` cover what we need.
- Commerce blocks (product grid, cart, checkout): a later minor.

### Risks

- **Scope.** ~56 components and ~71 blocks. Each phase ships alone; (P1) items go first if time runs short.
- **Theme cost.** Handled by the parts base look (phase A, step 6).
- **Docs first load** is 903 of 910 kB. Phase A, step 12 fixes it before any new page.
- **CI time** grows with ~56 specs and the screenshot gate. If `npm run check` passes 15 minutes, shard `test-ui` and `vr`.
- **Angular 23** (about June 2027) can land mid-train. It goes into whichever phase is open, as now.

### Decisions to confirm before phase A

Each goes into DECISIONS.md once confirmed.

1. Prerelease train on `main` with `release/1.x` for fixes, or ship 2.0.0 after phase A and the waves as 2.1 to 2.6.
2. `@angular/aria` as a new peer for tree, toolbar and grid.
3. Templates through `ivorie create` from the registry.
4. The three new themes (Paper, Neo, Aurora), or others.
5. The 4th template: docs site, or none.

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
