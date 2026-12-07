---
title: File upload
description: A dropzone and a file list that check files and keep them as a form value.
section: component
entry: '@inlaylab/ivorie/file-upload'
---

An Ivorie part. Click the dropzone, press Enter or Space on it, or drop files on it. Each file is checked against `accept`, `maxSize` and `maxFiles`. The list shows a preview or icon, the name, the size and a remove button. The part never uploads: your app sends each file and passes its progress back in.

## Usage

```ts
import { IV_FILE_UPLOAD_IMPORTS } from '@inlaylab/ivorie/file-upload';
```

```html
<iv-file-upload [(value)]="files" accept="image/*,.pdf" [maxSize]="2 * 1024 * 1024">
  <iv-file-upload-dropzone>Drop files here or click to browse</iv-file-upload-dropzone>
  <iv-file-upload-list />
</iv-file-upload>
```

It is a form control: use `[(value)]`, `[formControl]`, `[(ngModel)]` or `[formField]`. The value is `File[]`.

## Examples

### Upload progress

Send each new file from `(valueChange)` and set its progress, 0 to 100, in the `progress` map. Below 100 the file shows a bar.

<!-- demo: file-upload-progress -->

### Profile photo

Without `multiple`, a new file replaces the old one. `preview(file)` on the `ivFileUpload` reference gives an image's object URL.

<!-- demo: file-upload-avatar -->

### Reactive form

<!-- demo: file-upload-form -->

## API

Every part also accepts `class`.

### iv-file-upload

| Name | Type | Default | Description |
|---|---|---|---|
| `value` | `File[]` | `[]` | The files. Two-way bindable, or bind a form control. |
| `accept` | `string` | — | File types to take, as on `<input type="file">`: `image/*,.pdf`. |
| `maxSize` | `number` | — | Largest file, in bytes. |
| `maxFiles` | `number` | — | Most files in the value. Only with `multiple`. |
| `multiple` | `boolean` | `true` | Off, a new file replaces the one there. |
| `progress` | `ReadonlyMap<File, number>` | empty | Upload progress per file, 0 to 100. Set a new map on each change. |
| `disabled` | `boolean` | `false` | Turns picking, dropping and removing off. |

| Output | Payload | Description |
|---|---|---|
| `valueChange` | `File[]` | Files were added or removed. |
| `rejected` | `FileUploadRejection[]` | Files that failed a check, each with `file` and `reason`: `'type'`, `'size'` or `'count'`. |

Methods (`#upload="ivFileUpload"`): `addFiles(files)`, `remove(file)`, `openFilePicker()`, `preview(file)`. Rejected files show in the list, with the reason, until the next pick or drop.

`formatFileSize(bytes)` is exported too: `2.5 MB`.

### iv-file-upload-dropzone

Sets `data-dragging` while files are dragged over it and `data-disabled` when off. Put your own text and icon in it.

### iv-file-upload-list

Renders each file as an [attachment](docs/attachment). Image files get a preview from an object URL, made in the browser only and revoked when the file leaves or the part is destroyed. Empty, it hides.

## Accessibility

- The dropzone is a `button` in the tab order. Enter and Space open the file picker. When off it has `aria-disabled="true"` and leaves the tab order.
- The list is a `list`. Remove buttons are named "Remove report.pdf", dismiss buttons "Dismiss report.pdf".
- Progress bars are named "Uploading report.pdf".
- A polite live region says which files were added, removed or rejected.
- Give a dropzone without text, such as a photo, an `aria-label`.
