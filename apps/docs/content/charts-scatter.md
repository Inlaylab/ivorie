---
title: Scatter Charts
description: Scatter and bubble chart examples.
section: charts
---

Each series is a `g[ivScatter]` with its own rows. `xKey` and `yKey` place a point, and `sizeKey` sets its area. See [Chart](docs/chart) for the parts and the API.

```ts
import { IV_CHART_IMPORTS } from '@inlaylab/ivorie/chart';
```

### Bubble

Leave out `sizeKey` for dots of one size.

<!-- demo: chart-scatter-bubble -->
