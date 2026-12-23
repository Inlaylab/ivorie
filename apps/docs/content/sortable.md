---
title: Sortable
description: A list or grid that people reorder.
section: component
entry: '@inlaylab/ivorie/sortable'
---

## Usage

```ts
import { IvSortable } from '@inlaylab/ivorie/sortable';
```

```html
<iv-sortable aria-label="Tasks" [(items)]="tasks" [itemKey]="taskKey" [itemLabel]="taskName" (sorted)="save()">
  <ng-template let-task>{{ task.name }}</ng-template>
</iv-sortable>
```

## API

### iv-sortable

The `ng-template` draws one item. It gets the item as `let-item` and the position as `let-i="index"`.

| Name | Type | Default | Description |
|---|---|---|---|
| `items` | `T[]` | required | The items in order. Two-way. |
| `itemKey` | `(item: T) => unknown` | required | A stable, unique value per item. |
| `itemLabel` | `(item: T) => string` | required | The name of an item, for its handle and the announcements. |
| `orientation` | `'vertical' \| 'horizontal' \| 'grid'` | `'vertical'` | The layout and the arrow keys that move. |
| `messages` | `Partial<IvSortableMessages>` | English | The handle name, instructions and announcements. |
| `aria-label` | `string` | `'Sortable list'` | Name of the list. |
| `class` | `string` | | Extra classes for the list, such as grid columns. |

Outputs:

| Name | Payload | Description |
|---|---|---|
| `sorted` | `IvSortableMove<T>`: `item`, `from`, `to` | One finished move. A cancelled move is not reported. |

## Accessibility

Each item has a handle button.

| Key | Action |
|---|---|
| Space or Enter | Picks up the item, or drops it. |
| Arrow keys | Move the item. Up and down when vertical, left and right when horizontal, all four in a grid. |
| Escape | Puts the item back. |

Every step is announced. Focus stays on the handle of the moved item. Moving focus away drops the item.

## Notes

`items` changes on every keyboard step. Save on `sorted`.

Pointer drags start from the handle, so touch scrolling works on the rest of the item.
