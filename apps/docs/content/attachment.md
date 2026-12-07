---
title: Attachment
description: A file in a composer or a message, with its upload state and actions.
section: component
entry: '@inlaylab/ivorie/attachment'
---

Ports the shadcn/ui `Attachment`.

## Usage

```ts
import { IV_ATTACHMENT_IMPORTS } from '@inlaylab/ivorie/attachment';
```

```html
<iv-attachment state="uploading">
  <iv-attachment-media><ng-icon [svg]="fileIcon" size="16" /></iv-attachment-media>
  <iv-attachment-content>
    <iv-attachment-title>notes.md</iv-attachment-title>
    <iv-attachment-description>Uploading…</iv-attachment-description>
  </iv-attachment-content>
  <iv-attachment-actions>
    <button ivAttachmentAction aria-label="Remove notes.md"><ng-icon [svg]="x" size="16" /></button>
  </iv-attachment-actions>
</iv-attachment>
```

## Examples

### Images

`orientation="vertical"` with `variant="image"` media shows a thumbnail. The state shows upload progress and errors.

<!-- demo: attachment-images -->

## API

Every part also accepts `class`.

### iv-attachment

| Name | Type | Default | Description |
|---|---|---|---|
| `state` | `'idle' \| 'uploading' \| 'processing' \| 'error' \| 'done'` | `'done'` | Uploading and processing shimmer the title; error turns it red; idle dashes the border. |
| `size` | `'default' \| 'sm' \| 'xs'` | `'default'` | The size. |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | `vertical` puts the media above the text, for image tiles. |

### iv-attachment-media

| Name | Type | Default | Description |
|---|---|---|---|
| `variant` | `'icon' \| 'image'` | `'icon'` | `image` crops an `<img>` to a square. |

### iv-attachment-content, iv-attachment-title, iv-attachment-description, iv-attachment-actions

The text column, the file name, a detail line, and the buttons. No inputs.

### button[ivAttachmentAction]

A small button, such as remove or retry. `variant` and `size` as on [button](docs/button); ghost and `icon-xs` by default.

### button[ivAttachmentTrigger], a[ivAttachmentTrigger]

Covers the whole attachment, so a click opens or previews the file. Give it an `aria-label`.

### iv-attachment-group

A row of attachments that scrolls sideways and snaps. No inputs.

## Accessibility

- Icon-only actions and the trigger need an `aria-label` that names the file, such as "Remove notes.md".
- The state is shown by color and shimmer only. Say it in the description too, such as "Uploading…" or "Upload failed".
