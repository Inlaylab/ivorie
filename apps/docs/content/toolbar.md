---
title: Toolbar
description: A set of controls with one tab stop.
section: component
entry: '@inlaylab/ivorie/toolbar'
---

## Usage

```ts
import { IvButton } from '@inlaylab/ivorie/button';
import { IV_TOOLBAR_IMPORTS } from '@inlaylab/ivorie/toolbar';
```

```html
<div ivToolbar aria-label="Formatting">
  <button ivButton variant="ghost" ivToolbarButton>Bold</button>
  <button ivButton variant="ghost" ivToolbarButton>Italic</button>
  <div ivToolbarSeparator></div>
  <div ivToolbarGroup aria-label="History">
    <button ivButton variant="ghost" ivToolbarButton>Undo</button>
    <button ivButton variant="ghost" ivToolbarButton disabled>Redo</button>
  </div>
</div>
```

## API

Install `@angular/aria` with it. Every part except `ivToolbarButton` accepts `class`.

### ivToolbar

| Name | Type | Default | Description |
|---|---|---|---|
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | Layout and the arrow keys that move. |
| `wrap` | `boolean` | `true` | The last control leads back to the first. |
| `softDisabled` | `boolean` | `true` | Disabled controls can still take focus. |
| `disabled` | `boolean` | `false` | Disables every control. |

### button[ivToolbarButton], a[ivToolbarButton]

| Name | Type | Default | Description |
|---|---|---|---|
| `disabled` | `boolean` | `false` | The control does nothing when clicked. |
| `id` | `string` | generated | Id of the element. |

### ivToolbarGroup

| Name | Type | Default | Description |
|---|---|---|---|
| `disabled` | `boolean` | `false` | Disables the controls in the group. |

### ivToolbarSeparator

A line between controls. It has no inputs but `class`.

## Accessibility

The toolbar has the `toolbar` role. Give it a name with `aria-label`.

| Key | Action |
|---|---|
| Tab | Enters the toolbar on one control, then leaves it. |
| Left and Right | Move between controls. Up and Down when vertical. |
| Home and End | First and last control. |

A disabled control stays focusable, so people can find it. Its click is stopped. Set `softDisabled` to `false` to skip it instead.

## Notes

The toolbar uses the arrow keys, so keep text fields out of it. Write `type="button"` on a plain `button` without `ivButton`.
