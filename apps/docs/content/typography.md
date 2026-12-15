---
title: Typography
description: Headings and long text in the theme's type.
section: component
entry: '@inlaylab/ivorie/typography'
---

## Usage

```ts
import { IvHeading, IvProse } from '@inlaylab/ivorie/typography';
```

```html
<h1 ivHeading>Release notes</h1>
<h2 ivHeading="h3">Fixes</h2>
<article ivProse [innerHTML]="html"></article>
```

## API

### [ivHeading]

| Name | Type | Default | Description |
|---|---|---|---|
| `ivHeading` | `'h1' \| 'h2' \| 'h3' \| 'h4'` | the tag | The look, when it should differ from the tag. |
| `class` | `string` | | Extra classes. |

### [ivProse]

| Name | Type | Default | Description |
|---|---|---|---|
| `class` | `string` | | Extra classes. `max-w-none` lifts the 70 character line. |

## Accessibility

Both are styles on your own elements: use the right heading level for the page outline, and change only the look with the value.
