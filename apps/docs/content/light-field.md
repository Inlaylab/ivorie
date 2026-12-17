---
title: Light field
description: A surface that catches colored light where the pointer is.
section: component
entry: '@inlaylab/ivorie/light-field'
---

## Usage

```ts
import { IvLightField } from '@inlaylab/ivorie/light-field';
```

```html
<iv-light-field class="rounded-2xl p-8">
  <iv-card>…</iv-card>
</iv-light-field>
```

Put solid panes on it, not bare text. Use one per page: each takes a WebGL context.

## Color

The field takes `--iv-light` and `--iv-light-2`. They follow the theme's accent. Set them to change one field:

```html
<iv-light-field class="[--iv-light:var(--chart-1)] [--iv-light-2:var(--chart-3)]">…</iv-light-field>
```

## API

### iv-light-field

| Name | Type | Default | Description |
|---|---|---|---|
| `class` | `string` | | Size, padding and radius. |

## Accessibility

The picture is decoration and hidden from screen readers. Under reduced motion the light does not move.

## Notes

The light moves only when the page opens and when the pointer moves. Nothing is drawn off screen or in a hidden tab.

The server, and a browser without WebGL, show a still picture from the theme. `data-live` is set while the canvas draws.
