---
title: Text reveal
description: Text that fades in word by word.
section: component
entry: '@inlaylab/ivorie/text-reveal'
---

## Usage

```ts
import { IvTextReveal } from '@inlaylab/ivorie/text-reveal';
```

```html
<h2><iv-text-reveal text="Ship it on Friday" /></h2>
```

## API

### iv-text-reveal

| Name | Type | Default | Description |
|---|---|---|---|
| `text` | `string` | required | The text. |
| `by` | `'word' \| 'letter'` | `'word'` | What fades in one at a time. |
| `stagger` | `number` | `30` | Milliseconds between one part and the next. |
| `class` | `string` | | Extra classes. |

## Accessibility

Screen readers read the whole string once. Under reduced motion the text shows at once.

## Notes

When `text` grows, as a streamed answer does, only the new part fades in. For Markdown use [Response](docs/response).
