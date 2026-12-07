---
title: Marker
description: A line in a transcript that is not a message, such as a date or an event.
section: component
entry: '@inlaylab/ivorie/marker'
---

Ports the shadcn/ui `Marker`.

## Usage

```ts
import { IV_MARKER_IMPORTS } from '@inlaylab/ivorie/marker';
```

```html
<iv-marker variant="separator">
  <iv-marker-content>Today</iv-marker-content>
</iv-marker>
```

## Examples

### In a thread

Separators mark the day; a plain marker notes an event, such as a summary of older messages.

<!-- demo: marker-thread -->

### Events

`variant="border"` boxes each event. Add a text color for an error.

<!-- demo: marker-events -->

## API

Every part also accepts `class`.

### iv-marker, [ivMarker]

| Name | Type | Default | Description |
|---|---|---|---|
| `variant` | `'default' \| 'separator' \| 'border'` | `'default'` | `separator` draws a line on both sides; `border` boxes it. |

### iv-marker-icon

An icon before the text. Hidden from screen readers. No inputs.

### iv-marker-content

The text. No inputs.

## Accessibility

- The icon is `aria-hidden`; the text carries the meaning.
- When the transcript is a list, put `[ivMarker]` on an `<li>`.
