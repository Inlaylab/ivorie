---
title: Tour
description: Step-by-step coach marks that point at parts of the page.
section: component
entry: '@inlaylab/ivorie/tour'
---

## Usage

```ts
import { IvTour, IvTourStep } from '@inlaylab/ivorie/tour';
```

```html
<button ivButton (click)="open.set(true)">Show me around</button>
<iv-tour [steps]="steps" [(open)]="open" [(step)]="index" />
```

## API

### iv-tour

| Name | Type | Default | Description |
|---|---|---|---|
| `steps` | `IvTourStep[]` | required | `{ target, title, description, side? }`. |
| `open` | `boolean` (two-way) | `false` | Shows the tour. |
| `step` | `number` (two-way) | `0` | Index of the shown step. "Done" sets it back to `0`. |
| `class` | `string` | `''` | Added to the step panel. |

`target` is a CSS selector or an element. `side` is `'top'`, `'right'`, `'bottom'` (default) or `'left'`, and flips when there is no room.

## Accessibility

- Each step is a non-modal `role="dialog"`, named by its title and described by its text. The page stays usable.
- Focus moves to the dialog on each step. On close it returns to where it was, unless you moved it elsewhere.
- Escape closes the tour.
- The target is scrolled into view without animation.

## Notes

- The target gets a `data-tour-target` attribute and a highlight from the theme while its step shows.
- A target that is not found shows the step in the middle of the screen.
- To resume where the person stopped, keep `step` and set `open` again.
