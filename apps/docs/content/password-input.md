---
title: Password Input
description: A password field with a show/hide toggle and an optional rule list with a strength meter.
section: component
entry: '@inlaylab/ivorie/password-input'
---

Built on [Input group](docs/input). With `rules`, each rule shows as met or not, and a [Meter](docs/meter) counts the met rules.

## Usage

```ts
import { IV_PASSWORD_INPUT_IMPORTS } from '@inlaylab/ivorie/password-input';
```

```html
<iv-password-input aria-label="Password" [(ngModel)]="password" />
```

## Examples

### Rules

Pass `{ label, test }` rules. The meter has one tick per rule: under half met is bad, all but one is warn, all met is good. Use `autocomplete="new-password"` on sign-up forms.

<!-- demo: password-input-rules -->

### Signal forms

<!-- demo: password-input-signal-forms -->

## API

Every part also accepts `class`.

### iv-password-input

| Name | Type | Default | Description |
|---|---|---|---|
| `value` | `string` | `''` | Value, when not used with forms. |
| `rules` | `readonly IvPasswordRule[]` | `[]` | Rules to list under the field. Empty: no list and no meter. |
| `autocomplete` | `string` | `'current-password'` | `new-password` for sign-up and change forms. |
| `placeholder` | `string \| null` | `null` | Placeholder. |
| `name` | `string \| null` | `null` | Name of the input. |
| `disabled` | `boolean` | `false` | Disables the input and the toggle. Form-disabled works too. |
| `id` | `string \| null` | `null` | Id of the input, for a `<label for>`. |
| `aria-label` / `aria-labelledby` | `string \| null` | `null` | Label for the input. |

Outputs: `valueChange` (`string`).

`IvPasswordRule` is `{ label: string; test: (value: string) => boolean }`.

Works with `ngModel`, reactive forms and signal forms (`[formField]`).

## Accessibility

The toggle is a button named "Show password" with `aria-pressed`. The rule list describes the input (`aria-describedby`), and each rule reads "met" or "not met". The meter is named "Password strength".
