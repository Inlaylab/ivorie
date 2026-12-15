---
title: Description list
description: Key and value rows for a detail page.
section: component
entry: '@inlaylab/ivorie/description-list'
---

## Usage

```ts
import { IV_DESCRIPTION_LIST_IMPORTS } from '@inlaylab/ivorie/description-list';
```

```html
<dl ivDescriptionList>
  <div ivDescriptionItem>
    <dt ivDescriptionTerm>Plan</dt>
    <dd ivDescriptionDetails>Team</dd>
  </div>
</dl>
```

## API

### dl[ivDescriptionList]

| Name | Type | Default | Description |
|---|---|---|---|
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | Term beside its details where there is room, or above. |
| `class` | `string` | | Extra classes. |

Parts: `ivDescriptionItem`, `ivDescriptionTerm`, `ivDescriptionDetails`. Each takes `class`.

## Accessibility

It is a native `dl`: screen readers pair each term with its details.

## Notes

The rows stack when the list itself is narrow, not only the window.
