---
title: Sources
description: The sources of an answer, and numbered citations.
section: component
entry: '@inlaylab/ivorie/sources'
---

`iv-sources` folds the list behind a count. `iv-citation` is a number in the text that shows its source on hover or focus.

## Usage

```ts
import { IV_SOURCES_IMPORTS, IvSource } from '@inlaylab/ivorie/sources';
```

```html
<p>The limit is 600 a minute.<iv-citation [source]="sources[0]" index="1" /></p>
<iv-sources [sources]="sources" />
```

## API

### iv-sources

| Name | Type | Default | Description |
|---|---|---|---|
| `sources` | `IvSource[]` | required | `title`, `url` and an optional `snippet`. |
| `class` | `string` | `''` | Merged with the component's classes. |

### iv-citation

| Name | Type | Default | Description |
|---|---|---|---|
| `source` | `IvSource` | required | The source it points to. |
| `index` | `number` | required | The number shown. |
| `class` | `string` | `''` | Merged with the link's classes. |

## Accessibility

- A citation is a link named "Source 1: title". Its card opens on focus as well as hover.
- The count is a button with `aria-expanded`.
