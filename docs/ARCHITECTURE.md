# Architecture

## Repo layout

```
projects/ui/               npm "@inlaylab/ivorie" (built with ng-packagr)
  core/                    cn(), id generator, overlay helper, provideIvorie()
  button/ dialog/ ...      one folder = one entry point (@inlaylab/ivorie/button)
  chart/                   SVG charts on d3-scale + d3-shape
  icons/<lib>/             component icons for tabler, phosphor, hugeicons, remix
  extras/select-picker/    a larger part made from others (dialog, table, checkbox, input)
  styles/                  theme.css tokens, and theme-<name>.css themes (generated, committed)
projects/blocks/           104 blocks for `ivorie add`; testing/ has their spec helpers
projects/cli/              npm "ivorie" CLI
  src/preset.ts            themes, presets and share codes
  src/mcp.ts               the MCP server
  src/agents.ts            the AGENTS.md section and the skill that init writes
templates/                 ai-chat, dashboard and landing, for `ivorie create`
apps/docs/                 docs site and playground, SSR and prerender
  content/                 the pages, in Markdown
  src/app/demos/           the demos on the pages
  src/generated/           built from content/ and demos/ (not in git)
  public/                  r/, docs/, schema/ and llms.txt are generated (not in git)
  public/thumbs/           pictures of blocks, demos and templates (generated, committed)
apps/module-smoke/         NgModule test app
tools/                     Node scripts, run directly as TypeScript
  check.ts                 every gate of `npm run check`
  docs/                    docs build, plain Markdown, llms.txt, sitemap, thumbnails
  registry/                registry JSON for the CLI and `ivorie mcp`
  styles/                  sync of the shadcn bases, derive of our themes; own/ holds the theme sources
  size/ smoke/ vr/         size budgets, browser smoke tests, screenshot comparison
docs/                      project docs, listed in docs/README.md
.github/workflows/         CI, Release, Docs
```

## Entry points

- Each component has its own entry point: `import { IvButton } from '@inlaylab/ivorie/button'`. Apps ship only what they import.
- `core` is shared. A component imports another component only through its entry point, never by relative path.
- `@inlaylab/ivorie/icons/<lib>`: the icons that components use, drawn from another library. Switch with `provideIvIcons(COMPONENT_ICONS)`.

## Dependencies

- `peerDependencies` (the app installs them): `@angular/core|common|forms|cdk >=22.0.0 <23.0.0`, `tailwindcss ^4.0.0`, `tw-animate-css ^1.0.0`. `@angular/aria` is optional, for `tree` and `toolbar`.
- `dependencies` (shipped with the library): `class-variance-authority`, `clsx`, `tailwind-merge`, `d3-scale`, `d3-shape`.
- `sideEffects: false`, except `styles/*.css`.
- Version rules: [COMPAT.md](COMPAT.md).

## A component

```ts
@Component({
  selector: 'button[ivButton], a[ivButton]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': 'classes()' },
  template: '<ng-content />',
})
export class IvButton {
  readonly variant = input<ButtonVariants['variant']>('default');
  readonly class = input<string>('');
  protected readonly classes = computed(() => cn(buttonVariants({ variant: this.variant() }), this.class()));
}
```

Rules for every component: [CONVENTIONS.md](CONVENTIONS.md).

## Themes

- `@inlaylab/ivorie/styles/theme.css` imports Tailwind and `tw-animate-css`. It holds the `:root` and `.dark` tokens, `@theme inline` and `@custom-variant dark (&:is(.dark *));`. It sets no font: the app sets `--font-sans`.
- `@inlaylab/ivorie/styles/theme-<name>.css` gives the look. Put `class="theme-<name>"` on `<body>` or any ancestor.
- Components carry shadcn's `cn-*` hook classes. The theme file fills them in `@layer components`, so user classes win.
- A theme (`nacre`, `slate`, …, `tint`) is a CSS file plus its own defaults: accent, base color, font, radius and dials. Users pick a theme, then change any default. The defaults live in `tools/registry/themes.ts` and reach the CLI as `presets` in the registry index.

### Dials

Dials tune a theme. Every theme takes density, contrast and motion. Some also take panels, rim, shadow, blur or ambient: they list them in `/* @dials … */` in `tools/styles/own/<name>.css` (`themeDials` in the index).

- The CLI writes dials as CSS vars in the `:root` block of the app's `theme.css`: `--spacing` (density), `--default-transition-*` (motion), `--iv-panel-solid`, `--iv-rim`, `--iv-shadow`, `--iv-blur`, `--iv-ambient`.
- Density sets `--spacing`, so it scales every Tailwind spacing class in the app, not only Ivorie parts. The default theme leaves it at `default`.
- Contrast mixes `--border`, `--input` and `--muted-foreground` again. Themes declare muted text on every element, so they read `--iv-muted-keep` instead.
- A theme reads the `--iv-*` vars through its own tokens with a fallback, so an unset dial is its default.

### Share codes

A share code is `ivp1_` plus base64url JSON. It holds a whole look. The JSON keeps its 1.5 keys (`style` is the theme, `theme` is the accent), so old codes stay valid. Only the codec in `projects/cli/src/preset.ts` maps them. The docs have a browser copy in `apps/docs/src/app/playground/preset-code.ts`, and `tools/docs/looks.test.ts` checks that the two are equal. `components.json` stores the code as `preset` when the user set a dial, so `ivorie apply <theme>` keeps the dials.

### Data parts and cards

- Meter, gauge, tracker and bar-list draw their colors from rules in the theme CSS (`tools/styles/parts.css`); the components carry layout only. `ivorie add` warns when an app's theme file is older than these rules.
- `IvCard` `emphasis="hero"` sets `data-emphasis="hero"`. Each theme styles the hero card its own way.

## App setup

```css
@import "@inlaylab/ivorie/styles/theme.css";
@import "@inlaylab/ivorie/styles/theme-nacre.css";
```

`theme.css` imports Tailwind and has the `@source` line for the library, so the app adds neither.

## Global config

`provideIvorie({...})` (standalone apps) or `IvorieModule.forRoot({...})` (NgModule apps) sets app-wide defaults: `tooltipDelay` and `sidebarMobile`. Toasts have their own `provideIvToast({ position })`.
