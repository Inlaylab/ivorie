---
title: Migrate to 2.0
description: Every breaking change from 1.x, and the one command that handles most of them.
section: guide
group: start
order: 4
---

2.0 removes old names and fixes three things that could not change in 1.x. It stays on Angular 22.

## Run the command

Commit your work first, then run this in your project folder:

```bash
npx ivorie@2.0 migrate
```

- It updates `components.json`, theme imports, theme classes, the carousel gutter and one renamed input, in `src` and `angular.json`. Pass paths to look elsewhere.
- It writes the new theme file when your theme changes. Your old theme file stays, and a note says to delete it.
- `--dry-run` lists the files it would change. Running it twice changes nothing.

Check the diff. Then check what the command cannot see: gutters set in your own CSS, and scripts that call the CLI.

## Themes

Every theme is now Ivorie's own. These are gone, and each has a close replacement:

| Removed | Use |
|---|---|
| `nova`, `vega` | `slate` |
| `midnight` | `nacre` |
| `luma`, `maia` | `clay` |
| `rhea` | `clay` with compact density |
| `mira`, `lyra`, `sera` | `frame` |

`slate` stays, so an app on the 1.7 default does not change. A new `ivorie init` without `--theme` now gives `nacre`.

An old share code (`ivp1_…`) that names a removed theme still works: it gives the replacement.

## Names from 1.5

| Before | After |
|---|---|
| `styles/style-slate.css` | `styles/theme-slate.css` |
| `class="style-slate"` | `class="theme-slate"` |
| `graphite` | `slate` |
| `"style": "slate"`, `"theme": "rose"` in `components.json` | `"theme": "slate"`, `"accent": "rose"` |

The CLI flags changed too. Update scripts that use them:

| Before | After |
|---|---|
| `--preset <name>` | `--theme <name>` |
| `--style <name>` | `--theme <name>` |
| `--theme <accent>` | `--accent <accent>` |

A custom registry built with Ivorie 1.5 or older no longer reads. Build it again.

## Carousel gutter

The gap now sits after each slide, so a snapped slide shows in full.

Before:

```html
<iv-carousel-content class="-ml-2">
  <iv-carousel-item class="pl-2">…</iv-carousel-item>
</iv-carousel-content>
```

After:

```html
<iv-carousel-content class="-mr-2">
  <iv-carousel-item class="pr-2">…</iv-carousel-item>
</iv-carousel-content>
```

A vertical carousel moves from `-mt-*` and `pt-*` to `-mb-*` and `pb-*`.

## Select picker

`ariaLabel` is now `aria-label`, as on every other component.

```html
<iv-select-picker aria-label="Roles" [items]="roles" />
```

## Copied components

`migrate` edits your copies of the carousel and the select picker in place, so your changes stay. To take every 2.0 improvement instead, run `npx ivorie diff`, then `npx ivorie add <name> --overwrite`.
