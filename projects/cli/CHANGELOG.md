# ivorie

## 2.0.0

### Major Changes

- Removed the flags `--preset`, `--style` and `--theme <accent>`, and the 1.5 keys in `components.json`. Use `--theme <name>` and `--accent <accent>`. A custom registry built with 1.5 or older no longer loads.
- `ivorie migrate` moves a 1.x app to 2.0: `components.json`, theme imports and classes, the carousel gap and one renamed input. `--dry-run` lists the files.

### New commands

- `ivorie create` also makes `--template dashboard` and `--template landing`.
- `ivorie mcp init --client <claude|cursor|vscode|codex|opencode>` writes the MCP server into the AI tool's project config. It keeps the servers already there and changes nothing when `ivorie` is in it.
- `ivorie init --font-mono <name>` sets the code font (`system` by default).
- `ivorie list` shows the components and blocks you can add, by type, category or tag. `ivorie diff` compares your copies with the registry.
- New blocks: `forgot-password-01`, `verify-01`, `two-factor-01`, `magic-link-01`, `onboarding-01`, `onboarding-02` and `settings-01` to `settings-07`.
- `ivorie create <dir> --template ai-chat` writes a standalone Angular 22 app with the Slate theme, copies the parts it uses and installs it. `--skip-install` leaves `npm install` to you. It refuses a folder that is not empty.

### Blocks

- Links in blocks use `routerLink`: the app needs `provideRouter`. In-page links set a `fragment`, and placeholders stay on the page. A plain `href="#x"` loaded the home page on any other route.

### Agent support

- `ivorie init` writes an Ivorie skill for coding agents. `ivorie mcp` searches blocks by category and tag.

### Minor Changes

- Chat parts, ported from shadcn/ui: `message`, `bubble`, `attachment`, `marker`, `message-scroller`, `questionnaire`, `trace` and `code-block`. The message scroller follows new messages, holds a new question at the top while its answer streams, and keeps your place when older messages load. The questionnaire asks one question at a time on a native form. Code blocks take your highlighter through `provideIvHighlighter`, which returns tokens, not HTML.

  New `prompt-input`: a field that grows, attachments by paste, drop or picker, a slot for a model or mode picker, and Send that turns into Stop while a reply streams. Enter sends; Shift+Enter starts a new line. The icon sets gain `arrow-up` and `paperclip`.

  New `response`: a model's Markdown reply. Bring a parser with `provideIvMarkdown`; Angular sanitizes its HTML. While streaming, `closeMarkdown` closes open fences and marks so the reply does not jump. Without a parser it shows plain text.

  New blocks: `chat-01`, a new chat with starter prompts, and `chat-02`, a chat thread that streams a reply. A new guide, "Connect a model", streams replies with `fetch` or the AI SDK.

  A horizontal attachment now gets its theme's minimum width; a base `min-w-0` used to override it.

- `text-*` classes now color `<ng-icon>`. `theme.css`, and the styles file `ivorie init` and `ivorie apply` write, start with `@layer ng-icon;`, so ng-icon's own color layer sits below Tailwind's utilities. Muted icons in the blocks (sidebar, dashboard) now show muted.

- `ivorie init --force` with another theme puts the new theme and font imports in place of the old ones. Both themes used to load.

## 1.7.0

### Minor Changes

- AI-ready. `ivorie mcp` is an MCP server: AI tools list components, read their docs in your app's imports and prefix, and add them. `ivorie init` adds an Ivorie section to `AGENTS.md`. The docs site publishes `llms.txt` and every page as Markdown. `ivorie add` works in a workspace with several apps, and refuses registry paths outside the app. `init` and `apply` leave files that are not UTF-8 alone. Built and tested with Angular 22.3 and Signal Forms.

## 1.6.0

### Minor Changes

- New default theme: Slate (zinc with the blue accent, Geist, small radius). `ivorie init` starts on it. Density stays default: the density dial sets `--spacing` on `:root`, so it scales all of your app's Tailwind spacing, not only Ivorie parts. Glass keeps violet as its own default.
- Graphite is renamed Slate. `graphite` keeps working until 2.0: `theme-graphite.css`, `style-graphite.css`, `class="theme-graphite"`, `--theme graphite` and share codes that say graphite all give slate.
- Package: `@inlaylab/ivorie/styles/theme-slate.css` and `style-slate.css`.
- Docs: a new site look running on the default theme, no glow or blur; the site follows your OS light or dark setting. New guides: Introduction, Forms, Server rendering and Accessibility. A changelog page replaces the roadmap page (`/roadmap` redirects). Theme tiles show real parts. The playground puts Copy init command first.

- Themes are the one concept. `styles/theme-<name>.css` and `class="theme-<name>"` replace `style-<name>`; `ivorie init --theme <name|code>` and `--accent <color>` replace `--preset`, `--style` and `--theme <accent>`; `components.json` uses `theme` and `accent`. The old names keep working until 2.0, with a note, and `ivorie apply` moves an app to the new ones. Old `ivp1_` codes are unchanged.

  The switch now scales with the density dial: on compact themes (Mira, Graphite) the checked thumb reached only part of the track.

- Rich parts: `iv-meter` (tick-bar meter with two labels), `iv-gauge` (radial or capsule segments; the ring shows its range at both ends), `iv-stat` (icon chip, label, value, description), `iv-delta` (up/down change, `invert` for lower-is-better), `iv-tracker` (green, amber and red status bars with tooltips), `iv-bar-list` (ranked bars) and `svg[ivSparkline]`. Every theme styles them. New component icons: `arrow-down`, `copy`.

  Fixes: vertical tabs in Glass no longer turn into an ellipse; calendar day colors come from CSS variables, so themes recolor them; the data-table footer fits a phone; grouped buttons in Glass and Bento have matching ends.

  Pre-publish fixes: `init` and `apply` change only Ivorie's own theme classes and imports; `components.json` keeps the dials you set (`preset`); `ivorie add` warns when your theme file predates the rich parts; high contrast darkens muted text in own themes; toasts pause while hovered or focused; the data-table footer keeps the page size on a phone; a select with a leading chip keeps its value next to it.

  Blocks: `stats-01` (a KPI row of stat cards with delta and sparkline), `usage-01` (plan usage with meters and an upgrade action) and `status-01` (a status page with a tracker per service, an uptime gauge and incidents). 25 blocks in total.

## 1.5.2

### Patch Changes

- Outline and secondary buttons differ in glass, graphite and bento: outline has a visible border, secondary is a soft primary tint with no ring. Glass field borders are stronger. In glass, graphite, bento, mono and tint, the input inside an input group stays transparent, so combobox borders show. The command input's search icon has spacing. Blocks use the Ivorie brand: dashboard-01 to 04 show the Ivorie mark and name, and the demo user in dashboards and sidebar-07 and sidebar-08 is Ivorie.

## 1.5.1

### Patch Changes

- Sidebar: menu buttons no longer shrink their children while collapsed to icons, so `<ng-icon>` icons, team logos and avatars keep their size instead of clipping.
- `--style graphite` and `--style tint`: two new styles in the registry.

## 1.5.0

### Minor Changes

- Charts (`@inlaylab/ivorie/chart`): line, area, bar, pie and donut, radar and radial charts, with tooltip, legend and keyboard support. Four dashboard blocks.
- Accent colors (17, from shadcn) with colored charts: preset fields and CLI flags `theme`, `chartColor`, `menuAccent`. New styles lyra, mira and sera; aurora and brutal removed. Glass reworked as neutral glass with edges drawn with light.

## 1.4.1

### Patch Changes

- Radius and font follow the pick in every style. The radius scale (`--radius-sm` to `--radius-4xl`) is now re-declared on every `style-*` element, so a `--radius` set below `:root` (a preview, a style class) reaches every component. Mono no longer forces radius 0 and the mono font: like every style it takes `--radius`, `--font-sans` and `--font-heading` from the theme. To keep the old Mono look, pick a mono font and radius none.

## 1.4.0

### Minor Changes

- c638813: Blocks: 19 ready-made login, sign-up, sidebar and dashboard pages, wired with reactive forms and typed outputs. Add one with `ivorie add login-01`; imports and icons follow your app. The sidebar gains `a[ivSidebarMenuButton]` and `button[ivSidebarMenuButton]` for router links and menu triggers.
- 7d4ac1f: New data table: sort, pagination, filter, row selection and column visibility. Use one feature or all, in the browser or on your server.
- 15bb87e: Five new styles: glass, brutal, aurora, bento and mono. `ivorie init --style glass` and `ivorie apply` accept them. The playground previews each look in an isolated frame, with a desktop, tablet and mobile width toggle.

## 1.3.0

### Minor Changes

- 513aca1: Icon libraries. Components draw Lucide by default; `provideIvIcons(COMPONENT_ICONS)` from `@inlaylab/ivorie/icons/{tabler,phosphor,hugeicons,remix}` switches them. The CLI preset gains `iconLibrary` (`init --icon-library`, `apply`), and `ivorie migrate icons --from <lib> --to <lib>` renames your own `@ng-icons` icons.

  The default style is now nova (was maia). `npx ivorie init` with no preset and `apply default` give nova. Old share codes keep their style.

## 1.2.0

### Minor Changes

- cfc5b54: Presets for the whole look. 7 base colors (neutral, stone, zinc, mauve, olive, mist, taupe), 26 fonts, a heading font and 5 radius options. `ivorie init` applies font, heading font and radius (new flags `--font`, `--font-heading`, `--radius`). New command `ivorie apply <preset|ivp1_…>` changes the look of an existing app. Card, dialog and alert dialog titles use the heading font (`.cn-font-heading`, `--font-heading`). Make a preset in the new docs playground.

### Patch Changes

- adae7b5: Every radius token now follows `--radius`, as in shadcn/ui: `--radius-sm` to `--radius-4xl` are 0.6x to 2.6x of it. Before, `rounded-2xl`, `rounded-3xl` and `rounded-4xl` (used by the luma, maia and rhea styles) kept Tailwind's fixed sizes, so a smaller radius, even `none`, still left those corners round. At the default radius, `sm`, `md`, `lg` and `xl` are unchanged; `2xl` to `4xl` move to shadcn's current values.

## 1.1.0

### Minor Changes

- 2e9daa1: 17 new components: aspect-ratio, empty, kbd, native-select, toggle, toggle-group, slider, popover, sheet, context-menu, menubar, navigation-menu, command, input-otp, resizable, drawer, carousel.

  Fixes: avatar resets on a new `src`; `data-variant` / `data-size` survive `null`; select marks touched on blur; combobox uses the list's `id` as the only listbox id (the input's `listboxId` input is removed) and clears its text when the parent resets the value; tooltip and hover card add no document listeners; truncate tooltip sets its real `data-side`; accordion animates open and close; tabs ids no longer collide; select picker does not save into a disabled control. Dialog close reason `'drag'` (drawer).

  Faster dev reloads: components draw their icons with the new `IvIcon` (`@inlaylab/ivorie/icon`, Lucide shapes) instead of `@lucide/angular`, which dev servers load whole (~14 MB). `@lucide/angular` is no longer a peer dependency, and `ivorie init` no longer installs it. `IvIcon` also draws any icon from the plain `lucide` package: `<svg [ivIcon]="House">`.
