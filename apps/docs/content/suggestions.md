---
title: Suggestions
description: Prompt chips that put a starter prompt in the message field.
section: component
entry: '@inlaylab/ivorie/suggestions'
---

A row of prompts a user can start from. The row scrolls sideways when it runs out of room. A click emits the prompt; the app decides whether to fill the field or send it.

## Usage

```ts
import { IV_SUGGESTIONS_IMPORTS } from '@inlaylab/ivorie/suggestions';
```

```html
<iv-suggestions (pick)="draft.set($event)">
  <button ivSuggestion>Summarize last week’s incidents</button>
  <button ivSuggestion value="Draft release notes for version 2.4">Release notes</button>
</iv-suggestions>
```

Add `class="flex-wrap"` to wrap the chips onto more lines, as the [Chat 01](blocks?category=ai) block does.

## Examples

### Wrapped, with short labels

`value` sends a longer prompt than the chip shows.

<!-- demo: suggestions-wrap -->

## API

### iv-suggestions

| Name | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | `'Suggestions'` | Names the group for screen readers. |
| `class` | `string` | `''` | Merged with the component's classes. |
| `pick` (output) | `string` | — | The prompt of the chip that was clicked. |

### button[ivSuggestion]

| Name | Type | Default | Description |
|---|---|---|---|
| `value` | `string` | the button's text | The prompt to emit. |
| `variant`, `size` | as on [button](docs/button) | `'outline'`, `'sm'` | The look. |

## Accessibility

- The chips are a group named "Suggestions", and each is a real button.
- After a pick fills the field, move focus to the field so the user can edit or send it.
