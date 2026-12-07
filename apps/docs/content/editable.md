---
title: Editable
description: Text that edits in place: click it, type, press Enter.
section: component
entry: '@inlaylab/ivorie/editable'
---

The preview shows the value. Click it, or press Enter or Space on it, to swap in an input. Enter or blur saves, Escape cancels.

## Usage

```ts
import { IvEditable } from '@inlaylab/ivorie/editable';
```

```html
<iv-editable aria-label="Board name" placeholder="Untitled board" [(value)]="name" />
```

## Examples

### Save and cancel

<!-- demo: editable-events -->

### Edit on focus

With `activateOn="focus"`, tabbing to the preview opens the input. After Enter or Escape, focus returns to the preview without opening it again.

<!-- demo: editable-focus -->

### Reactive forms

<!-- demo: editable-reactive-forms -->

## API

### iv-editable

| Name | Type | Default | Description |
|---|---|---|---|
| `value` | `string` | `''` | Value. |
| `placeholder` | `string` | `''` | Shown in the preview and the input while empty. |
| `activateOn` | `'click' \| 'focus'` | `'click'` | What opens the input. |
| `disabled` | `boolean` | `false` | Disables it. Form-disabled works too. |
| `aria-label` | `string \| null` | `null` | Names the field. The preview reads "Board name: Q3 launch plan". |
| `class` | `string` | `''` | Merged on the host. |

Outputs:

| Name | Payload | Description |
|---|---|---|
| `valueChange` | `string` | The saved value, when it changed. |
| `save` | `string` | Enter or blur saved the text. |
| `cancel` | `void` | Escape dropped the draft. |

Works with `ngModel`, reactive forms and signal forms (`[formField]`).

## Accessibility

- The preview is a button, so click, Enter and Space open the input.
- The input gets focus with its text selected. After Enter or Escape, focus returns to the preview.
- Always set `aria-label`: it names both the preview and the input.
