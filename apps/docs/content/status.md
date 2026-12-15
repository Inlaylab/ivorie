---
title: Status
description: A colored dot beside a label.
section: component
entry: '@inlaylab/ivorie/status'
---

## Usage

```ts
import { IvStatus } from '@inlaylab/ivorie/status';
```

```html
<iv-status status="warn" statusLabel="Degraded">Search API</iv-status>
```

## API

### iv-status

| Name | Type | Default | Description |
|---|---|---|---|
| `status` | `'ok' \| 'warn' \| 'error' \| 'busy' \| 'off'` | `'ok'` | The color. |
| `statusLabel` | `string` | by status | The state in words, for screen readers. |
| `class` | `string` | | Extra classes. |

## Accessibility

The state is read after the label, so color is not the only signal. Set `statusLabel` to your own word (Online, Degraded). It does not announce changes: use a live region where a change matters.
