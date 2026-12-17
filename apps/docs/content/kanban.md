---
title: Kanban
description: Columns of cards that people move.
section: component
entry: '@inlaylab/ivorie/kanban'
---

## Usage

```ts
import { IvKanban, IvKanbanColumn } from '@inlaylab/ivorie/kanban';
```

```html
<iv-kanban aria-label="Sprint" [(columns)]="columns" [itemKey]="ticketKey" [itemLabel]="ticketTitle" (moved)="save($event)">
  <ng-template let-ticket>{{ ticket.title }}</ng-template>
</iv-kanban>
```

## API

### iv-kanban

The `ng-template` draws one card. It gets the card as `let-item` and its column as `let-column="column"`.

| Name | Type | Default | Description |
|---|---|---|---|
| `columns` | `IvKanbanColumn<T>[]`: `id`, `title`, `items` | required | The board. Two-way. |
| `itemKey` | `(item: T) => unknown` | required | A stable value per card, unique on the whole board. |
| `itemLabel` | `(item: T) => string` | required | The name of a card, for its handle and the announcements. |
| `messages` | `Partial<IvKanbanMessages>` | English | The handle name, count, instructions and announcements. |
| `aria-label` | `string` | `'Board'` | Name of the board. |
| `class` | `string` | | Extra classes for the board. |

Outputs:

| Name | Payload | Description |
|---|---|---|
| `moved` | `IvKanbanMove<T>`: `item`, `fromColumn`, `toColumn`, `fromIndex`, `toIndex` | One finished move. A cancelled move is not reported. |

## Accessibility

Each card has a handle button.

| Key | Action |
|---|---|
| Space or Enter | Picks up the card, or drops it. |
| Up and down | Move the card in its column. |
| Left and right | Move the card to the next column. |
| Escape | Puts the card back. |

Every step is announced. Focus stays on the handle of the moved card. Column headings show the count.

## Notes

`columns` changes on every keyboard step. Save on `moved`.

With a pointer, drag any part of a card. On touch, hold the card for a moment, so a swipe still scrolls. The board scrolls sideways when the columns do not fit.
