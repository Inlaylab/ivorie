---
title: Rating
description: Pick a score with stars or any icon, with optional half steps.
section: component
entry: '@inlaylab/ivorie/rating'
---

Hover previews the score. A click or the arrow keys set it. `0` means no rating.

## Usage

```ts
import { IvRating } from '@inlaylab/ivorie/rating';
```

```html
<iv-rating aria-label="Rating" [(value)]="stars" />
```

## Examples

### Half steps

With `allowHalf`, the first half of an item picks a half and the keys step by 0.5.

<!-- demo: rating-half -->

### Read-only

Shows any value, fractions too. Keys, clicks and hover change nothing.

<!-- demo: rating-readonly -->

### Any icon

`icon` takes an icon name, `IconData` or a Lucide `IconNode`.

<!-- demo: rating-icon -->

## API

### iv-rating

| Name | Type | Default | Description |
|---|---|---|---|
| `value` | `number` | `0` | Score, from `0` to `max`. |
| `max` | `number` | `5` | Number of items. |
| `allowHalf` | `boolean` | `false` | Allows half values. |
| `readonly` | `boolean` | `false` | Shows the value only. |
| `disabled` | `boolean` | `false` | Disables it. Form-disabled works too. |
| `icon` | `IconName \| IconData \| IconNode` | `'star'` | The icon of each item. |
| `class` | `string` | `''` | Merged on the host. |

Outputs: `valueChange` (`number`).

Works with `ngModel`, reactive forms and signal forms (`[formField]`). Give it an `aria-label` or `aria-labelledby`.

## Accessibility

WAI-ARIA has no rating pattern. Ivorie uses the slider pattern, not a radio group: the rating is one tab stop with one value, and half steps fit as 0.5 increments. A radio group would need two radios per star for halves.

- `role="slider"` with `aria-valuenow`, `aria-valuemin="0"` and `aria-valuemax`.
- ArrowRight and ArrowUp raise, ArrowLeft and ArrowDown lower. Home clears, End sets the maximum.
- Read-only sets `aria-readonly` and stays focusable, so keyboard users can reach the value.
