---
title: Copy button
description: Copies a value, shows done and announces it.
section: component
entry: '@inlaylab/ivorie/copy-button'
---

## Usage

```ts
import { IvCopyButton } from '@inlaylab/ivorie/copy-button';
```

```html
<button ivCopyButton value="npx ivorie init"></button>
<button ivCopyButton value="npx ivorie init" label="Copy command" variant="outline" size="sm">Copy</button>
```

## API

### button[ivCopyButton]

| Name | Type | Default | Description |
|---|---|---|---|
| `value` | `string` | required | What goes to the clipboard. |
| `label` | `string` | `'Copy'` | The button's name. |
| `copiedLabel` | `string` | `'Copied'` | The name and the announcement after copying. |
| `variant` | button variant | `'ghost'` | As in Button. |
| `size` | button size | `'icon-sm'` | Use `sm` when you add text. |
| `class` | `string` | | Extra classes. |

## Accessibility

The result is announced through a live region. When you add visible text, keep that word in `label`.

## Notes

When the browser refuses the clipboard the button does not change, so the person can try again.
