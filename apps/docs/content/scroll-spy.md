---
title: Scroll spy
description: A table of contents that follows the scroll.
section: component
entry: '@inlaylab/ivorie/scroll-spy'
---

## Usage

```ts
import { IV_SCROLL_SPY_IMPORTS } from '@inlaylab/ivorie/scroll-spy';
```

```html
<nav ivScrollSpy aria-label="On this page">
  <a ivScrollSpyLink href="/guide#install">Install</a>
  <a ivScrollSpyLink href="/guide#usage">Usage</a>
</nav>
```

## API

### [ivScrollSpy]

| Name | Type | Default | Description |
|---|---|---|---|
| `rootMargin` | `string` | `'0px 0px -60% 0px'` | The part of the screen that counts, as an IntersectionObserver margin. |

### a[ivScrollSpyLink]

| Name | Type | Default | Description |
|---|---|---|---|
| `class` | `string` | | Extra classes. |

## Accessibility

The marked link has `aria-current="location"`. Name the `nav`.

## Notes

The link's `href` ends in `#id` of a section. In a routed app give the full path, or use `routerLink` with `fragment`.
