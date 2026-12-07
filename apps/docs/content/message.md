---
title: Message
description: One message in a chat, with an avatar, a header, the content and a footer.
section: component
entry: '@inlaylab/ivorie/message'
---

Ports the shadcn/ui `Message`. It lays out a message; put a [bubble](docs/bubble), text or a response inside.

## Usage

```ts
import { IV_MESSAGE_IMPORTS } from '@inlaylab/ivorie/message';
```

```html
<iv-message>
  <iv-message-avatar>
    <iv-avatar><iv-avatar-fallback>AI</iv-avatar-fallback></iv-avatar>
  </iv-message-avatar>
  <iv-message-content>
    <iv-message-header>Assistant</iv-message-header>
    <p>Here is the summary.</p>
    <iv-message-footer>Just now</iv-message-footer>
  </iv-message-content>
</iv-message>
```

## Examples

### Actions

Copy, retry and rating buttons under a reply. A reply reads as text, without a bubble.

<!-- demo: message-actions -->

### Attachments

Files sent with a message sit above its bubble.

<!-- demo: message-attachment -->

## API

Every part also accepts `class`.

### iv-message

| Name | Type | Default | Description |
|---|---|---|---|
| `align` | `'start' \| 'end'` | `'start'` | `end` puts the message on the other side, for the reader's own messages. |

### iv-message-group

Stacks messages in a column; the theme sets the gap. No inputs.

### iv-message-avatar

Holds the sender's avatar. No inputs.

### iv-message-content

Holds the header, the body and the footer. No inputs.

### iv-message-header, iv-message-footer

A name or a time above the body; a time or actions below it. No inputs.

## Accessibility

- The parts are plain containers. Put the sender's name in the header or in the avatar's fallback, so screen readers know who wrote the message.
- In a live transcript, place messages in a [message scroller](docs/message-scroller): its content is a `log`, so new messages are announced.
