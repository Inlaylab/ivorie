---
title: Marquee
description: A row that scrolls on and on, for logos and quotes.
section: component
entry: '@inlaylab/ivorie/marquee'
---

## Usage

```ts
import { IvMarquee } from '@inlaylab/ivorie/marquee';
```

```html
<iv-marquee aria-label="Works with">
  <ng-template>
    <span>PostgreSQL</span>
    <span>Redis</span>
  </ng-template>
</iv-marquee>
```

## API

### iv-marquee

| Name | Type | Default | Description |
|---|---|---|---|
| `duration` | `number` | `30` | Seconds for one full pass. |
| `reverse` | `boolean` | `false` | Scrolls the other way. |
| `pauseLabel` | `string` | `'Pause scrolling'` | Name of the pause button. |
| `class` | `string` | | Extra classes. `[--iv-marquee-gap:2rem]` changes the gap. |

## Accessibility

It is a group: give it an `aria-label`. The second copy of the row is hidden and inert. The row stops on hover, on focus inside it and with the pause button. Under reduced motion it does not move and wraps.

## Notes

The row is an `<ng-template>` because it is drawn twice.
