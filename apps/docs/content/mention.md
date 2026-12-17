---
title: Mention
description: Suggests people, files or commands when the reader types @ or / in a text field.
section: component
entry: '@inlaylab/ivorie/mention'
---

An Ivorie part. Add `ivMention` to a textarea or input. Typing a trigger at the start of a word opens a list below the field. Picking an item writes `@label ` in place of what was typed.

## Usage

```ts
import { IV_MENTION_IMPORTS, IvMentionSources } from '@inlaylab/ivorie/mention';
```

```html
<textarea aria-label="Comment" [ivMention]="sources" (mentioned)="onMention($event)"></textarea>
```

```ts
sources: IvMentionSources = {
  '@': [{ value: 'mara', label: 'Mara', description: 'Design' }],
  '/': (query) => this.commands.search(query), // an array or a Promise of one
};
```

The keys are the triggers: `@` for people and `/` for commands, or any other single character. The text changes through an `input` event, so `formControl`, `ngModel` and Signal Forms' `formField` see it.

## Examples

### Items from a search

A function source gets the text after the trigger and returns items, or a Promise of them. Answers to an older query are dropped.

<!-- demo: mention-async -->

### In a prompt input

`ivMention` sits on `ivPromptInputTextarea` as is. While the list is open, Enter picks an item instead of sending.

<!-- demo: mention-prompt-input -->

## API

### textarea[ivMention], input[ivMention]

| Name | Type | Default | Description |
|---|---|---|---|
| `ivMention` | `IvMentionSources` | required | Item sources by trigger: `{ '@': people, '/': commands }`. A source is an array, filtered by label, or `(query) => items \| Promise<items>`. |
| `ivMentionLabel` | `string` | `'Suggestions'` | Names the list for screen readers. |

| Output | Payload | Description |
|---|---|---|
| `mentioned` | `{ trigger: string; item: IvMentionItem }` | The reader picked an item. The field already holds it. |

`IvMentionItem` is `{ value: string; label: string; description?: string }`.

The list reuses the combobox look (`cn-combobox-content`, `cn-combobox-item`), so it matches your theme. Style it further with `[data-slot="mention-content"]` and `[data-slot="mention-item"]`.

## Keyboard

| Key | Action |
|---|---|
| ArrowDown, ArrowUp | Move the highlight. Wraps. |
| Enter, Tab | Insert the highlighted item. |
| Escape | Close the list. Typing opens it again. |

## Accessibility

Focus stays in the field, as in the combobox pattern. `aria-activedescendant` names the highlighted option and `aria-controls` points to the listbox while it is open. An input also gets `role="combobox"` and `aria-expanded`. A textarea takes neither: ARIA allows no role on a textarea and no `aria-expanded` on a text box, so it keeps `aria-autocomplete="list"`, `aria-controls` and `aria-activedescendant`.

The list is created the first time it opens, never on the server.
