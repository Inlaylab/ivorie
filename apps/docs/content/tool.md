---
title: Tool
description: One tool call: its input, output and approval.
section: component
entry: '@inlaylab/ivorie/tool'
---

Shows what an agent called and what came back. `kind` picks the look: `terminal`, `diff`, `search` or plain.

## Usage

```ts
import { IvTool } from '@inlaylab/ivorie/tool';
```

```html
<iv-tool name="run_command" kind="terminal" status="approval" [args]="call.input" (approve)="run(call)" (deny)="skip(call)" />
```

## Examples

### Diff to approve

With `approval` the call opens, so the user reads the patch before allowing it.

<!-- demo: tool-diff -->

### States

Running, done, failed and denied calls stay folded. Open one to read it.

<!-- demo: tool-states -->

## API

| Name | Type | Default | Description |
|---|---|---|---|
| `name` | `string` | required | The tool's name. |
| `status` | `'approval' \| 'running' \| 'done' \| 'error' \| 'denied'` | `'done'` | `approval` opens it and shows the two buttons. |
| `kind` | `'generic' \| 'terminal' \| 'diff' \| 'search'` | `'generic'` | How input and output are drawn. |
| `args` | `unknown` | — | The input. For `terminal`, a command string or `{ command }`. |
| `result` | `unknown` | — | The output. For `diff`, a unified diff; for `search`, `{ title, url, snippet }[]`. |
| `approve` (output) | `void` | — | The user allowed the call. |
| `deny` (output) | `void` | — | The user refused it. |
| `class` | `string` | `''` | Merged with the component's classes. |

## Accessibility

- The header is a button with `aria-expanded`; the status is text, not color alone.
- Long output scrolls and can be focused.
