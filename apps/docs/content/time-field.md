---
title: Time Field
description: Hour and minute segments you type into or step with the arrow keys.
section: component
entry: '@inlaylab/ivorie/time-field'
---

A time as segments: hour, minute, and AM/PM where the locale uses a 12-hour clock. The value is a 24-hour `"HH:mm"` string, like `<input type="time">`. Works with `ngModel`, reactive forms and signal forms.

## Usage

```ts
import { IvTimeField } from '@inlaylab/ivorie/time-field';
```

```html
<iv-time-field aria-label="Meeting time" [(ngModel)]="time" />
```

## Examples

### Hour cycle and locale

The locale picks 12 or 24 hours and the segment order. `hourCycle` overrides it.

<!-- demo: time-field-hour-cycle -->

### Reactive forms

<!-- demo: time-field-reactive-forms -->

## API

Every part also accepts `class`.

### iv-time-field

| Name | Type | Default | Description |
|---|---|---|---|
| `value` | `string \| null` | `null` | `"HH:mm"`, 24 hours. Use `ngModel` or a form control for two-way binding. |
| `hourCycle` | `12 \| 24` | from `locale` | Shows a 12-hour clock with AM/PM, or a 24-hour clock. |
| `locale` | `string` | `LOCALE_ID` | BCP 47 tag for the hour cycle, segment order and AM/PM names. |
| `disabled` | `boolean` | `false` | Takes the segments out of the tab order. Also disabled when the form control is disabled. |

Outputs:

| Name | Payload | Description |
|---|---|---|
| `valueChange` | `string \| null` | Emits `"HH:mm"` when every segment has a value, null when one is cleared. |

## Accessibility

- The host is a `role="group"`. Label it with `aria-label` or `aria-labelledby`.
- Each segment is a `role="spinbutton"` named "Hour", "Minute" or "AM/PM", with `aria-valuemin`, `aria-valuemax`, `aria-valuenow` and `aria-valuetext`. An empty segment reads "Empty".
- `ArrowUp` and `ArrowDown` step and wrap. `PageUp` and `PageDown` step 2 hours or 15 minutes. `Home` and `End` go to the lowest and highest value.
- Digits fill the segment. Focus moves on when no further digit could fit, so `9` moves on from the hour and `1` waits for a second digit.
- `A` and `P` set AM and PM. `Backspace` and `Delete` clear the segment. `ArrowLeft` and `ArrowRight` move between segments. `Tab` moves too.
- The form control is marked touched when focus leaves the field.

## Notes

- In 12-hour mode the hour cycles within its half of the day: 11 AM up is 12 AM. Change AM/PM with its own segment.
- There are no seconds and no minute step.
