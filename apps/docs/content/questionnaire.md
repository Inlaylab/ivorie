---
title: Questionnaire
description: Questions one at a time on a native form, for an agent that needs answers.
section: component
entry: '@inlaylab/ivorie/questionnaire'
---

Ports the shadcn/ui `Questionnaire`. It is a `<form>`: each question is a `<fieldset>`, and the answers are read with `FormData`.

## Usage

```ts
import { IV_QUESTIONNAIRE_IMPORTS } from '@inlaylab/ivorie/questionnaire';
```

```html
<form ivQuestionnaire (submitted)="send($event)">
  <iv-questionnaire-progress />
  <fieldset ivQuestionnaireItem name="framework" required>
    <legend ivQuestionnaireTitle>Which framework do you build with?</legend>
    <iv-questionnaire-choices>
      <label ivQuestionnaireChoice value="angular">Angular</label>
      <label ivQuestionnaireChoice value="analog">Analog</label>
      <input ivQuestionnaireInput aria-label="Another framework" />
    </iv-questionnaire-choices>
    <p ivQuestionnaireError></p>
  </fieldset>
  <iv-questionnaire-actions>
    <button ivQuestionnairePrevious></button>
    <button ivQuestionnaireSkip></button>
    <button ivQuestionnaireNext></button>
    <button ivQuestionnaireSubmit></button>
  </iv-questionnaire-actions>
</form>
```

```ts
send(event: SubmitEvent) {
  event.preventDefault();
  const answers = new FormData(event.target as HTMLFormElement);
}
```

Listen to `(submitted)`, not `(submit)`: it fires only when every question is answered, or skipped if optional.

## API

Every part also accepts `class`.

### form[ivQuestionnaire]

| Name | Type | Default | Description |
|---|---|---|---|
| `item` | `string \| null` | `null` | The `name` of the question on screen; the first when unset. Two-way bindable. |
| `shortcuts` | `'letters' \| 'numbers' \| null` | `null` | Keys that pick a choice: A–Z or 1–9. |

| Output | Payload | Description |
|---|---|---|
| `submitted` | `SubmitEvent` | Every question is answered or skipped. |
| `itemChange` | `string \| null` | The question on screen changed. |

### fieldset[ivQuestionnaireItem]

| Name | Type | Default | Description |
|---|---|---|---|
| `name` | `string` | — | Required. The answer's name in the form data. |
| `required` | `boolean` | `false` | Must be answered. Otherwise it can be skipped. |
| `multiple` | `boolean` | `false` | Checkboxes instead of radios. |
| `disabled` | `boolean` | `false` | Leaves the question out. |
| `invalid` | `boolean` | `false` | Marks the answer wrong from outside, such as after a server check. |

It sets `data-status="unanswered" | "answered" | "skipped"`.

### label[ivQuestionnaireChoice]

One answer. Its content is the label; add `iv-questionnaire-choice-description` for a second line.

| Name | Type | Default | Description |
|---|---|---|---|
| `value` | `string` | — | Required. The value sent with the form. |
| `defaultChecked` | `boolean` | `false` | Picked on first render and after a form reset. |
| `disabled` | `boolean` | `false` | Can't be picked. |

### input[ivQuestionnaireInput]

A typed answer. Once filled, it is the answer and is sent under the question's name. Set `type`, `placeholder` and `aria-label` as on any input.

### The rest

- `iv-questionnaire-progress`: "Question 2 of 5". Give it content to word it differently.
- `legend[ivQuestionnaireTitle]`, `p[ivQuestionnaireDescription]`: the question and its help.
- `iv-questionnaire-choices`: holds the choices and the input.
- `p[ivQuestionnaireError]`: shows after a failed Next or Submit. Give it content to change the text.
- `iv-questionnaire-actions` and the buttons `ivQuestionnairePrevious`, `ivQuestionnaireSkip`, `ivQuestionnaireNext`, `ivQuestionnaireSubmit`. Each shows only when it applies; `variant` and `size` as on [button](docs/button).

## Keyboard

| Key | Action |
|---|---|
| Enter | On a picked choice or a filled input: next question, or submit on the last. |
| Ctrl + Enter, ⌘ + Enter | Next question, or submit on the last. |
| Arrow Up, Arrow Down | Move between answers. |
| Arrow Left, Arrow Right | Previous or next question, when focus is not in a text field or a radio group. |
| A–Z or 1–9 | Pick a choice, with `shortcuts` set. |

## Accessibility

- Each question is a `fieldset` named by its `legend`; the description and, when shown, the error are linked with `aria-describedby`.
- The error has `role="alert"`, and focus moves to the first answer to fix.
- The progress is a `progressbar` with `aria-valuetext` such as "Question 2 of 5".
- Hidden questions and buttons are `inert`. Each question lists its keys in `aria-keyshortcuts`.
