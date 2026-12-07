---
title: Forms
description: Use Ivorie inputs with template-driven and reactive forms, labels and errors.
section: guide
order: 5
---

Ivorie form controls are Angular form controls. Bind them with `ngModel` or with reactive forms, the same way as a native input.

## Template-driven

Bind a value with `[(ngModel)]`. Import `FormsModule`.

<!-- demo: checkbox-ngmodel -->

## Reactive forms

Bind a control with `[formControl]` or `formControlName`. Validators, `disabled` and `touched` work as usual. Import `ReactiveFormsModule`.

<!-- demo: select-reactive-forms -->

## Signal forms

Bind a field with `[formField]`. Import `FormField` from `@angular/forms/signals`.

```ts
import { Component, signal } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { IvSwitch } from '@inlaylab/ivorie/switch';

@Component({
  selector: 'app-alerts',
  imports: [FormField, IvSwitch],
  template: `<iv-switch aria-label="Alerts" [formField]="settings.alerts" />`,
})
export class Alerts {
  readonly model = signal({ alerts: false });
  readonly settings = form(this.model);
}
```

Tested with Checkbox, Switch, Select and Slider.

## Every control

Template-driven and reactive forms work with every control:

- [Checkbox](docs/checkbox), [Switch](docs/switch) and [Radio Group](docs/radio-group)
- [Select](docs/select) and [Combobox](docs/combobox)
- [Input](docs/input), [Slider](docs/slider) and [Input OTP](docs/input-otp)
- [Number Field](docs/number-field), [Rating](docs/rating) and [Editable](docs/editable)

<!-- demo: switch-reactive-forms -->

## Labels, help and errors

Wrap a control in a field. The field links the label, the description and the error to the control, so screen readers read them together.

<!-- demo: field-error -->

See [Field](docs/field) for horizontal fields, fieldsets and separators.

## Forms in a dialog

A form in a dialog submits like any other form. The dialog closes when your code closes it, for example after a valid submit.

<!-- demo: dialog-form -->
