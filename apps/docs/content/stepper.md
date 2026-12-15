---
title: Stepper
description: Steps through a task one panel at a time, with each step's state taken from your form.
section: component
entry: '@inlaylab/ivorie/stepper'
---

An Ivorie part. Each step shows a number, a check once completed, or an alert while invalid. The stepper never validates: bind each step's `completed` and `invalid` to its form. With `linear`, the reader cannot skip past a step that is not done.

## Usage

```ts
import { IV_STEPPER_IMPORTS } from '@inlaylab/ivorie/stepper';
```

```html
<iv-stepper #stepper [(activeStep)]="step">
  <iv-stepper-list aria-label="Checkout">
    <iv-stepper-item [completed]="step() > 0">
      <button ivStepperTrigger>
        <iv-stepper-indicator />
        <iv-stepper-title>Cart</iv-stepper-title>
        <iv-stepper-description>Check the items</iv-stepper-description>
      </button>
      <iv-stepper-separator />
    </iv-stepper-item>
    <iv-stepper-item>
      <button ivStepperTrigger>
        <iv-stepper-indicator />
        <iv-stepper-title>Payment</iv-stepper-title>
      </button>
    </iv-stepper-item>
  </iv-stepper-list>
  <iv-stepper-content>Cart panel</iv-stepper-content>
  <iv-stepper-content>Payment panel</iv-stepper-content>
</iv-stepper>
<button (click)="stepper.next()">Next</button>
```

Items and panels pair up by order: the second `iv-stepper-content` belongs to the second `iv-stepper-item`.

## Examples

### Vertical

<!-- demo: stepper-vertical -->

### Linear, with a form per step

Each step has its own `FormGroup`. `completed` follows the group's `valid`, and `invalid` shows once the reader has touched it. Next marks the open step as touched, so its errors show, and moves on only when the step is valid.

<!-- demo: stepper-linear-form -->

## API

Every part also accepts `class`.

### iv-stepper

| Name | Type | Default | Description |
|---|---|---|---|
| `activeStep` | `number` | `0` | Index of the open step, from 0. Two-way bindable. |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | Vertical puts the steps beside the panels. |
| `linear` | `boolean` | `false` | A step opens only when every step before it is completed and valid. Going back is always allowed. |

Methods: `next()`, `prev()` and `goTo(index)` return whether the step changed. `canOpen(index)` says whether a step may open now.

### iv-stepper-list

Holds the items. Give it an `aria-label` that names the task.

### iv-stepper-item

| Name | Type | Default | Description |
|---|---|---|---|
| `completed` | `boolean` | `false` | The step is done. Shows a check. |
| `invalid` | `boolean` | `false` | The step has errors. Shows an alert and blocks a linear stepper. |

It sets `data-state` to `invalid`, `active`, `completed` or `inactive`, in that order of priority. The trigger and the indicator carry the same `data-state`.

### button[ivStepperTrigger]

Opens its step on click. In a linear stepper, a step that may not open yet has `aria-disabled="true"`.

### iv-stepper-indicator, iv-stepper-title, iv-stepper-description

Go inside the trigger. The indicator shows the step number, a check or an alert.

### iv-stepper-separator

The line after a step. It sets `data-completed` once the step is completed and valid.

### iv-stepper-content

The step's panel. Panels of closed steps stay in the page, hidden, so their forms keep their values.

## Accessibility

The steps are a list of buttons, not tabs: a stepper is a sequence with progress, and the tabs pattern says nothing about order or state. The list has `role="list"`, so screen readers count the steps. The open step's button has `aria-current="step"`, and the indicator says "Completed" or "Invalid" to screen readers.

The steps keep one tab stop, as in a tab list. Left and Right move focus in a horizontal stepper, Up and Down in a vertical one. Home and End go to the first and last step. Focus wraps. Enter or Space opens the focused step. Each panel is a `region` named by its step's button, which points to it with `aria-controls`.
