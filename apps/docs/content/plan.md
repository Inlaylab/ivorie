---
title: Plan
description: An agent's task list with the status of each step.
section: component
entry: '@inlaylab/ivorie/plan'
---

Pass the steps. Pass them again as they change.

## Usage

```ts
import { IvPlan, IvPlanStep } from '@inlaylab/ivorie/plan';
```

```html
<iv-plan [steps]="steps()" />
```

## Examples

### Failed step

A failed step keeps its detail, so the reader sees why.

<!-- demo: plan-failed -->

## API

| Name | Type | Default | Description |
|---|---|---|---|
| `steps` | `IvPlanStep[]` | required | `title`, `status` (`pending`, `running`, `done`, `failed`) and an optional `detail`. |
| `label` | `string` | `'Plan'` | The heading. |
| `class` | `string` | `''` | Merged with the component's classes. |

## Accessibility

- The steps are an ordered list named by the heading, and each says its status in words.
- The count of done steps is a live status.
