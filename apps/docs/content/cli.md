---
title: CLI
description: Copy components into your app with npx ivorie, shadcn/ui style.
section: guide
group: start
order: 3
---

The `ivorie` CLI copies component source into your app, so you own and edit it. It needs Angular 22 or newer and Node 22.22.3+ or 24.15+. See [Requirements](docs/installation#requirements). It has no runtime dependencies.

## init

Run it once in your Angular workspace:

```bash
npx ivorie init
```

It does this, and never overwrites a file you changed:

1. Writes `components.json`.
2. Writes `<path>/styles/theme.css` (your colors, fonts and dials) and the theme file, for example `theme-nacre.css`.
3. Copies `core` (`cn`, ids, positions, the Ivorie config).
4. Adds `@import` lines to your styles file: Tailwind, `tw-animate-css`, the theme's fonts, `theme.css` and the theme file.
5. Adds `class="theme-nacre"` to `<body>` in `index.html`.
6. Writes `.postcssrc.json` for `@tailwindcss/postcss`, if no PostCSS config loads it yet.
7. Adds the Ivorie section to `AGENTS.md` and writes the agent skill `.claude/skills/ivorie/SKILL.md`, for [AI tools](docs/mcp#agent-skill).
8. Installs `@angular/cdk`, `tw-animate-css`, the `core` deps, the font packages and Tailwind.

| Flag | Default | Description |
|---|---|---|
| `--project <name>` | the only app | App in `angular.json`. Needed when there are several. |
| `--path <dir>` | `src/app/ui` | Where components go. |
| `--prefix <prefix>` | `iv` | Selector and class prefix: `acme` gives `<acme-tabs>`, `acmeButton`, `AcmeButton`. |
| `--theme <name\|code>` | `nacre` | A theme (`nacre`, `slate`, `frame`, `glass`, `bento`, `clay`, `mono`, `tint`) or a code from the playground. |
| `--accent <name>` | the theme's | Accent color over the base color: `base` (none) or `red`, `orange`, `amber`, `yellow`, `lime`, `green`, `emerald`, `teal`, `cyan`, `sky`, `blue`, `indigo`, `violet`, `purple`, `fuchsia`, `pink`, `rose`, `saffron`. |
| `--base-color <name>` | the theme's | `neutral`, `stone`, `zinc`, `mauve`, `olive`, `mist` or `taupe`. |
| `--font <name>` | the theme's | `system` or a font name, for example `inter`. |
| `--font-heading <name>` | the theme's | `inherit` (same as `--font`) or a font name. |
| `--font-mono <name>` | the theme's | `system` (the system mono stack) or a font name, such as `jetbrains-mono`. |
| `--radius <name>` | the theme's | `default`, `none`, `small`, `medium` or `large`. |
| `--icon-library <name>` | the theme's | `lucide`, `tabler`, `phosphor`, `hugeicons` or `remix`. |
| `--chart-color <name>` | the theme's | `accent` (follow `--accent`), `base` (the base color's greys) or an accent name. |
| `--menu-accent <name>` | the theme's | `subtle` or `bold` (menu highlights in the primary color). |
| `--force` | off | Run again over an existing setup. |
| `-y`, `--yes` | off | No prompts. |
| `--skip-install` | off | Print the install commands instead of running them. |
| `--dry-run` | off | Show what would change. Write nothing. |

## add

```bash
npx ivorie add button dialog
npx ivorie add --all
```

- Copies each component and the components it needs into `<path>/<name>/`.
- Rewrites `@inlaylab/ivorie/<name>` imports to the copied folders, and the prefix to yours.
- A file you changed is skipped. Pass `--overwrite` to replace it.
- Installs the npm packages the components need, unless `--skip-install`.
- Meter, gauge, tracker and bar-list take their colors from your theme file. If that file predates them (an app set up with 1.5), `add` tells you to run `npx ivorie apply <theme>` first.

Import the copy from its folder:

```ts
import { IvButton } from './ui/button/public-api';
```

### Blocks

```bash
npx ivorie add login-01
```

- A block lands in `src/app/blocks/<name>/`, next to `path`. Set `blocksPath` in `components.json` to put blocks elsewhere.
- The components it uses are added too. Each `@inlaylab/ivorie/<name>` import is rewritten to your copy.
- Icons are renamed to your `iconLibrary`. Blocks draw app icons with `@ng-icons/core`, which is installed.
- Links in blocks use `routerLink`, so your app needs `provideRouter`. A placeholder link stays on the page, and an in-page link (`fragment`) scrolls to its section when the router has `withInMemoryScrolling({ anchorScrolling: 'enabled' })`.
- `--all` adds components only, never blocks.

## list

Lists the components and blocks in the registry. It needs no `components.json`.

```bash
npx ivorie list
npx ivorie list --type block --category ai
```

| Flag | Description |
|---|---|
| `--type <type>` | `component` or `block`. |
| `--category <name>` | Blocks of one category, for example `ai`, `login` or `pricing`. A wrong name lists them all. |
| `--tag <tag>` | Blocks with this tag, for example `chat` or `form`. |
| `--json` | Print JSON: name, kind, title, description, and for blocks the category and tags. |

## diff

Shows how the copies in your app differ from the registry:

```bash
npx ivorie diff
npx ivorie diff button
```

- With no name, it lists each component and block in your app that differs, with its files.
- With a name, it prints a unified diff: your copy is `a/`, the registry version is `b/`. A file your copy lacks shows as new.
- It compares with what `add` would write: your path, prefix and icon library. Line endings do not count.
- It changes nothing. To take the registry version, run `npx ivorie add <name> --overwrite`. That replaces your edits too.

## migrate

Updates an app written for Ivorie 1.x, or for the old `ui-*` components:

```bash
npx ivorie migrate
```

- From 1.x: `components.json`, theme names, the carousel gutter and one renamed input. See [Migrate to 2.0](docs/migrate-2).
- Renames symbols, selectors and import paths (`UiButtonComponent` → `IvButton`, `ui-card` → `iv-card`, `.../ui-card/...` → `@inlaylab/ivorie/card`).
- Turns `<ui-button>` into `<button ivButton>`.
- Lists what it cannot fix as `file:line note`, for example `IvTabs.setActive → select`.
- Running it twice changes nothing. `--dry-run` lists the files.

### migrate icons

Moves your own `<ng-icon>` icons to another library:

```bash
npx ivorie migrate icons --from lucide --to tabler src
```

- Renames `@ng-icons` names everywhere in `.ts` and `.html` files (`lucideHouse` → `tablerHome`), and the `@ng-icons/<set>` import.
- Covers 185 common icons. An icon with no match stays as is and is listed.
- Install the new set: `npm i @ng-icons/tabler-icons`.
- The component icons switch with `apply`, not with this command.

## apply

Change the theme of an app that ran `init`. Pass a theme name or a code from the [playground](playground):

```bash
npx ivorie apply ivp1_…
```

It rewrites `theme.css`, writes the new theme file, swaps the theme and font `@import` lines, sets the `<body>` theme class, updates `components.json` and installs new font packages. When the code picks another icon library, it copies that set to `<path>/icons-<lib>/`, adds `provideIvIcons(COMPONENT_ICONS)` to `app.config.ts`, installs `@ng-icons/<set>` and tells you the `migrate icons` command for your own icons. Run it again with the same code and nothing changes. The old theme file stays; delete it if you did not change it. Only Ivorie's own theme classes and imports change: your `theme-dark` class or `theme-overrides.css` import stay. `apply <theme>` keeps the dials saved in `components.json`.

| Flag | Default | Description |
|---|---|---|
| `--project <name>` | the only app | App in `angular.json`. |
| `--skip-install` | off | Print the install command instead of running it. |
| `--dry-run` | off | Show what would change. Write nothing. |

## mcp

Starts the MCP server, so an AI tool can list components, read their docs and add them:

```bash
npx ivorie mcp
```

Your AI tool runs it for you. See [AI tools](docs/mcp). `--registry <dir|url>` uses another registry.

### mcp init

```bash
npx ivorie mcp init --client claude
```

Adds the server to the AI tool's project config: `claude` (`.mcp.json`), `cursor` (`.cursor/mcp.json`), `vscode` (`.vscode/mcp.json`), `codex` (`.codex/config.toml`) or `opencode` (`opencode.json`). Other servers in the file stay. An `ivorie` entry already there is left as it is. A file it cannot read, such as JSON with comments, is never overwritten: the command stops and you add the entry by hand. Without `--client` it asks. `--dry-run` names the file it would write and writes nothing.

## components.json

| Field | Description |
|---|---|
| `$schema` | The JSON schema, also at `/schema/components.json` on this site. |
| `path` | Where components go. |
| `prefix` | Selector and class prefix. Lowercase letters and digits, starting with a letter. |
| `theme` | The theme. |
| `accent` | Optional. The accent color. Left out: none. |
| `chartColor` | Optional. Where chart colors come from. Left out: the accent. |
| `menuAccent` | Optional. `bold` paints menu highlights in the primary color. Left out: `subtle`. |
| `tailwind.css` | Your styles file. |
| `tailwind.baseColor` | The base color of the theme. |
| `font` | `system` or a font name. |
| `fontHeading` | Optional. The heading font. Left out: same as `font`. |
| `fontMono` | Optional. The code font. Left out: the system mono stack. |
| `radius` | `default`, `none`, `small`, `medium` or `large`. |
| `iconLibrary` | `lucide`, `tabler`, `phosphor`, `hugeicons` or `remix`. Set by `init` and `apply`. |
| `preset` | Optional. The whole look as an `ivp1_` code, written when you set a dial. `apply <theme>` keeps those dials. |
| `registry` | Optional. A registry dir or URL for `add`. |

## Themes and codes

A theme comes with its own accent, base color, fonts, radius, icon library and dials. Change any of them with the flags above, or in the [playground](playground), which gives a code (`ivp1_…`) for the whole setup. `default` is the Nacre theme with the blue accent. Old codes still work: a theme that 2.0 removed gives its replacement. A dial the theme does not take is dropped, with a note. See [Theming](docs/theming).

Coming from 1.x? `npx ivorie migrate` moves the old names. See [Migrate to 2.0](docs/migrate-2).

## Registry

The CLI ships its registry. A hosted copy lives on this site at `/r/`:

```bash
npx ivorie add badge --registry https://inlaylab.github.io/ivorie/r
```
