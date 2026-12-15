---
title: Bubble
description: A chat bubble around a message's text, with reactions.
section: component
entry: '@inlaylab/ivorie/bubble'
---

Ports the shadcn/ui `Bubble`.

## Usage

```ts
import { IV_BUBBLE_IMPORTS } from '@inlaylab/ivorie/bubble';
```

```html
<iv-bubble align="end">
  <iv-bubble-content>Yes, all checks passed.</iv-bubble-content>
</iv-bubble>
```

## Examples

### Reactions and buttons

`iv-bubble-reactions` pins reactions to an edge. `ivBubbleContent` on a button makes the bubble clickable.

<!-- demo: bubble-reactions -->

## API

Every part also accepts `class`.

### iv-bubble

| Name | Type | Default | Description |
|---|---|---|---|
| `variant` | `'default' \| 'secondary' \| 'muted' \| 'tinted' \| 'outline' \| 'ghost' \| 'destructive'` | `'default'` | The look. |
| `align` | `'start' \| 'end'` | `'start'` | `end` aligns the bubble to the other side. |

### iv-bubble-content, [ivBubbleContent]

The text inside the bubble. Use the attribute on a `<button>` or `<a>` to make the bubble clickable. No inputs.

### iv-bubble-group

Stacks bubbles in a column; the theme sets the gap. No inputs.

### iv-bubble-reactions

Reactions pinned to the bubble's edge.

| Name | Type | Default | Description |
|---|---|---|---|
| `side` | `'top' \| 'bottom'` | `'bottom'` | The edge it sits on. |
| `align` | `'start' \| 'end'` | `'end'` | The corner it sits in. |

## Accessibility

- A bubble is a plain container; its text is read as is.
- Give each reaction a text label, such as `aria-label="2 thumbs up"` on a button, not only the emoji.
