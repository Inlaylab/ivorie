---
title: Message scroller
description: A chat transcript that follows new messages and keeps the reader's place.
section: component
entry: '@inlaylab/ivorie/message-scroller'
---

Ports the shadcn/ui `MessageScroller`. It follows new messages while you are at the end, stops when you scroll up, holds a new question at the top while its answer streams in, and keeps your place when older messages load above.

## Usage

```ts
import { IV_MESSAGE_SCROLLER_IMPORTS } from '@inlaylab/ivorie/message-scroller';
```

```html
<iv-message-scroller autoScroll class="h-96">
  <iv-message-scroller-viewport>
    <iv-message-scroller-content class="gap-3 p-4">
      @for (message of messages(); track message.id) {
        <iv-message-scroller-item [messageId]="message.id" [scrollAnchor]="message.role === 'user'">
          …
        </iv-message-scroller-item>
      }
    </iv-message-scroller-content>
  </iv-message-scroller-viewport>
  <button ivMessageScrollerButton></button>
</iv-message-scroller>
```

Give the scroller a height. Mark each user message as a `scrollAnchor`: when one is added, it moves to the top and stays there while the reply grows.

## API

Every part also accepts `class`.

### iv-message-scroller

| Name | Type | Default | Description |
|---|---|---|---|
| `autoScroll` | `boolean` | `false` | Follow new content while the viewport is at the end. |
| `defaultScrollPosition` | `'start' \| 'end' \| 'last-anchor'` | `'end'` | Where a saved transcript opens. `last-anchor` opens on the last user message. |
| `scrollEdgeThreshold` | `number` | `8` | Distance from an edge, in px, that still counts as at the edge. |
| `scrollPreviousItemPeek` | `number` | `64` | Pixels of the previous message kept in view above a new one. |
| `scrollMargin` | `number` | `0` | Margin for `scrollToMessage`, in px. |

Methods, through `viewChild(IvMessageScroller)` or `#scroller="ivMessageScroller"`:

| Name | Description |
|---|---|
| `scrollToEnd(options?)` | Scrolls to the newest message. |
| `scrollToStart(options?)` | Scrolls to the oldest message. |
| `scrollToMessage(id, options?)` | Scrolls to a row by `messageId`. Returns `false` for an unknown id. On an empty transcript it waits for the row. |

`options` is `{ align?: 'start' \| 'center' \| 'end' \| 'nearest'; behavior?: ScrollBehavior; scrollMargin?: number }`.

The root sets `data-scrollable="start end"`, `data-autoscrolling` while it scrolls itself, and `data-pending-scroll` until the opening position applies.

### iv-message-scroller-viewport

The scrolling area.

| Name | Type | Default | Description |
|---|---|---|---|
| `preserveScrollOnPrepend` | `boolean` | `true` | Keep the first visible message still when messages load above it. |

### iv-message-scroller-content

Holds the rows. Put only `iv-message-scroller-item` in it.

| Name | Type | Default | Description |
|---|---|---|---|
| `spacerClass` | `string` | `''` | Class for the space added below a new question. |

### iv-message-scroller-item

| Name | Type | Default | Description |
|---|---|---|---|
| `messageId` | `string` | — | A stable id, for `scrollToMessage` and for keeping your place. |
| `scrollAnchor` | `boolean` | `false` | Marks the start of a turn, usually a user message. |

### button[ivMessageScrollerButton]

Scrolls to the end, or the start with `direction="start"`. It hides while there is nothing that way. Without content it shows an arrow and the label "Scroll to end".

| Name | Type | Default | Description |
|---|---|---|---|
| `direction` | `'start' \| 'end'` | `'end'` | Which edge it scrolls to. |
| `behavior` | `ScrollBehavior` | `'smooth'` | How it scrolls. |
| `variant`, `size` | as on [button](docs/button) | `'secondary'`, `'icon-sm'` | The look. |

## Accessibility

- The viewport is a focusable `region` named "Messages", so keyboard users can scroll it with the arrow keys, Page Up and Page Down.
- The content is a `log` with `aria-relevant="additions"`: screen readers announce new messages.
- Scrolling with the wheel, touch or keys stops the auto-follow, so the page never pulls the reader away.
- A hidden scroll button is `inert` and out of the tab order. Its icon has a text label.
