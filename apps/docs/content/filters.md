---
title: Filters
description: A filter bar with one chip per rule and saved views.
section: component
entry: '@inlaylab/ivorie/filters'
---

The bar holds the rules. Your app applies them, with `ivApplyFilters` or in a server query.

## Usage

```ts
import { IvFilterField, IvFilterRule, IvFilters, ivApplyFilters } from '@inlaylab/ivorie/filters';
```

```html
<iv-filters [fields]="fields" [(value)]="rules" [views]="views()" (saveView)="store($event)" />
```

## API

### iv-filters

| Name | Type | Default | Description |
|---|---|---|---|
| `fields` | `IvFilterField[]` | required | What can be filtered: `{ id, label, type, options? }`. `type` is `'text'`, `'number'`, `'date'` or `'select'`. `options` is `{ value, label }[]`. |
| `value` | `IvFilterRule[]` (two-way) | `[]` | The rules: `{ field, operator, value }`. |
| `views` | `IvFilterView[]` | none | Saved views: `{ name, rules }`. Bind it, also as `[]`, to show "Save view". |
| `disabled` | `boolean` | `false` | Turns every control off. |
| `aria-label` | `string` | `'Filters'` | Name of the group. |
| `class` | `string` | `''` | Added to the host. |

Outputs:

| Name | Payload | Description |
|---|---|---|
| `saveView` | `IvFilterView` | The current rules under a name. Store it and pass it back in `views`. |

### ivApplyFilters

`ivApplyFilters(rows, rules, accessor)` returns the rows that match every rule. `accessor(row, field)` reads one field of a row.

| Field type | Operators | Rule value |
|---|---|---|
| `text` | `contains`, `not-contains`, `is`, `is-not` | `string`, matched without case |
| `number` | `is`, `is-not`, `gt`, `lt` | `number` |
| `date` | `is`, `before`, `after` | `'YYYY-MM-DD'`. A cell can be a `Date` or an ISO string. |
| `select` | `is`, `is-not` | `string[]`. A row matches `is` when it has any of them. |

A rule with an empty value filters nothing.

## Accessibility

- The bar is a named group. Each chip has two buttons: one edits the rule, one removes it.
- Enter or Space on a chip opens its editor. Escape closes it and returns focus to the chip.
- The "Add filter" and "Views" menus follow the [dropdown menu](docs/dropdown-menu) keys.
- After a removal, focus moves to the next chip, or to "Add filter".
- Added, removed, cleared, applied and saved are announced.

## Notes

- `value` works with `[formField]` signal forms.
- Rules and views are plain objects, so they can go in a URL or in storage.
