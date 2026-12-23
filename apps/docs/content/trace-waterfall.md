---
title: Trace Waterfall
description: The timed, nested spans of an agent run on one time axis.
section: component
entry: '@inlaylab/ivorie/trace-waterfall'
---

Shows where the time, tokens and money of a run went. For a plain list of steps, use [Trace](docs/trace).

## Usage

```ts
import { IvSpan, IvTraceWaterfall } from '@inlaylab/ivorie/trace-waterfall';
```

```html
<iv-trace-waterfall [spans]="spans" [(selected)]="spanId" />
```

## API

| Name | Type | Default | Description |
|---|---|---|---|
| `spans` | `IvSpan[]` | required | `{ id, name, start, duration, parentId?, status?, kind?, tokens?, cost? }`. Times are in ms. |
| `selected` (model) | `string \| null` | `null` | The id of the selected span. |
| `collapsed` (model) | `string[]` | `[]` | The ids of the closed parents. |
| `currency` | `string` | `'USD'` | Currency code of `cost`. |
| `label` | `string` | `'Trace'` | Accessible name of the grid. |
| `class` | `string` | `''` | Merged with the component's classes. |

## Accessibility

- It is a `treegrid`. One row is in the tab order.
- Up and Down move by row. Home and End go to the first and last row.
- Right opens a parent, then moves to its first child. Left closes it, or moves to the parent.
- Enter, Space or a click selects the row.
- Failed and running spans have an icon and text, not color alone. Each bar has its start time as text.

## Notes

- `status` is `'running'`, `'error'` or `'ok'`.
- `tokens` and `cost` are a span's own, without its children. The total adds all spans. The total time runs from the first start to the last end.
- Siblings are ordered by `start`. A span with an unknown `parentId` shows at the top level.
- In a container under 36rem, kind, tokens and cost are hidden.
