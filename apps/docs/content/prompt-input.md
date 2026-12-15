---
title: Prompt input
description: The box where people write to a model, with attachments, a model picker and Stop.
section: component
entry: '@inlaylab/ivorie/prompt-input'
---

An Ivorie part. The field grows with its text. Files come in by paste, drop or the attach button. While a reply is on its way, Send turns into Stop.

## Usage

```ts
import { IV_PROMPT_INPUT_IMPORTS } from '@inlaylab/ivorie/prompt-input';
```

```html
<form ivPromptInput [status]="status()" (send)="send($event)" (stop)="stop()">
  <iv-prompt-input-attachments />
  <textarea ivPromptInputTextarea placeholder="Ask anything"></textarea>
  <iv-prompt-input-toolbar>
    <iv-prompt-input-tools>
      <button ivPromptInputAttach></button>
    </iv-prompt-input-tools>
    <button ivPromptInputSubmit></button>
  </iv-prompt-input-toolbar>
</form>
```

```ts
send({ text, files }: PromptInputMessage) {
  // Post them to your model. The box has already cleared itself.
}
```

Put a model picker or a mode selector in `iv-prompt-input-tools`, as in the example above.

To suggest files or commands when the reader types `@` or `/`, add `ivMention` to the textarea. See [Mention](docs/mention).

## API

Every part also accepts `class`.

### form[ivPromptInput]

| Name | Type | Default | Description |
|---|---|---|---|
| `value` | `string` | `''` | The text. Two-way bindable. |
| `files` | `File[]` | `[]` | The attached files. Two-way bindable. |
| `status` | `'ready' \| 'submitted' \| 'streaming' \| 'error'` | `'ready'` | `submitted` and `streaming` turn Send into Stop. The names match the AI SDKs. |
| `accept` | `string` | — | File types to take, as on `<input type="file">`: `image/*,.pdf`. |
| `multiple` | `boolean` | `true` | Off, a new file replaces the old one. |
| `disabled` | `boolean` | `false` | Turns the field and buttons off. |

| Output | Payload | Description |
|---|---|---|
| `send` | `{ text: string; files: File[] }` | The reader sent. The box clears. |
| `stop` | `void` | The reader pressed Stop. |
| `rejected` | `File[]` | Dropped or pasted files that `accept` turned away. Tell the reader why. |

Methods: `submit()`, `addFiles(files)`, `removeFile(file)`, `openFilePicker()`. It sets `data-status` and, while a file is dragged over it, `data-dragging`.

### textarea[ivPromptInputTextarea]

The field. Enter sends, Shift+Enter starts a new line, and pasted files are attached. Named "Message" unless you set `aria-label`.

### iv-prompt-input-attachments

The attached files, each with a remove button. Images show a preview. It hides while there are none.

### iv-prompt-input-toolbar, iv-prompt-input-tools

The row under the field, and the group on its start side for tools.

### button[ivPromptInputAttach]

Opens the file picker. A paperclip, named "Add files", unless you give it content. `variant` and `size` as on [button](docs/button).

### button[ivPromptInputSubmit]

Send, or Stop while busy. Disabled until there is text or a file. `variant` and `size` as on [button](docs/button).

## Keyboard

| Key | Action |
|---|---|
| Enter | Sends. Does nothing while a reply is on its way. |
| Shift + Enter | New line. |

Enter that confirms an input method (Japanese, Chinese, Korean) never sends.

## Accessibility

- The field is named "Message"; the buttons are named "Add files", "Send" and "Stop".
- The form has `aria-busy="true"` while a reply is on its way.
- Each attachment's remove button names its file: "Remove brief.pdf".
- Dropping is a shortcut: the attach button does the same from the keyboard.
