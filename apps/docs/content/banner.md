---
title: Banner
description: A notice across the page that can be dismissed.
section: component
entry: '@inlaylab/ivorie/banner'
---

## Usage

```ts
import { IV_BANNER_IMPORTS } from '@inlaylab/ivorie/banner';
```

```html
<iv-banner [(open)]="open" aria-label="Maintenance">
  <p>Read only on Sunday from 02:00.</p>
  <button ivBannerClose></button>
</iv-banner>
```

## API

### iv-banner

| Name | Type | Default | Description |
|---|---|---|---|
| `open` | `boolean` (model) | `true` | Shown or dismissed. |
| `variant` | `'default' \| 'destructive'` | `'default'` | The tone. |
| `aria-label` | `string` | `'Announcement'` | Name of the region. |
| `class` | `string` | | Extra classes. |

### button[ivBannerClose]

| Name | Type | Default | Description |
|---|---|---|---|
| `aria-label` | `string` | `'Dismiss'` | The button's name. |
| `class` | `string` | | Extra classes. |

## Accessibility

It is a named region, so people can jump to it. It does not interrupt: for something urgent that appears later, use an Alert with `role="alert"`.

## Notes

Keep the dismissal yourself (storage or your API) and bind `[(open)]`.
