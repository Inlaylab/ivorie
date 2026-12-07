---
title: Theme Switcher
description: Light, dark and system, and a theme pick.
section: component
entry: '@inlaylab/ivorie/theme-switcher'
---

Puts `.dark` and `.theme-<name>` on `<html>` and remembers the choice. To avoid a flash on reload, set the class in `index.html` before Angular starts.

## Usage

```ts
import { IvThemeSwitcher } from '@inlaylab/ivorie/theme-switcher';
```

```html
<iv-theme-switcher [themes]="['slate', 'mono']" theme="slate" />
```

## Examples

### With themes

Pass the names of the themes your CSS loads.

<!-- demo: theme-switcher-themes -->

## API

| Name | Type | Default | Description |
|---|---|---|---|
| `mode` | `'light' \| 'dark' \| 'system'` | `'system'` | Two-way. |
| `theme` | `string` | `''` | Two-way: the theme's name. |
| `themes` | `string[]` | `[]` | Themes the app has loaded. Empty hides the pick. |
| `storageKey` | `string` | `'iv-theme'` | Where the choice is kept. |
| `class` | `string` | `''` | Merged with the component's classes. |

## Accessibility

- The modes are a radio group named "Color mode"; the theme pick is a native select named "Theme".
