---
title: Color Picker
description: Pick a color with an area, hue and alpha sliders, text fields and swatches.
section: component
entry: '@inlaylab/ivorie/color-picker'
---

A saturation and brightness area, a hue slider, an alpha slider, and hex and OKLCH fields. Add swatches for preset colors. Browsers with the EyeDropper API also get a button to pick a color from the screen.

## Usage

```ts
import { IV_COLOR_PICKER_IMPORTS } from '@inlaylab/ivorie/color-picker';
```

```html
<iv-color-picker aria-label="Brand color" [(value)]="color" />
```

The value is a CSS color string: `#rrggbb`, or `#rrggbbaa` when alpha is below 1.

## Examples

### Trigger

A button with a swatch that opens the picker in a [popover](docs/popover).

<!-- demo: color-picker-trigger -->

### OKLCH

`format="oklch"` writes `oklch(L C H)` strings, ready for theme tokens.

<!-- demo: color-picker-oklch -->

### Reactive forms

<!-- demo: color-picker-reactive-forms -->

## API

Every part also accepts `class`.

### iv-color-picker

Works with `formControl`, `formControlName`, `ngModel` and Signal Forms `formField`.

| Name | Type | Default | Description |
|---|---|---|---|
| `value` | `string \| null` | `null` (black) | A hex or `oklch()` color. |
| `format` | `'hex' \| 'oklch'` | `'hex'` | Format of the value it writes. It reads both. |
| `swatches` | `string[]` | `[]` | Preset colors, shown as buttons. |
| `disabled` | `boolean` | `false` | Blocks every control. |

Outputs:

| Name | Payload | Description |
|---|---|---|
| `valueChange` | `string` | The new color. |

### iv-color-picker-trigger

A form control too. Takes `value`, `format`, `swatches`, `disabled` and `valueChange` like `iv-color-picker`.

| Name | Type | Default | Description |
|---|---|---|---|
| `aria-label` | `string` | | Names the button. The color follows: "Accent, #16a34a". |

### Color helpers

Small pure functions, exported from the same entry: `parseColor`, `formatColor`, `hexToRgba`, `rgbaToHex`, `rgbToHsv`, `hsvToRgb`, `rgbToOklch`, `oklchToRgb`.

## Accessibility

- The root is `role="group"`; give it an `aria-label`.
- The area thumb is a `role="slider"` with `aria-roledescription="2D slider"`. Its `aria-valuetext` reads "Saturation 80%, brightness 60%".
- Left and Right change saturation, Up and Down change brightness, Shift moves ten. Page Up and Page Down move brightness by ten. Home and End go to no and full saturation.
- Hue and alpha are [sliders](docs/slider) named "Hue" and "Alpha".
- The text fields apply on Enter or blur. Text that is not a color is put back.
- Swatch buttons are named by their color and use `aria-pressed` for the picked one.

## Notes

- The picker works in sRGB. An OKLCH color outside sRGB is clamped to the nearest one it can show.
- The eye dropper button shows only after render, and only where `window.EyeDropper` exists (Chromium).
