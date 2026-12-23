---
title: Context Meter
description: Tokens used of a model's context window.
section: component
entry: '@inlaylab/ivorie/context-meter'
---

A small button with a ring that shows how full a conversation is. Hover or focus it for a [meter](docs/meter) and the breakdown. It warns from 75% and turns bad from 90%.

## Usage

```ts
import { IvContextMeter } from '@inlaylab/ivorie/context-meter';
```

```html
<iv-context-meter [used]="usage().total" [max]="200000" [breakdown]="usage().rows" />
```

## API

### iv-context-meter

| Name | Type | Default | Description |
|---|---|---|---|
| `used` | `number` | required | Tokens in the context now. |
| `max` | `number` | required | Size of the model's context window. |
| `breakdown` | `IvContextUsage[]` | `[]` | Rows of `label` and `tokens` shown on the card. |
| `class` | `string` | `''` | Merged with the button's classes. |

## Accessibility

- The button is named "Context: 42% used".
- The card opens on focus as well as hover, and its meter reads "84K of 200K tokens".
