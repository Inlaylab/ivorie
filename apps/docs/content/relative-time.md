---
title: Relative time
description: A date as "3 minutes ago", with the exact time in a tooltip.
section: component
entry: '@inlaylab/ivorie/relative-time'
---

Shows how long ago something happened, in the app's locale, and updates every minute. Hover or focus it for the exact time.

## Usage

```ts
import { IvRelativeTime } from '@inlaylab/ivorie/relative-time';
```

```html
<iv-relative-time [date]="message.createdAt" />
```

## Server rendering

The server and the first render in the browser show the exact time, such as "Dec 8, 2026, 12:00 PM". After hydration the text switches to "3 minutes ago". The server never guesses the reader's clock, so hydration does not change the page under it.

## API

### iv-relative-time

| Name | Type | Default | Description |
|---|---|---|---|
| `date` | `Date \| string \| number` | — | Required. A `Date`, an ISO string or a timestamp. |
| `class` | `string` | `''` | Merged on the `<time>` element. |

### relativeTime(date, now, locale)

Returns the text: the largest whole unit (year, month, week, day, hour, minute) through `Intl.RelativeTimeFormat` with `numeric: 'auto'`, so one day ago reads "yesterday". Under a minute is "now". The locale comes from `LOCALE_ID`.

## Accessibility

- It renders a `<time>` with a machine-readable `datetime`.
- It is focusable, so keyboard users can open the tooltip with the exact time.
