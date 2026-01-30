# Silver Bullet

**Silver Bullet** is a high-performance "Rapid App Development" framework for JavaScript, built for applications that demand extreme speed and scale.

It features a unique **Frequency-Aware Dispatcher** for real-time AI and high-frequency data streams, allowing you to render **1,000,000+ items** with sub-15ms latency.

## Key Features

*   **Extreme Scale**: Support for 1,000,000+ DOM nodes via the **Data Supplier** pattern and virtualization.
*   **Frequency-Aware Dispatcher**: First-class support for `stabilized` (debounce) and `paced` (throttle) actions, essential for AI Chat and Voice UI.
*   **Ultra-Fast Diffing**: Optimized **MorphDOM** integration with `<template>` parsing for <1ms patch times.
*   **Zero-Boilerplate Store**: Proxy-based state management that just works.
*   **Tailwind CSS Integration**: Built-in utilities for modern, responsive aesthetics.

## Quick Start

### Installation

```bash
npm install silver-bullet
```

### 1M Item Hello World

```javascript
import { createStore, action, mount } from 'silver-bullet';

const store = createStore({ total: 1000000 });

const App = () => `
  <div class="p-8">
    <h1 class="text-4xl font-black">Rendering ${store.total.toLocaleString()} Items</h1>
    <div class="mt-8 h-96 overflow-auto bg-slate-50 border rounded-3xl">
       <!-- Virtualize your list here -->
    </div>
  </div>
`;

mount(App, document.getElementById('root'));
```

## Documentation

*   [**Core Concepts**](./docs/index.html): Frequency-Aware Dispatcher and Store.
*   [**Architecture**](./docs/architecture/index.html): Systems design and performance policies.
*   [**API Reference**](./docs/api/index.html): Detailed documentation.
*   [**Benchmarks**](./examples/benchmark.html): Live performance validation.

## Examples

Run the feature gallery locally:

1.  `npm install`
2.  `npm run build`
3.  `npm run serve`
4.  Visit `http://localhost:3000/examples/index.html`

## License

ISC
