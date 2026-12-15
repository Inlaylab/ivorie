---
title: Progressive blur
description: A soft edge where content scrolls away.
section: component
entry: '@inlaylab/ivorie/progressive-blur'
---

## Usage

```ts
import { IvProgressiveBlur } from '@inlaylab/ivorie/progressive-blur';
```

```html
<div class="relative">
  <div class="h-64 overflow-y-auto">…</div>
  <iv-progressive-blur side="bottom" />
</div>
```

## API

### iv-progressive-blur

| Name | Type | Default | Description |
|---|---|---|---|
| `side` | `'top' \| 'bottom' \| 'left' \| 'right'` | `'bottom'` | The edge that blurs. |
| `class` | `string` | | Extra classes. `h-24` makes a deeper edge. |

## Accessibility

Decoration that takes no clicks. Leave enough padding that the last item can be scrolled clear of the blur.
