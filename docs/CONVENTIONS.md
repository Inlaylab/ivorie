# Conventions

Every component follows these rules. A component is done when it meets all of them.

## Source of truth for look and behavior

The source is shadcn/ui: its radix base and its style files (Ivorie calls them themes). Make a local copy once (gitignored):

```bash
git clone --depth 1 --filter=blob:none --sparse https://github.com/shadcn-ui/ui .ref/shadcn
git -C .ref/shadcn sparse-checkout set apps/v4/registry packages/shadcn
```

- Component: `.ref/shadcn/apps/v4/registry/bases/radix/ui/<name>.tsx`. Copy its structure classes and its `cn-*` hook classes, names unchanged.
- Look: our themes build on shadcn's `.cn-*` rules for nova and maia, synced into `tools/styles/base/`. The rules sit inside `@layer components { .theme-<name> { … } }`. Every hook needs a rule in every theme file (empty `{}` is fine). The `test-tools` check enforces it.
- A new theme is a new CSS file. Components do not change. See [Own themes](#own-themes).
- A part shadcn has no rule for (meter, gauge, stat, …) gets its plain look in `tools/styles/parts.css`, not in the component, so themes can change it. The component keeps layout only. `sync.ts` adds the rules to every theme.
- Where ours differs, follow shadcn unless DECISIONS.md says otherwise.
- Behavior and a11y: shadcn uses Radix. Check Radix docs for keyboard and ARIA, then build it with Angular CDK.
- Port the idea, not the React code. `asChild` becomes an attribute selector (`a[ivButton]`).

## Naming

- Selector: element `iv-x`, attribute `[ivX]`. Prefer attribute on a native element when one exists (`button[ivButton]`, `input[ivInput]`, `tr[ivTableRow]`).
- Class: `IvX` (no `Component`/`Directive` suffix).
- Import array: `IV_X_IMPORTS`. Injection token: `IV_X` (no suffix).
- cva: export `xVariants` and type `XVariants` from the entry point.
- Variants: `default | secondary | outline | ghost | destructive | link`. Sizes: `default | xs | sm | lg | icon | icon-xs | icon-sm | icon-lg`.

## Component code

1. `input()`, `input.required()`, `output()`. Two-way binding with `model()`. Form controls (CVA) use `input()` + `linkedSignal` + an `xChange` output instead of `model()`, so `writeValue` does not emit. Disabled is the `disabled` input or the form's disabled state, in a `computed`.
   Optional numbers take `{ transform }` so a static attribute (`low="20"`) arrives as a number.
2. Classes with `computed()`. Queries with `viewChild()` / `contentChildren()`.
3. `ChangeDetectionStrategy.OnPush` always.
4. Host classes: `host: { '[class]': 'classes()' }`. Never read `class` from `ElementRef`. Reading other host facts is fine (`IvButton` reads the `tagName`).
5. Every part has a `class` input, merged with `cn()` so the user's classes win.
6. Use `inject()`, not constructor params.

## Forms

Form controls (input, checkbox, switch, radio, select, combobox, calendar) implement `ControlValueAccessor`.
- Works with reactive forms and `ngModel`.
- `setDisabledState` sets disabled.

## Accessibility

- ARIA roles and keyboard like Radix / WAI-ARIA patterns.
- Use `@angular/cdk/a11y`: `FocusTrap`, `FocusMonitor`, `ListKeyManager` and `LiveAnnouncer` (toast).
- Every spec runs `axe-core`.

## SSR safe

- No global `window` or `document`. Use `inject(DOCUMENT)`.
- Measure DOM only inside `afterNextRender`.
- Create overlays only on user action.
- Ids come from `IvIdGenerator`, never `Math.random()` or a module counter: both break hydration and stable prerender output.
- Browser-only APIs (`ResizeObserver`, cookies) behind `afterNextRender` or `isPlatformBrowser`.

## Icons

Use `IvIcon` from `@inlaylab/ivorie/icon`: `<svg ivIcon="chevron-down" class="size-4">`. Never import `@lucide/angular` in the library: it is one 10 MB file that dev servers load whole.

To add an icon, add its Lucide shape to `projects/ui/icon/icons.ts`, and the same icon from each set to `projects/ui/icons/<set>/icons.ts`, copied from that set's `@ng-icons` package. `icons.spec.ts` checks that every set draws every name.

## Versions

Only stable, non-deprecated APIs of the latest Angular. Full list: [COMPAT.md](COMPAT.md#code-rules-stay-working-on-new-versions).

## Tests (one spec file per component)

Vitest, zoneless. Cover inputs, two-way binding, CVA for form controls, keyboard and axe. Write the failing test first.

## Docs

No `readme.md` in the library. Docs live in `apps/docs`.
- One page per component: `apps/docs/content/<name>.md` (start from `_template.md`). Frontmatter: `title`, `description`, `section: component`, `entry`.
- Main demo `apps/docs/src/app/demos/<name>/<name>.ts` is required. It shows at the top, then install, then `## Examples`.
- Each example: a `### Title` and a `<!-- demo: <name>-<example> -->` marker. It renders as preview on top, code below.
- Each page is also published as plain Markdown with its demo code, for AI tools: `docs/<name>.md` on the site and in the CLI package (`tools/docs/plain.ts`). So keep examples complete, and link other pages as `docs/<name>`. A page stays under 60,000 characters with its demos.

## Own themes

- Every theme is our own: `tools/styles/own/<name>.css`. Line 1 names a synced base: `/* @base nova */`.
- A lone `.cn-x {` rule replaces the base rule for that hook. Every other block (`& {`, `.dark & {`, `& .cn-x {`, selector lists, `@supports`, `@media`) is added after the base rules.
- `node tools/styles/derive.ts <name>|--all` writes `projects/ui/styles/theme-<name>.css`. Never edit those by hand. `derive.test.ts` fails when they are stale.
- A new own theme also goes in `THEME_INFO` and `THEMES` (`tools/registry/themes.ts`), the `package.json` exports, `tools/check.ts` (attw), `OWN_STYLES` (`tools/structure/theme.test.ts`), `apps/docs/src/styles/theme-<name>.css` and `angular.json`. `contrast.test.ts` must pass.
- Muted text: an own theme mixes `--muted-foreground` from foreground and background and must scale the mix by `var(--iv-muted-keep, 1)`, so the contrast dial reaches it.

## Design an Ivorie-only part

For a part, block or theme that shadcn does not have. shadcn's own parts are ported closely, as above.

1. Look at three or more references: open source UI kits and real products that do the same job.
2. Write down the job they share and the best detail of each. Then design our own part, with our tokens and our words.
3. Never copy markup, class lists, copy text, illustrations or layouts from paid or closed-license sources. Ported MIT code is credited in `NOTICE.md`.
4. The plain look goes in `tools/styles/parts.css`. A theme overrides only what makes it distinct.

Look rules: every part, block, theme and site page follows them.

- Frames, bars and panels are quiet and solid. Use colored light only where it means something: focus, the active item, a running agent, one live surface.
- One signature effect per screen, one WebGL context per page.
- Every tone is mixed from tokens, effect colors included: base color, accent, radius and the dials still apply. No fixed hues.
- No gradient text, no violet, no glow around everything, no eyebrow or all-caps labels, no middle-dot meta lines, no arrows on buttons, no fade-up on every section.
- Show real UI and real numbers. Do not invent stats, logos or quotes.
- Motion answers a person or happens once, in `transform` and `opacity`. Loops stop off screen, in a hidden tab and under reduced motion, and have a pause control.
- Text never sits on a moving surface without a solid pane. Contrast 4.5:1, visible focus, 44 px targets, no layout shift.
- The server renders a still frame, so a page works with no WebGL. A shader part draws with `ivShader` (core) over a still picture in its theme hook, and its spec drives it with `@inlaylab/ivorie/testing`.
- Shaders and 3D belong to effect parts only. Blur only in Glass and effect parts.
- One idea per theme, said in four rules or fewer at the top of its file.
- Block copy is plain and specific, about one made-up product. No hype lines, emoji headings or real brand names.
- Illustrations use the line-art system (`apps/docs/src/app/ui/line-art/`): theme tokens, 1 to 1.25 strokes.

## Add a component

1. `projects/ui/<name>/`: `ng-package.json` (copy from `badge`), `public-api.ts`, `<name>.ts`, `<name>.spec.ts` (Vitest + axe).
2. Theme hooks: `node tools/styles/sync.ts <base>` for nova and maia, then `node tools/styles/derive.ts --all`. `tools/styles/coverage.test.ts` must pass.
3. Update the counts: the entry count in `tools/registry/items.test.ts`, and `tools/smoke/module-imports.test.ts` when there is an `IV_<NAME>_IMPORTS`. Add the entry's budget to `tools/size/budgets.json` (`node tools/size/entries.ts` prints its size).
4. Module smoke: `apps/module-smoke/src/app/app.module.ts`, `app.html`, and the `data-slot` in `app.spec.ts`.
5. Docs: page + main demo + example demos (see Docs). `npm run docs:content` regenerates `apps/docs/src/generated/`.
6. Check: `npx ng test ui --watch=false`, then `npm run check`.
