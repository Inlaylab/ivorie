---
title: Theming
description: Pick a theme, tune it, set its dials, change colors with CSS variables.
section: guide
order: 2
---

Ivorie colors are CSS variables set in `theme.css`. Change a variable and every component follows.

## Themes and dials

A theme is what you pick. Each comes with its own accent, base color, font and radius. Change any of them, and set the dials.

```
Theme   nacre, slate, glass …   the look of every component, plus its own defaults
Change  accent, base color, chart color, menu highlight, font, heading font, mono font, radius, icons
Dials   density, contrast, motion …   tune the theme inside its signature
```

`npx ivorie init` gives the nacre theme with the blue accent, the look of this site. Pass another with `--theme <name>`, or switch later with `npx ivorie apply <name>`.

| Theme | Base color, accent | Font | Radius | Dials |
|---|---|---|---|---|
| `nacre` | neutral, blue | Atkinson Hyperlegible Next | small | none |
| `slate` | mist, teal | Geist | small | none |
| `frame` | neutral, orange | IBM Plex Sans | small | density compact |
| `glass` | neutral, sky | Inter | large | none |
| `bento` | neutral, lime | Outfit | large | none |
| `clay` | taupe, rose, accent menus | Nunito Sans | medium | none |
| `mono` | neutral, amber | Geist, Geist Mono headings | none | motion snappy |
| `tint` | olive, emerald | Figtree | default | none |

Each theme has a signature that no dial removes, and takes only the dials that fit it:

| Theme | Signature | Dials |
|---|---|---|
| Glass | Translucent panes. Edges drawn with light. Page light from the accent and its chart colors. | density, contrast, motion, panels, rim, shadow, blur, ambient |
| Bento | Tonal tiles, no outlines. The chosen item is an ink pill. The hero card is filled. | density, contrast, motion, panels, rim, shadow |
| Clay | Warm tiles with a fine inner rim and light titles. The chosen item takes the accent. The hero card is a well. | density, contrast, motion, panels, rim, shadow |
| Slate | Matte and solid. A lit top edge, pressed-in fields. | density, contrast, motion, rim, shadow |
| Tint | Every surface takes a wash of `--primary`. | density, contrast, motion, panels, shadow |
| Mono | A terminal. Flat hairlines, a block caret. | density, contrast, motion |
| Nacre | Flat panes and ink buttons. The accent fills the chosen item. | density, contrast, motion, shadow |
| Frame | Hairline panels and wells. A rail marks the chosen item. | density, contrast, motion, rim |

| Dial | Values (default first) | What it does |
|---|---|---|
| `density` | `default`, `compact`, `roomy` | Sets `--spacing` to 0.8 or 1.2 times Tailwind's. |
| `contrast` | `default`, `soft`, `high` | Remixes `--border` and `--input` toward the background (soft) or the text (high). High also darkens muted text. |
| `motion` | `calm`, `snappy`, `off` | Snappy: shorter, springy transitions. Off: no transitions or animations. |
| `panels` | `default`, `solid`, `translucent` | Solid or see-through panes (`--iv-panel-solid`). |
| `rim` | `default`, `none`, `subtle`, `strong` | Scales the edge light (`--iv-rim`). |
| `shadow` | `default`, `none`, `soft`, `deep` | Scales the shadows (`--iv-shadow`). |
| `blur` | `default`, `low`, `high` | Scales the backdrop blur (`--iv-blur`). |
| `ambient` | `default`, `off`, `soft`, `vivid` | Scales the light on the page behind the panes (`--iv-ambient`). Light mode only; a dark Glass page stays unlit. |

Density sets `--spacing` on `:root`, so it scales every Tailwind spacing value in your app, your own `p-*` and `gap-*` too, not only Ivorie parts. That is what a compact mode means in most apps. The default theme leaves it at `default`.

A dial a theme does not take is greyed out in the [playground](playground). The CLI drops it and says so.

`IvCard` takes `emphasis="hero"` for the lead card. Each Ivorie theme gives it its own treatment; Classic themes show a normal card.

## Tokens

The `:root` block holds the light values. The `.dark` block holds the dark values for the same names, except `--radius`. The values are the shadcn/ui `neutral` base color.

| Name | Light value | Use |
|---|---|---|
| `--radius` | `0.625rem` | Base corner radius. |
| `--background` | `oklch(1 0 0)` | Page background. |
| `--foreground` | `oklch(0.145 0 0)` | Default text. |
| `--card` | `oklch(1 0 0)` | Card background. |
| `--card-foreground` | `oklch(0.145 0 0)` | Text on cards. |
| `--popover` | `oklch(1 0 0)` | Popover, menu and dialog background. |
| `--popover-foreground` | `oklch(0.145 0 0)` | Text on popovers. |
| `--primary` | `oklch(0.205 0 0)` | Primary buttons and accents. |
| `--primary-foreground` | `oklch(0.985 0 0)` | Text on primary. |
| `--secondary` | `oklch(0.97 0 0)` | Secondary surfaces. |
| `--secondary-foreground` | `oklch(0.205 0 0)` | Text on secondary. |
| `--muted` | `oklch(0.97 0 0)` | Muted surfaces. |
| `--muted-foreground` | `oklch(0.556 0 0)` | Muted and placeholder text. |
| `--accent` | `oklch(0.97 0 0)` | Hover and active surfaces. |
| `--accent-foreground` | `oklch(0.205 0 0)` | Text on accent. |
| `--destructive` | `oklch(0.577 0.245 27.325)` | Errors and destructive actions. |
| `--border` | `oklch(0.922 0 0)` | Borders and dividers. |
| `--input` | `oklch(0.922 0 0)` | Input borders. |
| `--ring` | `oklch(0.708 0 0)` | Focus ring. |
| `--chart-1` | `oklch(0.87 0 0)` | Chart color 1. |
| `--chart-2` | `oklch(0.556 0 0)` | Chart color 2. |
| `--chart-3` | `oklch(0.439 0 0)` | Chart color 3. |
| `--chart-4` | `oklch(0.371 0 0)` | Chart color 4. |
| `--chart-5` | `oklch(0.269 0 0)` | Chart color 5. |
| `--chart-series-1` … `5` | From the chart color | Five hues for chart series, 3:1 on the page. See [Chart](docs/chart#css-variables). |
| `--sidebar` | `oklch(0.985 0 0)` | Sidebar background. |
| `--sidebar-foreground` | `oklch(0.145 0 0)` | Sidebar text. |
| `--sidebar-primary` | `oklch(0.205 0 0)` | Sidebar primary accent. |
| `--sidebar-primary-foreground` | `oklch(0.985 0 0)` | Text on sidebar primary. |
| `--sidebar-accent` | `oklch(0.97 0 0)` | Sidebar hover surface. |
| `--sidebar-accent-foreground` | `oklch(0.205 0 0)` | Text on sidebar accent. |
| `--sidebar-border` | `oklch(0.922 0 0)` | Sidebar borders. |
| `--sidebar-ring` | `oklch(0.708 0 0)` | Sidebar focus ring. |

## Dark mode

Add the class `dark` to `<html>`.

```html
<html class="dark">
```

## Theme class

A theme class on `<body>` (or any element) turns the theme on: spacing, radius, borders and shadows. Ivorie ships eight themes of its own, built on shadcn/ui's rules.

| Theme | Class | Signature |
|---|---|---|
| Nacre | `theme-nacre` | Flat panes one step from the page, with no outline and no shadow. Buttons are ink. The accent fills the chosen item. |
| Slate | `theme-slate` | Matte solid panes, no blur. A fine line of light on the top edge, a hairline round, a short shadow below. Fields and tracks are pressed in. |
| Frame | `theme-frame` | Panes split by hairlines, wells for fields, a 2 px accent rail on the chosen item. Compact. |
| Glass | `theme-glass` | Thick panes of neutral glass. Edges drawn with light: a rim on top, a hairline, a shadow below. The faint light under the glass follows `--primary`. Solid when the browser has no backdrop blur or the user asks for less transparency. |
| Bento | `theme-bento` | Tonal tiles on a toned page, no outlines, big type. The chosen tab, toggle and page are ink pills. |
| Clay | `theme-clay` | Bento's tiles and wells, with a fine inner rim, light titles, accent pills for the chosen item and a hero card sunk into a well. |
| Tint | `theme-tint` | Page, panes, lines and states take a light wash of `--primary`. Pick an accent and the whole UI carries its hue. |
| Mono | `theme-mono` | A terminal: flat, with hairlines, a block caret, inverted selection and spaced capital labels. Headings in a mono font, text in a sans (Geist Mono and Geist by default). |

Import the file for each theme you use, then set its class:

```css
@import "@inlaylab/ivorie/styles/theme-nacre.css";
```

```html
<body class="theme-nacre">
```

Try each theme, with your colors and radius, in the [playground](playground).

## Override a token

Declare your values after the imports. Use `:root` for light and `.dark` for dark.

```css
@import "@inlaylab/ivorie/styles/theme.css";
@import "@inlaylab/ivorie/styles/theme-nacre.css";

:root {
  --primary: oklch(0.55 0.2 260);
  --primary-foreground: oklch(0.98 0 0);
}

.dark {
  --primary: oklch(0.75 0.15 260);
  --primary-foreground: oklch(0.2 0.04 260);
}
```

## Radius

Set `--radius` once. Other radii derive from it in `theme.css`.

| Token | Value |
|---|---|
| `--radius-sm` | `calc(var(--radius) * 0.6)` |
| `--radius-md` | `calc(var(--radius) * 0.8)` |
| `--radius-lg` | `var(--radius)` |
| `--radius-xl` | `calc(var(--radius) * 1.4)` |
| `--radius-2xl` | `calc(var(--radius) * 1.8)` |
| `--radius-3xl` | `calc(var(--radius) * 2.2)` |
| `--radius-4xl` | `calc(var(--radius) * 2.6)` |

```css
:root {
  --radius: 0.5rem;
}
```

## Accent and chart colors

The base colors are near-gray, so charts are gray too. An accent adds color: it sets `--primary`, `--secondary`, `--sidebar-primary` and the chart colors `--chart-1` to `--chart-5` over the base color. There are 18 accents. `saffron` is ours, the other 17 are shadcn/ui's: red, orange, amber, yellow, lime, green, emerald, teal, cyan, sky, blue, indigo, violet, purple, fuchsia, pink and rose.

- **Chart color** picks where `--chart-1…5` come from: the accent (default), the base color's grays, or another accent. Charts with series use `--chart-series-1…5`, which come from the same color: the first is that color, the other four go with it.
- **Menu accent** `bold` paints menu and list highlights (`--accent`) in the primary color. `subtle` keeps the base color's.

```bash
npx ivorie init --accent blue --chart-color emerald --menu-accent bold
```

## Share codes

The [playground](playground) turns your theme and every change you made into one code (`ivp1_…`). Run `npx ivorie init --theme ivp1_…` in a new app or `npx ivorie apply ivp1_…` in an existing one.

| Radius | `--radius` |
|---|---|
| `default` | `0.625rem` (theme value) |
| `none` | `0` |
| `small` | `0.45rem` |
| `medium` | `0.625rem` |
| `large` | `0.875rem` |

A font sets `--font-sans`. A heading font sets `--font-heading`, used by card, dialog, sheet, drawer and empty titles (`.cn-font-heading`). With no heading font, titles use `--font-sans`. A mono font sets `--font-mono`, used by code blocks, tool calls, chart tooltips and any `font-mono` text. With none, they use the system mono stack. Fonts come from `@fontsource-variable` packages.
