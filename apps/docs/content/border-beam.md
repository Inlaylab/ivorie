---
title: Border beam
description: A light that runs round a border while something works.
section: component
entry: '@inlaylab/ivorie/border-beam'
---

## Usage

```ts
import { IvBorderBeam } from '@inlaylab/ivorie/border-beam';
```

```html
<iv-card class="relative">
  <iv-border-beam [active]="running()" />
  …
</iv-card>
```

## API

### iv-border-beam

| Name | Type | Default | Description |
|---|---|---|---|
| `active` | `boolean` | `true` | Shows the beam. Bind it to the state that is running. |
| `duration` | `number` | `4` | Seconds for one lap. |
| `class` | `string` | | Extra classes. `[--iv-beam:var(--chart-2)]` changes the color. |

## Accessibility

Decoration: say the state in text too. It stops off screen. Under reduced motion the border is lit and still.
