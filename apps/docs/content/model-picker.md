---
title: Model Picker
description: Pick a model from a list with search.
section: component
entry: '@inlaylab/ivorie/model-picker'
---

Built on [combobox](docs/combobox). Works with forms.

## Usage

```ts
import { IvModelPicker } from '@inlaylab/ivorie/model-picker';
```

```html
<iv-model-picker [models]="models" [value]="model()" (valueChange)="model.set($event)" />
```

## Examples

### In a prompt input

Next to a [context meter](docs/context-meter) in the toolbar.

<!-- demo: model-picker-composer -->

## API

| Name | Type | Default | Description |
|---|---|---|---|
| `models` | `IvModel[]` | required | `id`, `name` and an optional `description`. |
| `value` | `string \| null` | `null` | The chosen id. |
| `disabled` | `boolean` | `false` | Turns the field off. |
| `label` | `string` | `'Model'` | Names the field for screen readers. |
| `valueChange` (output) | `string \| null` | — | The user picked a model. |
| `class` | `string` | `''` | Merged with the component's classes. |

## Accessibility

- Keyboard and ARIA are those of [combobox](docs/combobox).
