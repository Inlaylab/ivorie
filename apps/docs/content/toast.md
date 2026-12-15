---
title: Toast
description: Short messages that close on their own.
section: component
entry: '@inlaylab/ivorie/toast'
---

Short messages in a corner of the screen, stacked newest in front. Hover or focus spreads the stack. They close after a delay, or with a swipe toward the edge.

## Usage

```ts
import { IvToastService, provideIvToast } from '@inlaylab/ivorie/toast';

export const appConfig: ApplicationConfig = {
  providers: [provideIvToast()], // or provideIvToast({ position: 'top-center' })
};
```

```ts
const toast = inject(IvToastService);

const id = toast.show('Saved', 'success');
toast.show('Message archived', 'info', {
  description: 'Moved to Archive.',
  action: { label: 'Undo', onClick: () => restore() },
});
toast.show('Could not save', 'destructive', { duration: 0 }); // 0 = stays until dismissed
toast.dismiss(id);
toast.dismissAll();

// A spinner that stays until you change it.
const saving = toast.loading('Saving');
toast.update(saving, { message: 'Saved', variant: 'success' });

// The same, from a promise.
toast.promise(save(), {
  loading: 'Saving',
  success: (draft) => `Saved ${draft.title}`,
  error: 'Could not save',
});
```

## Examples

### Variants

<!-- demo: toast-variants -->

### Persistent

<!-- demo: toast-persistent -->

### Promise

`promise()` shows a loading toast, then the same toast becomes success or error.

<!-- demo: toast-promise -->

## API

Every part also accepts `class`.

### IvToastService

| Method | Signature | Description |
|---|---|---|
| `show` | `(message: string, variant: ToastVariant, opts?: ToastOptions) => string` | Adds a toast. Returns its id. |
| `loading` | `(message: string, opts?: ToastOptions) => string` | Adds a toast with a spinner. It stays until updated or dismissed. |
| `update` | `(id: string, patch: ToastOptions & { message?, variant? }) => void` | Changes an open toast. A new variant brings its own duration. A closed toast stays closed. |
| `promise` | `<T>(promise: Promise<T>, messages: ToastPromiseMessages<T>, opts?: ToastOptions) => string` | A loading toast, then success or error. `messages` is `{ loading, success, error }`; success and error can be functions of the result or the reason. |
| `dismiss` | `(id: string) => void` | Removes one toast. Unknown ids are ignored. |
| `dismissAll` | `() => void` | Removes every toast. |

| Member | Type | Description |
|---|---|---|
| `toasts` | `Signal<ToastItem[]>` | Current toasts. |
| `toasts$` | `Observable<ToastItem[]>` | Same, via `toObservable`. It emits asynchronously, once per change-detection flush. |

`ToastVariant` is `'success' | 'destructive' | 'info' | 'warning' | 'loading'`.

`ToastOptions`:

| Name | Type | Default | Description |
|---|---|---|---|
| `duration` | `number` | by variant | Ms until auto-close. `0` stays. Defaults: success 3000, info 5000, warning 6000, destructive 10000, loading 0. |
| `description` | `string` | — | A second, quieter line under the message. Plain text. |
| `action` | `ToastAction` | — | `{ label, onClick }`: a button that runs `onClick`, then closes the toast. |
| `icon` | `string` | variant icon | Legacy names: `check_circle`, `error`, `warning`, `info`. Anything else uses the variant icon. |

`ToastItem` is `{ id, message, variant, icon?, duration, description?, action? }`.

### provideIvToast

Environment provider. Mounts the toast container on `document.body` in the browser. On the server it does nothing. `provideIvToast({ position })` places it.

### iv-toast-container

Renders the toasts.

| Name | Type | Default | Description |
|---|---|---|---|
| `position` | `ToastPosition` | `'bottom-right'` | `top-left`, `top-center`, `top-right`, `bottom-left`, `bottom-center` or `bottom-right`. A top stack grows down. |

### iv-toast

Renders one toast. Used by the container.

| Name | Type | Default | Description |
|---|---|---|---|
| `toast` | `ToastItem` | required | The toast to render. |
| `swipe` | `'left' \| 'right' \| 'up' \| 'down'` | `'right'` | The way a swipe closes it. The container sets it from its position. |

Outputs:

| Name | Payload | Description |
|---|---|---|
| `close` | `void` | Fires when the close button or the action is pressed, or a swipe closes it. |
| `heightChange` | `number` | The toast's height in px, on render and on resize. The container stacks the toasts with it. |

## Accessibility

- The container is a `region` named "Notifications". Each toast is its own live region.
- `destructive` toasts use `role="alert"` and `aria-live="assertive"`. Others use `role="status"` and `aria-live="polite"`.
- The close button has `aria-label="Dismiss"`.
- Hover, focus or a drag holds the timer, so a toast never closes under the user (WCAG 2.2.1).
- When a toast with focus closes by its action or close button, focus goes back to where it was before it entered the toasts.
- A drag of 45 px toward the edge, or a quick flick, closes the toast. A press on a button stays a click. The close button does the same by keyboard.

## Notes

- Use `provideIvToast()` or place `<iv-toast-container />` yourself, not both. The provider skips its own only if a container is on the page at first render. A container in a lazy route or `@defer` block would be a second one.
- `message` may hold HTML. Angular sanitizes it: scripts and event attributes are removed.
