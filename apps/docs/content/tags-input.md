---
title: Tags Input
description: A text input that turns entries into removable chips. The value is a list of strings.
section: component
entry: '@inlaylab/ivorie/tags-input'
---

Type a tag and press Enter or type a comma. Pasted text splits on commas and new lines.

## Usage

```ts
import { IV_TAGS_INPUT_IMPORTS } from '@inlaylab/ivorie/tags-input';
```

```html
<iv-tags-input aria-label="Labels" placeholder="Add a label" [(ngModel)]="labels" />
```

## Examples

### Validate and max

`validate` returns false to reject a tag. `max` caps the count. A rejected tag stays in the input, marked `aria-invalid`, so it can be fixed.

<!-- demo: tags-input-validate -->

### Reactive forms

<!-- demo: tags-input-reactive-forms -->

## API

Every part also accepts `class`.

### iv-tags-input

| Name | Type | Default | Description |
|---|---|---|---|
| `value` | `string[]` | `[]` | Tags, when not used with forms. |
| `max` | `number` | none | Most tags allowed. |
| `validate` | `(tag: string, tags: readonly string[]) => boolean \| null` | `null` | Returns false to reject a tag. |
| `placeholder` | `string \| null` | `null` | Placeholder of the text input. |
| `disabled` | `boolean` | `false` | Disables the input and the remove buttons. Form-disabled works too. |
| `id` | `string \| null` | `null` | Id of the text input, for a `<label for>`. |
| `aria-label` / `aria-labelledby` | `string \| null` | `null` | Label for the text input. |

Outputs: `valueChange` (`string[]`).

Works with `ngModel`, reactive forms and signal forms (`[formField]`). Tags are trimmed. Empty tags and duplicates are dropped.

## Accessibility

| Key | Action |
|---|---|
| `Enter`, `,` | Adds the typed text as a tag. Enter on empty text submits the form as usual. |
| `Backspace` (empty input) | Moves the last tag back into the input to edit it. |
| `ArrowLeft` (caret at start) | Focuses the last tag. |
| `ArrowLeft` / `ArrowRight` (on a tag) | Moves between tags; past the last tag returns to the input. |
| `Backspace` / `Delete` (on a tag) | Removes the tag. |

The text input is the only tab stop. Each remove button is named "Remove" plus the tag. Adds and removes are announced through a live region.
