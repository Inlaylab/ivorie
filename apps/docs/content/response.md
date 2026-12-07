---
title: Response
description: A model's reply as Markdown, safe to render while it streams.
section: component
entry: '@inlaylab/ivorie/response'
---

Renders a model's Markdown reply. It ships no Markdown parser: plain text by default, HTML from the parser you provide. While the reply streams, it closes open code fences and marks first, so half a reply looks like the whole one.

## Usage

```ts
import { IvResponse } from '@inlaylab/ivorie/response';
```

```html
<iv-response [content]="reply()" [streaming]="status() === 'streaming'" />
```

## Markdown

Provide a function that turns Markdown into HTML. With [marked](https://marked.js.org):

```ts
import { provideIvMarkdown } from '@inlaylab/ivorie/response';
import { marked } from 'marked';

export const appConfig: ApplicationConfig = {
  providers: [provideIvMarkdown((markdown) => marked.parse(markdown, { async: false }))],
};
```

Angular sanitizes the HTML before it reaches the page: scripts, event handlers and `javascript:` links are removed. A model's reply is untrusted text, so do not bypass the sanitizer.

Without a provider, the reply shows as plain text: escaped, a paragraph per blank line, a line break per newline.

## Streaming

Set `streaming` while text is still coming. Before each render, `closeMarkdown` closes what the cut left open:

- an open code fence gets its closing fence;
- open `**`, `*`, `~~` and inline code get their closers, innermost first;
- a mark with nothing after it yet is dropped;
- a link still waiting for its address shows as its text, and an image is left out.

`_` is left alone: in names like `snake_case` it is not emphasis. `closeMarkdown` is exported if you render Markdown yourself.

## API

### iv-response

| Name | Type | Default | Description |
|---|---|---|---|
| `content` | `string` | `''` | The Markdown so far. |
| `streaming` | `boolean` | `false` | More text is coming. Closes open Markdown and sets `aria-busy`. |
| `class` | `string` | `''` | Merged with the theme's classes. |

### provideIvMarkdown(fn)

`fn(markdown)` returns HTML as a string. It runs on every change, so keep it synchronous and fast.

### closeMarkdown(markdown)

Returns the Markdown with open fences and marks closed. Finished Markdown comes back unchanged.

## Accessibility

- `aria-busy` is `true` while streaming, so screen readers wait for the whole reply instead of reading each change.
- Headings, lists, tables and links keep their meaning, because they render as real HTML elements.
- To announce a finished reply, put the message list in a live region, as [message scroller](docs/message-scroller) does.
