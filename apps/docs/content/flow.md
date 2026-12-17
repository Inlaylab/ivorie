---
title: Flow
description: A node graph for agent and workflow views.
section: component
entry: '@inlaylab/ivorie/flow'
---

## Usage

```ts
import { IvFlow, IvFlowEdge, IvFlowNode } from '@inlaylab/ivorie/flow';
```

```html
<iv-flow aria-label="Release pipeline" [(nodes)]="nodes" [edges]="edges" />
```

A node is `{ id, label, x?, y?, status?, description? }`. `status` is `idle`, `running`, `done` or `error`. An edge is `{ from, to, label? }`, with node ids.

An `ng-template` replaces the default card:

```html
<iv-flow [(nodes)]="nodes" [edges]="edges">
  <ng-template let-node>
    <div class="bg-card w-48 rounded-lg border p-3">{{ node.label }}: {{ node.status }}</div>
  </ng-template>
</iv-flow>
```

## API

### iv-flow

| Name | Type | Default | Description |
|---|---|---|---|
| `nodes` | `IvFlowNode[]` (model) | required | The nodes. Moving one writes its `x` and `y`. |
| `edges` | `IvFlowEdge[]` | `[]` | The connections. |
| `messages` | `Partial<IvFlowMessages>` | English | Every text the graph shows or says. |
| `aria-label` | `string` | `'Flow'` | The name of the graph. |
| `class` | `string` | | Extra classes. The graph is `h-96` unless you set a height. |

## Accessibility

| Key | On the graph | On a node |
|---|---|---|
| Arrow keys | Pan | Move the node, and announce its position |
| Shift + arrow keys | Pan | Move the node in bigger steps |
| `+` and `-` | Zoom | Zoom |
| Tab | Go to the first node | Go to the next node |

Nodes take focus column by column, from left to right. A focused node pans into view. Each node says its label, status, description and what it connects to, so the lines are hidden from screen readers. Status is an icon and a word, not only a color. A custom template must show the status itself. The graph has the `application` role, so screen readers pass the arrow keys to it.

Under reduced motion the dash and the spinner do not move.

## Notes

- Nodes without `x` and `y` are placed in columns from left to right, in the direction of the edges. A cycle is cut at the edge back to the node listed first.
- Automatic placement expects cards of about 192 by 96 pixels. Set `x` and `y` for larger templates.
- The graph starts fitted. It stays fitted when its size changes, until you pan, zoom or move a node. Fit returns to that.
- Drag the background to pan. Ctrl or Meta with the wheel zooms, as does a trackpad pinch. A plain wheel scrolls the page.
- On touch screens, a swipe on the graph pans it and does not scroll the page. There is no pinch zoom; use the buttons.
- A running node shows a moving dash on its incoming edges.
- You cannot draw new edges.
