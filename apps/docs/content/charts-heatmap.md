---
title: Heatmaps
description: Heatmap examples: a calendar of days and a cohort grid.
section: charts
---

`iv-heatmap` is one component with two modes. It needs no `iv-chart` around it. See [Chart](docs/chart) for its inputs.

```ts
import { IV_CHART_IMPORTS } from '@inlaylab/ivorie/chart';
```

### Calendar

A column per week and a row per weekday, from the first date to the last.

<!-- demo: chart-heatmap-calendar -->

### Cohort

A row per cohort. Each cell shows its value.

<!-- demo: chart-heatmap-cohort -->
