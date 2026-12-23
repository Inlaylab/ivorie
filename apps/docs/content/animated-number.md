---
title: Animated number
description: A number that counts or rolls to its new value.
section: component
entry: '@inlaylab/ivorie/animated-number'
---

## Usage

```ts
import { IvAnimatedNumber } from '@inlaylab/ivorie/animated-number';
```

```html
<iv-animated-number [value]="revenue()" [format]="{ style: 'currency', currency: 'USD' }" />
```

## Examples

### Rolling digits

With `animation="roll"`, each digit slides to its new value. Signs, separators and units stay still.

<!-- demo: animated-number-roll -->

## API

### iv-animated-number

| Name | Type | Default | Description |
|---|---|---|---|
| `value` | `number` | required | The number to show. |
| `from` | `number` | | Where the first count starts, for a number below the screen. |
| `format` | `Intl.NumberFormatOptions` | `{}` | Currency, percent, compact and so on. The locale is `LOCALE_ID`. |
| `duration` | `number` | `800` | Milliseconds for one count or roll. |
| `animation` | `'count' \| 'roll'` | `'count'` | `count` steps through the numbers between. `roll` slides each digit. |
| `class` | `string` | | Extra classes. |

## Accessibility

Screen readers read the final number, not the steps. Under reduced motion the number changes at once. The count is not announced: use a live region if the change matters.

## Notes

The server renders the final number. A number already on screen when the page opens does not jump back to `from`.
