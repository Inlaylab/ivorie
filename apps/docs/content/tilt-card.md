---
title: Tilt card
description: A card that leans toward the pointer.
section: component
entry: '@inlaylab/ivorie/tilt-card'
---

## Usage

```ts
import { IvTiltCard } from '@inlaylab/ivorie/tilt-card';
```

```html
<iv-card ivTiltCard>…</iv-card>
```

## API

### [ivTiltCard]

| Name | Type | Default | Description |
|---|---|---|---|
| `tilt` | `number` | `6` | Most degrees it leans, at the edges. |

## Accessibility

Mouse and pen only. Touch, keyboard and reduced motion leave the card flat. Nothing in the card depends on the lean.
