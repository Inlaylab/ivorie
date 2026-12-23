---
title: Background
description: Eight slow drawings to put behind your content, in the theme's colors.
section: component
entry: '@inlaylab/ivorie/background'
---

## Usage

```ts
import { IvBackground } from '@inlaylab/ivorie/background';
```

```html
<iv-background variant="water" class="rounded-2xl p-8">
  <iv-card>…</iv-card>
</iv-background>
```

Behind a whole section, leave it empty and put it first in a `relative isolate` box: `<iv-background variant="dots" class="absolute inset-0 -z-10" />`.

## Variants

| Name | The drawing |
|---|---|
| `water` | Light through moving water. |
| `curves` | Lines that join into loops. |
| `halftone` | A printed dot screen with rings. |
| `dots` | A dot grid with soft lights. One follows the pointer. |
| `pixels` | Small squares that come and go. |
| `tiles` | A floor where a few tiles rise. |
| `horizon` | A grid that runs to the horizon. |
| `points` | Points at three depths. |

## Color

The drawing takes `--iv-light` and `--iv-light-2`. They follow the theme's accent. Set them to change one:

```html
<iv-background variant="curves" class="[--iv-light:var(--foreground)] [--iv-light-2:var(--muted-foreground)]">…</iv-background>
```

## API

### iv-background

| Name | Type | Default | Description |
|---|---|---|---|
| `variant` | `'water' \| 'curves' \| 'halftone' \| 'dots' \| 'pixels' \| 'tiles' \| 'horizon' \| 'points'` | `'dots'` | The drawing. |
| `pauseLabel` | `string` | `'Pause animation'` | Name of the pause button. |
| `class` | `string` | | Size, padding and radius. |

## Accessibility

The drawing is hidden from screen readers. It has a pause button and stands still under reduced motion. Put solid panes on it, not bare text.

## Notes

Nothing is drawn off screen or in a hidden tab. Each one takes a WebGL context, so keep it to one or two per page.

The server, and a browser without WebGL, show a soft wash of the same colors. For a quiet pattern without script, use [Pattern](docs/pattern).
