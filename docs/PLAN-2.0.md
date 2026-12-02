# Plan 2.0

The detail behind the 2.0.0 tasks in [ROADMAP.md](../ROADMAP.md#200). The roadmap holds the task list and its status. This file holds the why, the specs, the effort and the risks. Written 2026-12-02.

## Goal

2.0 makes Ivorie enough to build a whole product: about 114 components, about 96 blocks in 39 categories, and 3 templates. It stays fast, accessible, SSR safe and calm to look at.

| Measure | 1.7 | 2.0.0 exit gate |
|---|---|---|
| Components (entry point + docs page) | 61 | ≥ 100 (plan: 114) |
| Blocks | 25 in 7 categories | ≥ 90 in ≥ 25 categories (plan: 96 in 39) |
| Templates | 0 | 3: Dashboard, AI chat, Landing |
| Own themes | 7 | 10 (Inlay, Frame, Pearl) |
| Template Lighthouse, mobile | — | performance ≥ 95; accessibility, best practices and SEO 100; CLS < 0.05 |
| Size | chart entry only | a gzipped budget for every entry; each effect ≤ 3 kB |
| Responsive | spec per block | screenshots at 375, 768 and 1280 px, light and dark, for every block and main demo |

## Versions: the `next` train

Confirmed 2026-12-02.

- Each phase is one branch and one PR into `main`, as now. Each publishes `2.0.0-next.N` under the npm tag `next`. `latest` stays on 1.7.x until 2.0.0.
- Changesets pre mode makes the numbers: `npx changeset pre enter next` once in phase A, `npx changeset pre exit` in phase G. The release commit rule stays: one commit per release.
- 1.x fixes go on a `release/1.x` branch made from `v1.7.0`, and ship as 1.7.x from there with the `latest` tag.
- The site deploys from `main`, so it shows 2.0 docs during the train. Copied commands already pin the exact prerelease. The header says "2.0 preview" until 2.0.0.
- Each phase can ship alone. If the train runs late, cut the (P1) items first, then the stretch template.

## Design rules

### Blend, do not copy

Each new part or block starts from at least three references: shadcn, ReUI, Magic UI, Aceternity, cult-ui, shadcnblocks, AI Elements, and real products (Linear, Vercel, Stripe, Notion, Raycast, Figma, Cal.com, Claude, ChatGPT). Write down the job they share and the best detail of each. Then design our own part, in our tokens and our words.

- Never copy markup, class lists, copy text, illustrations or layouts from paid sources (shadcnblocks, shadcn.io Pro, Aceternity Pro, cult-ui Pro).
- shadcn is the exception, as now: its parts are the base and we port them closely.
- When we port MIT code (Magic UI, ReUI), credit it in `THIRD-PARTY-LICENSES.txt`.
- Phase A adds "Design an Ivorie-only part" to CONVENTIONS.md with this method and the checklist below.

### Calm, not loud

Aurora and brutal were removed in 1.x: their fixed hues, ink borders and offset shadows ignored the base color, the accent and the radius. 2.0 turns that lesson into rules for every theme, effect and block:

1. Every tone is mixed from tokens: base color, accent, radius and the dials still apply. No fixed hues.
2. No gradient on text or across a surface. No glow halos. No colored shadows. No ink borders or offset shadows. Blur only in Glass.
3. The accent is for actions, focus and selection. It does not wash the page (Tint owns that look).
4. One idea per theme, said in four rules or fewer at the top of its file, as the own themes do now.
5. Motion is small and quick: 120 to 240 ms, `transform` and `opacity` only. Effects never loop near reading text unless the user starts them.
6. Block copy is plain and specific, about one made-up product across all blocks. No "Supercharge your workflow", no emoji headings, no fake 3D.
7. Illustrations use the line-art system (`apps/docs/src/app/ui/line-art/`): theme tokens, 1 to 1.25 strokes.

### Build rules

- **One look system.** Ivorie-only parts take their plain look from tokens in `tools/styles/parts.css`, as the data parts do now. A theme overrides only what makes it distinct. Without this, ~53 parts × 10 themes is ~530 rule sets to keep.
- **Forms.** Every new control works with signal forms (`[formField]`), reactive and template forms, and `ivField` (label, description, error). Its spec covers disabled, read-only and invalid states.
- **No new runtime dependency** unless the gain is large and DECISIONS.md says so. Drag and drop and virtual scroll come from `@angular/cdk`, which is already a peer.
- **Angular Aria** (`@angular/aria`, stable in 22) for the new tree, toolbar and grid widgets. It becomes a peer, which only a major can add. Existing parts stay on cdk.
- **Effects** are CSS first. The server renders the final frame. They pause off screen and under `prefers-reduced-motion`.
- **Blocks** lay out with container queries (`@container`), so a block fits its slot, not only the window.
- **Overlays stay on cdk overlay.** CSS anchor positioning is still partial in Safari 26 and Firefox. Look again for 3.0.

## Breaking changes for users

`ivorie migrate` handles each item marked *auto*. The migration page in the docs lists every item.

| Change | Who it hits | How to move |
|---|---|---|
| Legacy themes removed: vega, maia, rhea, lyra | Apps on those themes | *auto*: migrate suggests the closest: vega → nova, maia → luma, rhea → luma (compact density), lyra → mira |
| 1.5 names removed: `style-<name>.css`, `.style-<name>`, `graphite` | Apps still on the 1.5 names | *auto*: rewrites imports and classes (`graphite` → `slate`) |
| CLI flags removed: `--preset`, `--style`, `--theme <accent>` | Scripts calling the CLI | Use `--theme <name>` and `--accent <color>` |
| Old `components.json` keys | Apps made before 1.6 | *auto*: rewrites the keys. Share codes still decode: the codec keeps the 1.5 keys |
| Carousel gutter after each slide (`-mr-4` / `pr-4`) | Apps that set their own gutter | *auto* for the default classes; custom gutters move by hand |
| `@angular/aria` peer | Everyone | `ivorie init` and `ivorie add` install it; package users run `npm i @angular/aria` |
| Input and output renames from the API audit (list made in phase A) | Apps using renamed inputs | *auto*: each rename has a migrate rule |
| Overlays animate on close | Everyone (look only) | Nothing. Reduced motion closes at once |
| New theme rules for the new parts | Apps that copied theme CSS with the CLI | Run `ivorie apply <theme>` again. `ivorie add` already warns when the theme file is older than the parts rules |

No change: Angular 22, Node 24, Tailwind 4, the selector and class prefixes, entry point paths.

## Effort

Unit: one dev-day is one focused day of a developer working with Claude Code, at the pace 1.x was built (61 components, 25 blocks, 12 themes, site, CLI and MCP server in about six weeks). Sizes: S 0.25, M 0.5, L 1, XL 2 days. Each size includes the spec with axe, docs page and demos, registry entry, theme hooks and review. Confidence ±25%; the schedule adds 20% for slack.

| Phase | Ships | Components | Blocks | Dev-days |
|---|---|---|---|---|
| A | `next.0` foundation and breaking changes | +1 | — | 17.5 |
| B | `next.1` forms | +11 | +13 | 13.25 |
| C | `next.2` data and productivity | +15 | +14 | 19 |
| D | `next.3` AI | +17 | +7 | 13.5 |
| E | `next.4` effects, typography, themes, marketing | +9 | +25 | 16 |
| F | `next.5` templates (release candidate) | — | +12 | 16 |
| G | `2.0.0` harden and release | — | — | 7.5 |
| **Total** | | **+53 → 114** | **+71 → 96** | **103** (123 with 20% slack) |

Stretch: the Docs template, +2.5 days, only if F is on time.

### Schedule

Starts after 1.7.0 is on npm. The weeks include the 20% slack, not holidays.

| | One developer | Two developers (B with C, D with E in parallel) |
|---|---|---|
| A | weeks 1–4 | weeks 1–4 |
| B | weeks 5–7 | weeks 5–9 (with C) |
| C | weeks 8–12 | |
| D | weeks 13–15 | weeks 10–13 (with E) |
| E | weeks 16–19 | |
| F | weeks 20–22 | weeks 14–17 |
| G | weeks 23–25 | weeks 18–19 |
| **2.0.0** | about 25 weeks: June 2027 | about 19 weeks: late April or early May 2027 |

Angular 23 is due about June 2027. With one developer it can land during phase G; with two, 2.0.0 ships before it. Two developers is the better plan.

## Phase A — foundation and breaking changes

| # | Task | Changes | Days |
|---|---|---|---|
| A1 | Release train | `release/1.x` branch; `.changeset/` pre mode; `.github/workflows/release.yml` picks the dist-tag from the version; "2.0 preview" note in `apps/docs/src/app/shell/`; rules in DECISIONS.md and DEPLOY.md | 0.5 |
| A2 | Remove legacy themes and 1.5 names | `projects/ui/styles/` (`style-*.css`, four `theme-*.css`); `tools/registry/themes.ts`; `projects/cli/src/` (`preset.ts`, `look.ts`, `theme.ts`, `config.ts`, `commands/init.ts`, `apply.ts`); docs theming page and playground. Keep maia and nova as sync sources: bento and clay are `@base maia` | 1 |
| A3 | Carousel gutter after each slide | `projects/ui/carousel/`, its docs, blocks that use it | 0.25 |
| A4 | `ivorie migrate` for 2.0 | `projects/cli/src/commands/migrate.ts` (today it moves `ui-*` code) learns the 2.0 rules; `tools/rename/v2-map.json`; a 1.7 fixture app under `projects/cli/test/fixtures/` | 1.5 |
| A5 | API audit | `tools/structure/api-audit.ts` lists every input, output and model of the 61 entries; fix drift in `open`, `value`, `size`, `variant`, `side`, `align`, `orientation`, `disabled`; each rename goes into `v2-map.json` | 1.5 |
| A6 | Parts base look | `tools/styles/parts.css` takes the base look of every Ivorie-only part; `tools/styles/coverage.test.ts` tells shadcn hooks from parts hooks; derive and sync emit both | 1.5 |
| A7 | Motion | Spike first (0.5): does `animate.leave` run when cdk overlay detaches? If not, the overlay helper in `projects/ui/core/` waits for `animationend`, as `sheet` does. Then: `--iv-duration-*` and `--iv-ease-*` in `theme.css`, driven by the motion dial; close animations for dialog, alert dialog, drawer, popover, hover card, tooltip, menus, select, combobox, command and toast; accordion and collapsible height with `interpolate-size` | 2 |
| A8 | `hotkeys` (new entry) | `IvHotkeys` service, `ivHotkey` directive (`mod+k`, sequences like `g i`, scopes, off in text inputs), `IvShortcuts` dialog; `iv-kbd` shows ⌘ or Ctrl | 1 |
| A9 | `@angular/aria` peer | `projects/ui/package.json`, `docs/COMPAT.md`, `projects/cli/src/install.ts`, registry dependencies, module smoke | 0.5 |
| A10 | `size` gate | `tools/size/entries.ts` and `tools/size/budgets.json` replace `tools/size/chart.ts`; `tools/check.ts` | 0.5 |
| A11 | `vr` gate | `tools/vr/`: Playwright over the `/preview/` pages at 375, 768 and 1280 px, light and dark. About 600 images: too big for git. CI keeps the accepted set as an artifact of the last `main` run; locally it compares to `.vr/` (gitignored) | 1.5 |
| A12 | Docs at scale | First the budget: drop `@lucide/angular` from the docs with the `<ng-icon>` CSS shim (1). Then search: an index built by `tools/docs/build.ts`, a ⌘K dialog on `iv-command` that loads on first open (1.5). Nav groups from a `group:` front-matter key: Forms, Data, Overlays, Navigation, Feedback, Layout, AI, Effects (0.5). Blocks gallery with category filter (1) | 4 |
| A13 | Registry and CLI | `meta.category` and `meta.tags` on every block; `tools/registry/build.ts`, `items.ts`; new `projects/cli/src/commands/list.ts` and `diff.ts`; `src/mcp.ts` searches by category and tag | 1.5 |
| A14 | Design method | "Design an Ivorie-only part" in CONVENTIONS.md: the blend method and the calm rules | 0.25 |

Exit gate: `npm run check` green with the new gates, `npm run smoke:pack` green, `ivorie migrate` passes on the fixture. Publish `2.0.0-next.0` (ask first).

## Phase B — forms

| Component | What | Blend of | Size |
|---|---|---|---|
| `date-picker` | Single date and range; presets ("Last 7 days"); two months on wide screens; typed entry | shadcn, Linear, Stripe | L |
| `time-field` | Segmented hour and minute; 12 or 24 h by locale; arrow keys step | React Aria, ReUI | M |
| `number-field` | Steppers; `Intl` format and parse; min, max, step; wheel off by default | ReUI, Stripe | M |
| `tags-input` | Chips; paste splits on comma and newline; Backspace edits the last chip; max; validation | ReUI, Linear labels | M |
| `password-input` | Show or hide; a rule list with a strength meter (no zxcvbn) | Clerk, Supabase | S |
| `file-upload` | Dropzone; file list; progress as an input; image previews; type and size checks. No upload code: the app sends the file | ReUI, Vercel, Aceternity | L |
| `color-picker` | Area, hue and alpha; hex and oklch fields; swatches; EyeDropper when the browser has it | Figma, cult-ui | XL |
| `rating` | Stars or any icon; half steps; read-only | ReUI | S |
| `stepper` | Horizontal or vertical; linear or free; each step's validity comes from the form | ReUI, Stripe onboarding | M |
| `editable` | Inline edit: Enter saves, Escape cancels, blur saves | Linear, Notion | S |
| `mention` (P1) | `@` and `/` triggers in a textarea, with a listbox | Notion, Slack, AI prompts | L |

Blocks (13):

- **Auth** (4): forgot password, verify code, two-factor, magic link.
- **Onboarding** (2): step wizard, welcome checklist.
- **Settings** (7): profile, security, notifications, appearance, billing, team members, API keys.

Effort: components 7.75, blocks 5.5 → 13.25 days.

## Phase C — data and productivity

| Component | What | Blend of | Size |
|---|---|---|---|
| `filters` | Filter bar: field, operator and value chips; add, edit and clear; saved views | Linear, Notion, ReUI | XL |
| `kanban` | Columns and cards on cdk drag-drop; keyboard moves; a live region announces each move | Linear, ReUI | L |
| `sortable` | Sortable list and grid on cdk drag-drop; keyboard moves | ReUI | M |
| `tree` | On Angular Aria: expand, select, type-ahead, lazy children | VS Code, ReUI | L |
| `timeline` | Vertical or horizontal events; activity feed | GitHub, ReUI | S |
| `avatar-group` | Stack with overflow count and presence dot | Figma, Linear | S |
| `status` | Dot and label: online, busy, degraded, down | Vercel, status pages | S |
| `copy-button` | Copies, shows done, announces it | Vercel, Stripe | S |
| `description-list` | Key and value rows for detail pages | Stripe | S |
| `banner` | Page-wide notice; dismissible; the app keeps the dismissal | Vercel, GitHub | S |
| `toolbar` | On Angular Aria; roving focus; groups | Radix, Figma | M |
| `action-bar` | Floating bar for selected rows: count, actions, clear | Linear, Notion | M |
| `tour` | Step-by-step coach marks; one step at a time; focus moves to each step | Product onboarding | L |
| `scroll-spy` | Table of contents that follows the scroll | Docs sites | S |
| `event-calendar` (P1) | Month, week and day views with events | Cal.com, Google Calendar | XL |

Also:

- **Data table:** virtual rows (cdk virtual scroll), column resize, column pin, sticky header. Four new features beside the five there are now (XL+, 2 days).
- **Charts:** a calendar heatmap (M).

Blocks (14):

- **Tables** (3): users with filters and the action bar; invoices; logs with virtual rows.
- **Kanban** (1): board.
- **Calendar** (1): month view.
- **Inbox** (2): list and detail; notification popover.
- **Files** (1): tree and grid.
- **Activity** (1): feed.
- **Detail** (1): project page with a description list, timeline and tabs.
- **Command** (1): global palette.
- **Errors** (3): 404, 500, empty project.

Effort: components 9.5, data table 2, heatmap 0.5, blocks 7 → 19 days.

## Phase D — AI

shadcn shipped chat parts in June 2026 and AI Elements in October 2026. We port its parts closely and build the rest from its patterns.

| Component | What | Size |
|---|---|---|
| `message`, `bubble`, `attachment`, `marker`, `message-scroller`, `questionnaire`, `trace`, `code-block` | shadcn ports | 8 × M |
| `prompt-input` | Grows with `field-sizing: content`; attachments by paste and drop; model picker slot; submit and stop; Enter sends, Shift+Enter breaks | L |
| `response` | Renders streamed Markdown through `provideIvMarkdown(fn)`; closes open fences and emphasis while text streams, so the page does not jump; Angular sanitizes the HTML | XL |
| `reasoning` | Collapsible thinking with its duration | S |
| `tool` | A tool call: name, status, input, output, approve or deny | M |
| `sources` | Source list and inline citation on hover card | M |
| `suggestions` | Prompt chips | S |
| `context-meter` | Tokens used of the window, on `meter` | S |
| `model-picker` | Model list with search, on `combobox` | M |
| `shimmer` | Text shimmer for "thinking" states; still under reduced motion | S |

Rules:

- **No AI SDK dependency.** Parts take plain data. One typed message shape (`role`, `parts[]`: text, reasoning, tool call, source, file) covers the common SDKs. Adapters are docs recipes: `fetch` with server-sent events, and the AI SDK UI message stream.
- **Code:** `code-block` gets its highlighter from `provideIvHighlighter(fn)`. The docs show Shiki. It also shows terminal output, logs and diffs.
- **Scrolling:** `message-scroller` sticks to the bottom while text streams, stops when the user scrolls up, and offers "Jump to latest".

Blocks (7):

- **Chat** (2): empty state; thread.
- **Chat with artifact** (1): a side panel for a document or code.
- **Prompt** (1): centered composer with suggestion chips.
- **Answer** (1): an answer with its sources.
- **Agent** (1): plan, trace, tool calls and approvals.
- **AI settings** (1): models, keys and usage.

Effort: components 9.5, blocks 3.5, recipes 0.5 → 13.5 days.

## Phase E — effects, typography, themes, marketing

### Components (9)

| Component | What | Size |
|---|---|---|
| `typography` | shadcn: `ivProse` and heading directives | M |
| `marquee` | Logo and quote rows; pauses on hover, focus and reduced motion | S |
| `animated-number` | Counts to a value with `Intl` format; final value on the server | S |
| `text-reveal` | Word or letter stagger; also for streamed text | M |
| `reveal` | Enter on scroll with `animation-timeline: view()`; IntersectionObserver where that is missing | M |
| `pattern` | Dot, grid and line backgrounds with a fade mask; hairline weight | S |
| `progressive-blur` | Soft edge where content scrolls under a bar | S |
| `connector` | An SVG line between two elements, for integration and workflow diagrams; still by default, an optional moving dash | M |
| `device-frame` | Browser, phone and laptop frames for screenshots | S |

Cut on purpose, because they read as noise: border beams, spotlight glows, gradient meshes, grain, particles, meteors, 3D tilt.

### Themes (3)

Each is one material that blends ideas the own themes already have. Each follows base color, accent, radius and the dials, passes `contrast.test.ts` and `shapes.test.ts` light and dark, and is tested with two base colors and two accents.

**Inlay — paper and ink.** The site's own look, as a theme.
1. The page is warm paper; panes are sheets one step lighter, edged with a hairline. No shadow.
2. Structure is drawn with rules: section dividers are hairlines, the hero card has `+` marks at its corners.
3. The accent is a single spot ink: primary action, focus and selection only. With no accent, the ink is the foreground.
4. Headings take the heading font slot.

Defaults: stone, no accent, Instrument Sans with Instrument Serif headings, small radius. Dials: density, contrast, motion. Blends: the site's Inlay rails, Sera's type, Mono's hairlines.

**Frame — lines as structure.** For dense pro tools.
1. Panes join edge to edge and are split by hairlines, like an editor's panels. Cards are open boxes with one hairline, no shadow.
2. Fields and tracks are wells, a step darker than their pane.
3. The chosen item has a 2 px accent rail on its leading edge, not a fill.
4. Compact by default.

Defaults: neutral, blue, Geist, small radius, compact density. Dials: density, contrast, motion, rim. Blends: Slate's wells, Mono's hairlines, Mira's density.

**Pearl — depth by shadow.** Bright, crisp and quiet.
1. Panes are clean sheets that float on two soft shadows (contact and ambient), mixed from the foreground. No borders on panes; fields keep a crisp hairline.
2. One depth scale: raised < overlay < modal. Each step is a larger, softer shadow.
3. In dark, shadows vanish, so depth becomes lighter panes: each step is one tone lighter.
4. Large radius, roomy spacing.

Defaults: zinc, indigo, Manrope, large radius. Dials: density, contrast, motion, shadow. Blends: Bento's float shadow, Glass's depth scale, Nova's layout.

Effort: 2 days each, with playground presets, docs and screenshots.

### Marketing blocks (25)

| Category | Count |
|---|---|
| navbar | 3 |
| hero | 5 |
| logos | 2 |
| features (2 bento) | 4 |
| stats | 2 |
| testimonials | 3 |
| pricing (1 with a comparison table) | 3 |
| faq | 1 |
| cta | 2 |

Effort: components 3.25, themes 6, blocks 6.25, screenshots for the new themes 0.5 → 16 days.

## Phase F — templates

A template is a full Angular 22 app: SSR, zoneless, Tailwind 4, the CLI's AGENTS.md section, a theme switcher and dark mode. Mock data sits behind one service interface, so an app swaps in its own API by changing one file.

| # | Task | Days |
|---|---|---|
| F1 | `ivorie create <dir> --template <name>`: writes the app from the registry and installs it. Templates live in `templates/<name>/` as workspace projects. New gates build each one, run the SSR smoke over every route and axe, and check a Lighthouse budget | 3 |
| F2 | **Dashboard**: sidebar shell, overview, customers table with filters and the action bar, kanban, calendar, inbox, settings (profile, billing, team, API keys), auth pages, ⌘K. Default theme Frame | 4 |
| F3 | **AI chat**: thread list, composer with attachments and a model picker, streaming answers with reasoning, tools and sources, artifact panel. A mock stream by default; an SSE adapter recipe for a real backend. Default theme Pearl | 3 |
| F4 | **Landing**: hero, logos, features, pricing, testimonials, FAQ, blog (Markdown at build), changelog, contact, waitlist, legal. Fully prerendered. Default theme Inlay | 2.5 |
| F5 | Blocks taken from the templates (12): blog list, blog post, changelog, contact 2, team 2, integrations, waitlist, footer 3 | 3 |
| F6 | A docs page per template: screenshots, live demo, the create command | 0.5 |
| Stretch | **Docs**: Markdown pages, side nav, table of contents, search, code blocks | 2.5 |

First-load JavaScript budgets (gzipped; set firmly after the first build): Landing 90 kB, AI chat 170 kB, Dashboard 180 kB.

## Phase G — harden and release

| # | Task | Days |
|---|---|---|
| G1 | One fresh review of the whole 2.0 change (PLAN rule 6) | 2 |
| G2 | Accessibility: axe in every spec, plus a keyboard walk through every new interactive part | 2 |
| G3 | `vr` across all 10 own themes and the 4 classic ones, for the main demos | 1 |
| G4 | Docs: "What's new in 2.0" and the migration page | 1.5 |
| G5 | Update the launch drafts in LAUNCH.md | 0.5 |
| G6 | `npx changeset pre exit`, release commit, PR, tag `v2.0.0`, publish to `latest` (ask first) | 0.5 |

Exit gate: the targets table at the top, `npm run check`, `npm run smoke:pack`, `npm run smoke:cli` and the migrate fixture all green. Show the output.

## Not in 2.0

- Rich text editor: a project of its own. Later, as a Tiptap recipe.
- Phone input: country metadata costs about 100 kB.
- Gantt, maps, image cropper, video player: heavy, and few apps need them.
- WebGL globe, 3D cards, particles, glow effects: weight, GPU cost, weak accessibility, and they fail the calm rules.
- An animation library: CSS and `animate.enter` / `animate.leave` cover what we need.
- Commerce blocks (product grid, cart, checkout): a later minor.

## Risks

| Risk | What we do |
|---|---|
| Scope: 53 components, 71 blocks, 3 templates, 3 themes | Each phase ships alone. Cut (P1) items, then the stretch template |
| A theme ignores base, accent or radius (the Aurora failure) | Calm rules, plus tests with two base colors and two accents per theme |
| Theme cost: rules × themes | The parts base look (A6) |
| Docs first load: 903 of 910 kB | A12 fixes it before any new page |
| `animate.leave` does not fire on cdk overlay detach | The A7 spike decides; the fallback is the `animationend` wait that `sheet` uses |
| CI time grows with ~53 specs and the screenshot gate | If `npm run check` takes more than 15 minutes, shard `test-ui` and `vr` |
| Angular 23 (about June 2027) during the train | It lands in whichever phase is open, as now. Two developers finish 2.0 before it |
| Prerelease docs on `main` confuse 1.x users | "2.0 preview" note; commands pin the exact version; 1.x fixes ship from `release/1.x` |
