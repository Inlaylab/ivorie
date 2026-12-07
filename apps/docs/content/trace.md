---
title: Trace
description: What an agent did, one line per step, with details that open below.
section: component
entry: '@inlaylab/ivorie/trace'
---

Ports the shadcn/ui `Trace`. Show tool calls, searches and reasoning as quiet lines above a reply.

## Usage

```ts
import { IV_TRACE_IMPORTS } from '@inlaylab/ivorie/trace';
```

```html
<iv-trace>
  <iv-trace-collapsible>
    <button ivTraceCollapsibleTrigger>
      <iv-trace-line><iv-trace-title>Thought for 6s</iv-trace-title></iv-trace-line>
    </button>
    <iv-trace-collapsible-content>The test fails on Windows only.</iv-trace-collapsible-content>
  </iv-trace-collapsible>
  <iv-trace-line status="running">
    <iv-trace-icon><ng-icon [svg]="pencil" size="16" /></iv-trace-icon>
    <iv-trace-title>Editing paths.ts</iv-trace-title>
    <iv-trace-description>2s</iv-trace-description>
  </iv-trace-line>
</iv-trace>
```

## Examples

### Tool calls

A collapsible line opens to show what a tool did: a diff, or a command and its output.

<!-- demo: trace-tool-calls -->

### Sources

The pages a search read, as links.

<!-- demo: trace-sources -->

## API

Every part also accepts `class`.

### iv-trace

Stacks the steps. Lines inside a link or a button become clickable. No inputs.

### iv-trace-line

| Name | Type | Default | Description |
|---|---|---|---|
| `status` | `'running' \| 'error' \| 'pending'` | — | `running` shimmers the title, `error` turns the line red, `pending` dims it. |

### iv-trace-icon, iv-trace-title, iv-trace-description

An icon, hidden from screen readers; the step; a short detail such as a time or a count. No inputs.

### iv-trace-collapsible

| Name | Type | Default | Description |
|---|---|---|---|
| `open` | `boolean` | `false` | Open state. Two-way bindable with `[(open)]`. |

### button[ivTraceCollapsibleTrigger]

Opens the details. Put a trace line in it; a chevron follows and turns when open.

### iv-trace-collapsible-content

The details. Its `class` styles the inner box.

## Accessibility

- The trigger is a `button` with `aria-expanded` and `aria-controls`.
- Closed details are `inert`.
- `status` shows by color and motion only. Say it in the title too, such as "Ran the tests" with "2 failed". The shimmer stops under `prefers-reduced-motion`.
