---
title: Connector
description: A line between two elements.
section: component
entry: '@inlaylab/ivorie/connector'
---

## Usage

```ts
import { IvConnector } from '@inlaylab/ivorie/connector';
```

```html
<div class="relative flex justify-between">
  <div #source>Webhook</div>
  <div #target>Queue</div>
  <iv-connector [from]="source" [to]="target" active />
</div>
```

## API

### iv-connector

| Name | Type | Default | Description |
|---|---|---|---|
| `from` | `Element` | required | Where the line starts. |
| `to` | `Element` | required | Where it ends. |
| `active` | `boolean` | `false` | A moving dash: the connection is working. |
| `class` | `string` | | Extra classes. |

## Accessibility

The line is decoration. Say what connects to what in text. Under reduced motion the dash does not move.

## Notes

The line follows when the box or the elements change size. For a graph you can pan and drag, use Flow.
