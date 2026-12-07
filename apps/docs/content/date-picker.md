---
title: Date Picker
description: A text input for a date or a range, with a calendar in a popover.
section: component
entry: '@inlaylab/ivorie/date-picker'
---

Type a date in the locale's format, or open the [calendar](docs/calendar) and pick one. It picks one date or a range, can show presets next to the calendar, and works with `ngModel`, reactive forms and signal forms.

## Usage

```ts
import { IvDatePicker } from '@inlaylab/ivorie/date-picker';
```

```html
<iv-date-picker aria-label="Due date" [(ngModel)]="date" />
```

## Examples

### Range

A range shows two months on screens 768px and wider, one on narrow screens.

<!-- demo: date-picker-range -->

### Presets

<!-- demo: date-picker-presets -->

### Reactive forms

The text follows `locale`: `de-DE` reads and shows `DD.MM.YYYY`.

<!-- demo: date-picker-reactive-forms -->

## API

Every part also accepts `class`.

### iv-date-picker

| Name | Type | Default | Description |
|---|---|---|---|
| `mode` | `'single' \| 'range'` | `'single'` | One date or a range. |
| `value` | `Date \| IvDateRange \| null` | `null` | The value. Use `ngModel` or a form control for two-way binding. |
| `presets` | `IvDatePreset[]` | `[]` | Buttons next to the calendar. Each has a `label` and a `value()` function that runs on click. |
| `numberOfMonths` | `1 \| 2` | 2 for a wide range, else 1 | Months in the calendar. |
| `minDate` | `Date \| null` | `null` | Earliest day. Typed days before it are invalid. |
| `maxDate` | `Date \| null` | `null` | Latest day. |
| `disabledDate` | `((d: Date) => boolean) \| null` | `null` | Returns true for days that cannot be picked or typed. |
| `locale` | `string` | `LOCALE_ID` | BCP 47 tag for the text format and the calendar. |
| `placeholder` | `string` | locale pattern | Default: `MM/DD/YYYY` in `en-US`, `DD.MM.YYYY` in `de-DE`. |
| `disabled` | `boolean` | `false` | Disables the input and the button. Also disabled when the form control is disabled. |
| `id` | `string \| null` | `null` | Id of the text input, for a `<label for>`. |
| `aria-label` | `string \| null` | `null` | Label of the text input. |
| `aria-labelledby` | `string \| null` | `null` | Id of the element that labels the text input. |

Outputs:

| Name | Payload | Description |
|---|---|---|
| `valueChange` | `Date \| IvDateRange \| null` | Emits on a pick, a preset or typed text. |

Types: `IvDatePickerValue` is `Date | IvDateRange | null`. `IvDatePreset` is `{ label: string; value: () => Date | IvDateRange }`. `IvDateRange` comes from `@inlaylab/ivorie/calendar`.

## Accessibility

- The text input carries the label. Give it `aria-label`, `aria-labelledby`, or an `id` with a `<label for>`.
- The button is named "Choose date", or "Choose dates" in range mode. `Alt+ArrowDown` in the input opens the calendar too.
- The popover is a dialog named like the button. Focus starts on the selected day, else today. `Escape` closes it and puts focus back on the button.
- Presets are a group named "Presets".
- Text that cannot be read, or a day that is not allowed, sets `aria-invalid` on the input and keeps the last value.

## Notes

- Typed text is read on `Enter` or blur. It takes the three numbers in the locale's day, month and year order. A 4-digit first number reads as ISO (`2026-03-09`). A 2-digit year means 20xx. Empty text clears the value.
- In range mode, write two dates with a dash between them: `03/02/2026 - 03/09/2026`. Ends in the wrong order are swapped.
- Single mode closes on a pick. Range mode closes when both ends are picked.
- Digits are always Latin, so typed text and shown text match in every locale.
