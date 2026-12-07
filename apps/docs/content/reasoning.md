---
title: Reasoning
description: A model's thinking, folded away when it is done.
section: component
entry: '@inlaylab/ivorie/reasoning'
---

Open while the model thinks. When it stops, it folds to one line with the time it took.

## Usage

```ts
import { IvReasoning } from '@inlaylab/ivorie/reasoning';
```

```html
<iv-reasoning [streaming]="part.streaming">
  <iv-response [content]="part.text" />
</iv-reasoning>
```

## Examples

### Streaming

While `streaming` is true the block stays open. When it turns false, the block folds and shows the time.

<!-- demo: reasoning-streaming -->

## API

| Name | Type | Default | Description |
|---|---|---|---|
| `streaming` | `boolean` | `false` | Opens it and shows a shimmer. |
| `duration` | `number` | measured | Seconds shown after streaming. |
| `class` | `string` | `''` | Merged with the component's classes. |

## Accessibility

- The header is a button with `aria-expanded`.
- Closed content is out of the tab order.
