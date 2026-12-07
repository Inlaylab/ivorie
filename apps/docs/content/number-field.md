---
title: Number field
description: A number input with steppers, formatted for the locale.
section: component
entry: '@inlaylab/ivorie/number-field'
---

The text shows the value through `Intl.NumberFormat`, so currency, percent and the reader's separators work. Typed text is parsed back and clamped to `min` and `max` on blur or Enter.

## Usage

```ts
import { IvNumberField } from '@inlaylab/ivorie/number-field';
```

```html
<iv-number-field aria-label="Quantity" [min]="0" [max]="99" [(value)]="quantity" />
```

## Examples

### Format

`formatOptions` goes to `Intl.NumberFormat`. Percent values are fractions: `0.15` shows as `15%`.

<!-- demo: number-field-format -->

### Mouse wheel

Off by default, so scrolling the page never changes data. With `wheel` on, the wheel steps the value while the input has focus.

<!-- demo: number-field-wheel -->

### Signal forms

<!-- demo: number-field-signal-forms -->

## API

### iv-number-field

| Name | Type | Default | Description |
|---|---|---|---|
| `value` | `number \| null` | `null` | Value. `null` is empty. |
| `min` / `max` | `number \| null` | `null` | Bounds. Typed values are clamped on blur. |
| `step` | `number` | `1` | Arrow keys and steppers move by it, snapped to the grid from `min`. |
| `largeStep` | `number \| null` | `null` | PageUp and PageDown step. Defaults to ten steps. |
| `locale` | `string \| null` | `null` | Locale for format and parse. Defaults to `LOCALE_ID`. |
| `formatOptions` | `Intl.NumberFormatOptions` | `{}` | Format, e.g. `{ style: 'currency', currency: 'EUR' }`. |
| `wheel` | `boolean` | `false` | Mouse wheel steps the value while focused. |
| `disabled` | `boolean` | `false` | Disables the field. Form-disabled works too. |
| `placeholder` | `string \| null` | `null` | Placeholder of the input. |
| `id` | `string \| null` | `null` | Id of the input, for a `<label for>`. |
| `aria-label` / `aria-labelledby` | `string \| null` | `null` | Label for the input. |
| `class` | `string` | `''` | Merged on the host. |

Outputs: `valueChange` (`number | null`).

Works with `ngModel`, reactive forms and signal forms (`[formField]`).

Angular does not allow `[min]` or `[max]` next to `[formField]`. Set the bounds in the schema with `min()` and `max()`.

## Accessibility

- The input has `role="spinbutton"` with `aria-valuenow`, `aria-valuemin`, `aria-valuemax` and the formatted text as `aria-valuetext`.
- ArrowUp and ArrowDown step. PageUp and PageDown take a large step. Home and End go to `min` and `max` when set.
- The steppers are out of the tab order, like the WAI-ARIA spinbutton pattern: the keyboard does the same from the input.

## Notes

Parsing reads Latin digits only.
