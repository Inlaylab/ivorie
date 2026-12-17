---
title: Timeline
description: Events in order, down the page or across it.
section: component
entry: '@inlaylab/ivorie/timeline'
---

## Usage

```ts
import { IV_TIMELINE_IMPORTS } from '@inlaylab/ivorie/timeline';
```

```html
<ol ivTimeline aria-label="Order history">
  <li ivTimelineItem>
    <time ivTimelineTime datetime="2026-03-02">2 March</time>
    <h3 ivTimelineTitle>Shipped</h3>
    <p ivTimelineDescription>Left the warehouse.</p>
  </li>
</ol>
```

## API

### [ivTimeline]

| Name | Type | Default | Description |
|---|---|---|---|
| `orientation` | `'vertical' \| 'horizontal'` | `'vertical'` | Down the page or across it. |
| `class` | `string` | | Extra classes. |

Parts: `ivTimelineItem`, `ivTimelineMarker` (replaces the dot), `ivTimelineTime`, `ivTimelineTitle`, `ivTimelineDescription`. Each takes `class`.

## Accessibility

Use an ordered list and a `time` element with `datetime`. The marker is decoration: the title says what happened.
