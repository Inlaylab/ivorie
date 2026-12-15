---
title: Code block
description: Code with a title, a copy button, line numbers and your highlighter.
section: component
entry: '@inlaylab/ivorie/code-block'
---

Ports the shadcn/ui `CodeBlock`. It ships no highlighter: plain code by default, colored by the one you provide.

## Usage

```ts
import { IV_CODE_BLOCK_IMPORTS } from '@inlaylab/ivorie/code-block';
```

```html
<iv-code-block>
  <iv-code-block-header>
    <iv-code-block-title>app.config.ts</iv-code-block-title>
    <iv-code-block-actions><button ivCodeBlockCopyButton [value]="code"></button></iv-code-block-actions>
  </iv-code-block-header>
  <pre ivCodeBlockContent [code]="code" language="ts" lineNumbers></pre>
</iv-code-block>
```

## Highlighting

Provide a function that turns code into tokens, one array per line. Ivorie renders the tokens as text, so no HTML from the highlighter reaches the page. With [Shiki](https://shiki.style):

```ts
import { provideIvHighlighter } from '@inlaylab/ivorie/code-block';
import { codeToTokens } from 'shiki';

export const appConfig: ApplicationConfig = {
  providers: [
    provideIvHighlighter(async (code, language) => {
      const { tokens } = await codeToTokens(code, { lang: language as never, themes: { light: 'github-light', dark: 'github-dark' } });
      return tokens.map((line) => line.map((t) => ({ content: t.content, style: t.htmlStyle as Record<string, string> })));
    }),
  ],
};
```

Until the tokens arrive, the code shows plain. With two themes, Shiki sets `--shiki-dark`; switch to it in dark mode:

```css
.dark [data-slot='code-block-code'] span { color: var(--shiki-dark) !important; }
```

## Examples

### Terminal

A header with an icon names the block. Plain text keeps the block's own color.

<!-- demo: code-block-terminal -->

### Actions

Extra buttons sit next to copy: wrap long lines, download the file.

<!-- demo: code-block-actions -->

### Diff

Project `iv-code-block-line` rows and mark each one `added` or `removed`.

<!-- demo: code-block-diff -->

### Error

`variant="destructive"` for failed output. `wrap` keeps a long stack trace on screen.

<!-- demo: code-block-error -->

### Logs

`size="sm"` and a max height for long output; the block scrolls.

<!-- demo: code-block-logs -->

## API

Every part also accepts `class`.

### iv-code-block

| Name | Type | Default | Description |
|---|---|---|---|
| `variant` | `'default' \| 'destructive'` | `'default'` | `destructive` for errors and failed output. |
| `size` | `'default' \| 'sm'` | `'default'` | The size. |

### pre[ivCodeBlockContent]

| Name | Type | Default | Description |
|---|---|---|---|
| `code` | `string` | — | The code. Without it, project `iv-code-block-line` rows. |
| `language` | `string` | `'text'` | Passed to the highlighter. |
| `lineNumbers` | `boolean` | `false` | Numbers the lines. |
| `startLine` | `number` | `1` | The first line's number. |
| `wrap` | `boolean` | `false` | Wraps long lines instead of scrolling sideways. |

### iv-code-block-line

One line, for diffs. Project the lines yourself and leave out `code`.

| Name | Type | Default | Description |
|---|---|---|---|
| `variant` | `'default' \| 'added' \| 'removed' \| 'highlighted'` | `'default'` | Marks the line. |

### button[ivCodeBlockCopyButton]

| Name | Type | Default | Description |
|---|---|---|---|
| `value` | `string` | — | Required. The text to copy. |
| `variant`, `size` | as on [button](docs/button) | `'ghost'`, `'icon-xs'` | The look. |

### iv-code-block-header, iv-code-block-title, iv-code-block-actions, iv-code-block-footer

The bar above, the file name, the buttons, and the bar below. Actions placed straight in `iv-code-block` float in its corner and show on hover or focus.

### provideIvHighlighter(fn)

`fn(code, language)` returns `IvCodeToken[][]` or a promise of it. `IvCodeToken` is `{ content: string; style?: Record<string, string>; class?: string }`.

## Accessibility

- The `pre` is focusable, so keyboard users can scroll long lines. It is always left to right.
- Line numbers come from CSS counters, so they are not copied or read with the code.
- The copy button is named "Copy", then "Copied" for two seconds, and a live region announces it.
- `added` and `removed` lines show by color. Keep the `+` and `-` in the text if the difference matters.
