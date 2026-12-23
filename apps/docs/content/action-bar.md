---
title: Action bar
description: A floating bar for the selected items.
section: component
entry: '@inlaylab/ivorie/action-bar'
---

## Usage

```ts
import { IvActionBar } from '@inlaylab/ivorie/action-bar';
```

```html
<iv-action-bar [count]="selected().length" (cleared)="clear()">
  <button ivButton variant="ghost" size="sm">Archive</button>
</iv-action-bar>
```

## API

### iv-action-bar

| Name | Type | Default | Description |
|---|---|---|---|
| `count` | `number` | required | Selected items. The bar shows above 0. |
| `countLabel` | `(count: number) => string` | `'3 selected'` | The count in words. |
| `clearLabel` | `string` | `'Clear selection'` | Name of the clear button. |
| `aria-label` | `string` | `'Selection actions'` | Name of the group. |
| `class` | `string` | | Extra classes. |

Outputs:

| Name | Payload | Description |
|---|---|---|
| `cleared` | `void` | The clear button or Escape. |

## Accessibility

The count is announced as it changes. The bar does not take focus: people reach it with Tab. Escape inside it clears.

## Notes

It is `sticky`, so put it at the end of the box that holds the list.
