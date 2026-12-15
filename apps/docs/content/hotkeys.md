---
title: Hotkeys
description: Keyboard shortcuts, their key caps and a dialog that lists them.
section: component
entry: '@inlaylab/ivorie/hotkeys'
---

## Usage

```ts
import { IV_HOTKEYS_IMPORTS, IvHotkeys } from '@inlaylab/ivorie/hotkeys';

// In a component:
const remove = inject(IvHotkeys).add('g i', () => router.navigate(['/inbox']), { description: 'Go to inbox' });
inject(DestroyRef).onDestroy(remove);
```

```html
<button ivButton ivHotkey="mod+s" hotkeyDescription="Save" (click)="save()">
  Save <iv-hotkey-keys combo="mod+s" />
</button>
<iv-hotkeys-dialog />
```

## API

### Combos

Join keys with `+`: `mod+shift+p`. `mod` is Cmd on Apple devices and Ctrl elsewhere. Other modifiers are `ctrl`, `meta`, `alt` and `shift`. Named keys follow `KeyboardEvent.key`, plus `space`, `esc`, `plus`, `up`, `down`, `left` and `right`. A space makes a sequence: `g i`. Each next key must come within one second.

### IvHotkeys

| Member | Description |
|---|---|
| `add(combo, handler, options)` | Registers a shortcut. Returns its remover. |
| `activate(scope)` | Turns a scope on. Returns the function that turns it off. |
| `shortcuts` | Signal of the shortcuts that can run now. |
| `mac` | Signal, true on Apple devices from the first render. |

Options: `description` lists the shortcut in the dialog. `scope` limits it to the time the scope is active, and a scoped shortcut wins over a global one. `inInputs` also runs it in fields. A handler that returns `false` leaves the key to the browser.

### [ivHotkey]

Focuses its element when it is a field, and clicks it otherwise.

| Name | Type | Default | Description |
|---|---|---|---|
| `ivHotkey` | `string` | required | The combo. |
| `hotkeyDescription` | `string` | | Text in the dialog. |
| `hotkeyScope` | `string` | | The scope. |
| `hotkeyInInputs` | `boolean` | `false` | Also run while the person types in a field. |

### iv-hotkey-keys

| Name | Type | Default | Description |
|---|---|---|---|
| `combo` | `string` | required | The combo to show. |
| `thenLabel` | `string` | `'then'` | The word between the keys of a sequence. |
| `class` | `string` | | Extra classes. |

### iv-hotkeys-dialog

Place it once. Call `show()` to open it from a button.

| Name | Type | Default | Description |
|---|---|---|---|
| `combo` | `string` | `'?'` | Opens the dialog. |
| `heading` | `string` | `'Keyboard shortcuts'` | Dialog title. |
| `globalLabel` | `string` | `'General'` | Group name for shortcuts without a scope. |
| `class` | `string` | | Extra classes for the dialog body. |

## Accessibility

Shortcuts are off in inputs, textareas, selects and editable text unless allowed. Enter and Space on a button or link keep their normal action. A key that another component already handled is ignored.

While a modal dialog is open, `ivHotkey` elements behind it do not answer. Handlers added with `add` still run.

`ivHotkey` sets `aria-keyshortcuts`. Key caps that are symbols have a spoken name.

Give people another way to do each action. Single-key shortcuts can clash with speech input, so keep them few.

## Notes

The server renders `Ctrl`. Apple devices switch to `⌘` after the first render.
