---
title: JSON Viewer
description: A JSON value as a tree you can open and copy.
section: component
entry: '@inlaylab/ivorie/json-viewer'
---

Reads tool results, payloads and logs. Everything renders as text.

## Usage

```ts
import { IvJsonViewer } from '@inlaylab/ivorie/json-viewer';
```

```html
<iv-json-viewer [value]="response" [expandDepth]="2" />
```

## API

| Name | Type | Default | Description |
|---|---|---|---|
| `value` | `unknown` | required | The value to show. |
| `expandDepth` | `number` | `1` | How many levels are open at first. |
| `maxLength` | `number` | `80` | Longer strings are cut until the person asks for all. |
| `label` | `string` | `'JSON'` | Accessible name of the tree. |
| `copyLabel` | `string` | `'Copy JSON'` | Name of the button that copies the whole value. |
| `class` | `string` | `''` | Merged with the component's classes. |

## Accessibility

- It is a `tree`. One item is in the tab order.
- Up, Down, Home and End move. Right opens a branch, then moves into it. Left closes it, or moves to the parent.
- Enter or Space opens or closes a branch, or shows all of a long string.
- Control or Command and C copies the focused value.

## Notes

- A loop shows as `[Circular]`. A bigint copies as a string.
- A copied string has no quotes. Other values copy as JSON with two spaces.
- Every open node is in the page. Keep `expandDepth` low for large arrays.
