---
title: Device frame
description: A browser window, phone or laptop around a screenshot.
section: component
entry: '@inlaylab/ivorie/device-frame'
---

## Usage

```ts
import { IvDeviceFrame } from '@inlaylab/ivorie/device-frame';
```

```html
<iv-device-frame url="app.example.com">
  <img src="/dashboard.png" alt="Dashboard with revenue and active users" />
</iv-device-frame>
```

## API

### iv-device-frame

| Name | Type | Default | Description |
|---|---|---|---|
| `variant` | `'browser' \| 'phone' \| 'laptop'` | `'browser'` | The device. |
| `url` | `string` | | Address in the browser bar. Plain text. |
| `class` | `string` | | Extra classes, such as the width. |

## Accessibility

The frame is decoration. Give the screenshot an `alt` that says what it shows.
