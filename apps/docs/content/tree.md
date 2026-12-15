---
title: Tree
description: Nested items that open, close and can be selected.
section: component
entry: '@inlaylab/ivorie/tree'
---

## Usage

```ts
import { IvTree, IvTreeNode } from '@inlaylab/ivorie/tree';

const files: IvTreeNode[] = [
  { value: 'src', label: 'src', children: [{ value: 'main', label: 'main.ts' }] },
  { value: 'logs', label: 'logs', hasChildren: true },
];
```

```html
<iv-tree aria-label="Files" [nodes]="files" [(value)]="selected" [(expanded)]="open" (loadChildren)="load($event)" />
```

## API

Install `@angular/aria` with it.

### iv-tree

| Name | Type | Default | Description |
|---|---|---|---|
| `nodes` | `IvTreeNode<V>[]` | required | The data. |
| `value` | `V[]` | `[]` | Selected values, two-way. One at most without `multi`. |
| `expanded` | `V[]` | `[]` | Open branches, two-way. |
| `multi` | `boolean` | `false` | More than one item can be selected. |
| `disabled` | `boolean` | `false` | Disables the whole tree. |
| `loadingLabel` | `(label: string) => string` | `'Loading logs'` | Read to screen readers when a branch starts to load. |
| `aria-label` | `string` | | Name of the tree. |
| `aria-labelledby` | `string` | | Id of the element that names the tree. |
| `class` | `string` | | Extra classes. |

Outputs:

| Name | Payload | Description |
|---|---|---|
| `loadChildren` | `IvTreeNode<V>` | A `hasChildren` node opened and has no `children` yet. |
| `touch` | `void` | Focus left the tree. |

### IvTreeNode

| Field | Type | Description |
|---|---|---|
| `value` | `V` | Unique in the whole tree. |
| `label` | `string` | The text. Type-ahead matches it. |
| `children` | `IvTreeNode<V>[]` | The items inside. |
| `hasChildren` | `boolean` | The children are not loaded yet. |
| `disabled` | `boolean` | Cannot be selected or opened. |
| `icon` | `IconName \| IconData \| IconNode` | Drawn with [Icon](docs/icon). |

## Accessibility

Give the tree a name with `aria-label` or `aria-labelledby`.

| Key | Action |
|---|---|
| Up and Down | Previous and next visible item. |
| Right | Opens a branch, then goes to its first child. |
| Left | Closes a branch, or goes to the parent. |
| Home and End | First and last item. |
| `*` | Opens every branch on the same level. |
| Enter and Space | Select. With `multi` they add or remove. |
| Shift and Up or Down | With `multi`, extends the selection. |
| Ctrl or Cmd and A | With `multi`, selects or clears all visible items. |
| Letters | Go to the next item that starts with them. |

A click on a row selects it and opens or closes it. A click on the chevron only opens or closes. A loading branch has `aria-busy`.

## Notes

Lazy branches: on `loadChildren`, replace the node in `nodes` with a copy that has `children`. An empty array turns it into a leaf. If loading fails, close the branch: opening it again asks again.

```ts
async load(node: IvTreeNode) {
  const children = await this.api.list(node.value);
  // For a root node. Walk the data to replace a deeper one.
  this.files.update((all) => all.map((n) => (n.value === node.value ? { ...n, children } : n)));
}
```

It works with signal forms: `[formField]` binds the selected values.

The server renders the first level only. Open branches appear in the browser.
