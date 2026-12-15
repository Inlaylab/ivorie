---
title: Pattern
description: A quiet background of dots, a grid or lines.
section: component
entry: '@inlaylab/ivorie/pattern'
---

## Usage

```ts
import { IvPattern } from '@inlaylab/ivorie/pattern';
```

```html
<div class="relative isolate">
  <iv-pattern variant="grid" fade />
  …
</div>
```

## API

### iv-pattern

| Name | Type | Default | Description |
|---|---|---|---|
| `variant` | `'dots' \| 'grid' \| 'lines'` | `'dots'` | The drawing. |
| `fade` | `boolean` | `false` | Fades toward the edges. |
| `class` | `string` | | Extra classes. `[--iv-pattern-gap:2rem]` and `--iv-pattern-color` change it. |

## Accessibility

Decoration, hidden from screen readers. Keep body text off a strong pattern.
