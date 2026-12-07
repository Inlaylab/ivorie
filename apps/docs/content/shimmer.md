---
title: Shimmer
description: Text with a light that sweeps across it, for thinking and searching states.
section: component
entry: '@inlaylab/ivorie/shimmer'
---

Marks text as in progress, such as "Thinking" or "Searching the docs". Under reduced motion the text stays still.

## Usage

```ts
import { IvShimmer } from '@inlaylab/ivorie/shimmer';
```

```html
<iv-shimmer>Thinking…</iv-shimmer>
```

## Examples

### In a trace

Turn it off when the step finishes; the text stays.

<!-- demo: shimmer-trace -->

## API

### iv-shimmer

| Name | Type | Default | Description |
|---|---|---|---|
| `active` | `boolean` | `true` | Shimmers while true; plain text when false. |
| `duration` | `number` | `2` | Seconds for one sweep. |
| `class` | `string` | `''` | Merged with the component's classes. |

The `shimmer` utility in `theme.css` draws the light. Set `--shimmer-color` to change it.

## Accessibility

- Screen readers read the text as is. Mark the busy region with `aria-busy` or a status, as [response](docs/response) does.
- Under `prefers-reduced-motion` the light does not move and the text shows in its normal color.
