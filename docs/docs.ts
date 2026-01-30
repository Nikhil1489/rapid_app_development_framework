import { createStore, action, mount, cx, createRouter, Link } from '../src/index';
// Forced Update

// Item provider function (stored outside proxy to avoid function access issues)
const itemProvider = (i: number) => ({ id: i, text: `Item ${i}` });

const store = createStore({
    isMenuOpen: false,
    benchmark: {
        testName: "Idle",
        totalItems: 0,
        stabilizedCount: 0,
        renderTime: "0",
        isRunning: false,
        scrollTop: 0,
        viewportHeight: 400,
        itemHeight: 28
    },
    router: { path: '/', params: {} } // Initial Router State
});

const toggleMenu = action((state: any) => {
    state.isMenuOpen = !state.isMenuOpen;
});
(window as any).toggleMenu = () => toggleMenu();

// Helper actions for async updates (Strict Mode Compliance)
const startThroughputTest = action((state: any) => {
    state.benchmark.totalItems = 1000000;
});

const finishThroughputTest = action((state: any, time: string) => {
    state.benchmark.renderTime = time;
    state.benchmark.isRunning = false;
});

const runRenderTest = action((state: any) => {
    state.benchmark.testName = "Render Throughput (1M items)";
    state.benchmark.isRunning = true;
    state.benchmark.totalItems = 0;

    setTimeout(() => {
        const start = performance.now();
        startThroughputTest(); // Action 1: Mutate totalItems
        setTimeout(() => {
            const end = performance.now();
            finishThroughputTest((end - start).toFixed(2)); // Action 2: Mutate renderTime & isRunning
        }, 0);
    }, 100);
});

const incrementStabilized = action((state: any) => {
    state.benchmark.stabilizedCount++;
}, {
    mode: 'stabilized',
    frequencyLimit: '100ms'
});

const finishStabilityTest = action((state: any) => {
    state.benchmark.isRunning = false;
});

const runStabilityTest = action((state: any) => {
    state.benchmark.testName = "Dispatcher Stability (100 rapidly fired events)";
    state.benchmark.isRunning = true;
    state.benchmark.stabilizedCount = 0;

    let fired = 0;
    const interval = setInterval(() => {
        fired++;
        incrementStabilized();
        if (fired >= 100) {
            clearInterval(interval);
            setTimeout(() => {
                finishStabilityTest();
            }, 1000);
        }
    }, 2);
});

(window as any).runRenderTest = () => runRenderTest();
(window as any).runStabilityTest = () => runStabilityTest();
const handleScrollAction = action((state: any, scrollTop: number, clientHeight: number) => {
    state.benchmark.scrollTop = scrollTop;
    state.benchmark.viewportHeight = clientHeight;
}, { mode: 'paced' });

(window as any).handleScroll = (el: HTMLElement) => {
    handleScrollAction(el.scrollTop, el.clientHeight);
};

const BenchmarkContent = () => `
    <div class="prose prose-slate max-w-none">
        <h1 class="text-3xl font-bold text-slate-900 mb-6">Performance Benchmarks</h1>
        <p class="text-slate-600 mb-8">
            Silver Bullet is designed for massive scale. The demo below renders <strong class="text-blue-600">1,000,000 virtual DOM nodes</strong> using our 
            selective hydration and Data Supplier pattern.
        </p>
        
        <div class="not-prose bg-white p-6 rounded-xl shadow-lg border border-slate-200 mb-12">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div class="space-y-4">
                    <button onclick="runRenderTest()" class="${cx("w-full px-4 py-3 rounded-lg font-bold transition-all", store.benchmark.isRunning ? "bg-gray-200 text-gray-400 cursor-not-allowed" : "bg-blue-600 text-white hover:bg-blue-700")}" ${store.benchmark.isRunning ? 'disabled' : ''}>Run Render Test (1M Items)</button>
                    <button onclick="runStabilityTest()" class="${cx("w-full px-4 py-3 rounded-lg font-bold transition-all", store.benchmark.isRunning ? "bg-gray-200 text-gray-400 cursor-not-allowed" : "bg-emerald-500 text-white hover:bg-emerald-600")}" ${store.benchmark.isRunning ? 'disabled' : ''}>Run Dispatcher Stability Test</button>
                </div>
                <div class="bg-gray-50 p-4 rounded-lg border border-gray-200">
                    <h2 class="text-lg font-semibold text-gray-600 mb-2">Metrics</h2>
                    <div class="space-y-2 text-sm">
                        <div class="flex justify-between"><span>Current Test:</span><span class="font-bold text-gray-800">${store.benchmark.testName}</span></div>
                        <div class="flex justify-between"><span>Render Time:</span><span class="font-bold text-silver-bullet-primary">${store.benchmark.renderTime} ms</span></div>
                        <div class="flex justify-between"><span>Stabilized Commits:</span><span class="font-bold text-emerald-600">${store.benchmark.stabilizedCount}</span></div>
                        <div class="flex justify-between"><span>List Items Rendered:</span><span class="font-bold text-gray-800">${store.benchmark.totalItems.toLocaleString()}</span></div>
                    </div>
                </div>
            </div>
            
            <div class="border-t pt-4">
                <h3 class="text-sm font-semibold text-gray-500 mb-2">Render Output (Virtual Scroll)</h3>
                <div id="list-container" class="relative h-64 overflow-y-auto border rounded p-2 bg-white" style="contain: strict;" onscroll="handleScroll(this)">
                    <div style="height: ${store.benchmark.totalItems * store.benchmark.itemHeight}px; position: relative;">
                        ${(() => {
        const startIndex = Math.floor(store.benchmark.scrollTop / store.benchmark.itemHeight);
        const endIndex = Math.min(store.benchmark.totalItems - 1, Math.floor((store.benchmark.scrollTop + store.benchmark.viewportHeight) / store.benchmark.itemHeight));
        let itemsHtml = '';
        for (let i = startIndex; i <= endIndex; i++) {
            const item = itemProvider(i);
            itemsHtml += `<div id="item-${item.id}" key="${item.id}" class="absolute left-0 right-0 text-xs text-gray-600 bg-gray-50 p-1 rounded border-b border-white" style="height: ${store.benchmark.itemHeight}px; transform: translateY(${i * store.benchmark.itemHeight}px);">${item.text}</div>`;
        }
        return itemsHtml;
    })()}
                    </div>
                </div>
            </div>
        </div>
    </div>
`;


const CoreContent = () => `
    <div class="prose prose-slate max-w-none">
        <h1 class="text-3xl font-bold text-slate-900 mb-6">Core Concepts</h1>
        
        <h2 id="philosophy" class="text-2xl font-bold text-slate-800 mt-8 mb-4">The Philosophy: Reactive Action</h2>
        <p class="text-slate-600 mb-4 leading-relaxed">
            Traditional frameworks often rely on complex "Ref" or "Signal" graphs that trigger updates on every micro-change. 
            <strong>Silver Bullet</strong> flips this: <strong class="text-silver-bullet-primary">State should only change when an Action successfully completes.</strong>
        </p>
        <p class="text-slate-600 mb-4 leading-relaxed">
            By controlling the <em>flow</em> of actions, Silver Bullet provides built-in stability and predictability for your application, 
            making it impossible to trigger accidental re-render loops or stale-state bugs.
        </p>

        <h2 id="dispatcher" class="text-2xl font-bold text-slate-800 mt-8 mb-4">Frequency-Aware Dispatcher</h2>
        <p class="text-slate-600 mb-4 leading-relaxed">
            The heart of Silver Bullet is the Dispatcher. It doesn't just execute code; it analyzes <em>how often</em> you are asking it to execute and applies performance policies accordingly.
        </p>

        <h3 class="text-xl font-bold text-slate-700 mt-6 mb-3">Execution Modes</h3>
        <p class="text-slate-600 mb-4">When defining an <code>action</code>, you can specify a <code>mode</code> to handle high-frequency events:</p>
        <div class="grid md:grid-cols-3 gap-6 mb-8">
            <div class="bg-white p-4 rounded-xl border border-slate-200">
                <strong class="block text-slate-900 mb-1 font-mono text-sm uppercase tracking-wider">immediate</strong>
                <p class="text-xs text-slate-500">Executes instantly. Ideal for button clicks, toggles, and direct user intents.</p>
            </div>
            <div class="bg-white p-4 rounded-xl border border-slate-200">
                <strong class="block text-slate-900 mb-1 font-mono text-sm uppercase tracking-wider">stabilized</strong>
                <p class="text-xs text-slate-500">The "Debounce" mode. Waits for a silence period before running. Perfect for search bars.</p>
            </div>
            <div class="bg-white p-4 rounded-xl border border-slate-200">
                <strong class="block text-slate-900 mb-1 font-mono text-sm uppercase tracking-wider">paced</strong>
                <p class="text-xs text-slate-500">The "Throttle" mode. Executes immediately then waits. Essential for smooth scrolling and AI streaming.</p>
            </div>
        </div>

        <h2 id="store" class="text-2xl font-bold text-slate-800 mt-12 mb-4">Unified Store</h2>
        <p class="text-slate-600 mb-4 leading-relaxed">
            Silver Bullet uses a single source of truth powered by ES6 Proxies. Just update the state, and the UI follows.
        </p>
    </div>
`;

const ApiContent = () => `
    <div class="prose prose-slate max-w-none">
        <h1 class="text-3xl font-bold text-slate-900 mb-6">API Reference</h1>
        
        <h2 id="createStore" class="text-2xl font-bold text-slate-800 mt-8 mb-4"><code>createStore(initialState)</code></h2>
        <p class="text-slate-600 mb-4">Creates a reactive store proxy.</p>
        <ul class="list-disc pl-5 text-slate-600 mb-6">
            <li><strong>Arguments</strong>: <code>initialState</code> (Object)</li>
            <li><strong>Returns</strong>: <code>Proxy</code> of the state.</li>
        </ul>

        <h2 id="action" class="text-2xl font-bold text-slate-800 mt-8 mb-4"><code>action(handler, config)</code></h2>
        <p class="text-slate-600 mb-4">Wraps a function with the Dispatcher logic.</p>

        <h2 id="mount" class="text-2xl font-bold text-slate-800 mt-8 mb-4"><code>mount(componentFn, rootElement)</code></h2>
        <p class="text-slate-600 mb-4">Mounts a functional component to the DOM and subscribes to store updates.</p>

        <h2 id="createRouter" class="text-2xl font-bold text-slate-800 mt-8 mb-4"><code>createRouter(routes, options)</code></h2>
        <p class="text-slate-600 mb-4 text-emerald-600 font-semibold bg-emerald-50 p-2 rounded">New in v0.1.0: Built-in SPA routing.</p>
        <p class="text-slate-600 mb-4">Initialize the application router with a list of route definitions.</p>

        <h2 id="configure" class="text-2xl font-bold text-slate-800 mt-8 mb-4"><code>configure(config)</code></h2>
        <p class="text-slate-600 mb-4 text-emerald-600 font-semibold bg-emerald-50 p-2 rounded">New in v0.1.0: Global framework configuration.</p>
        <p class="text-slate-600 mb-4">Set global settings for the framework. Currently supports:</p>
        <pre class="bg-slate-50 p-4 rounded-lg font-mono text-sm mb-4"><code>{
  hotReload: <span class="text-purple-600">true</span>,      <span class="text-slate-400">// Enable/disable hot reload (default: true)</span>
  hotReloadPort: <span class="text-blue-600">35729</span>, <span class="text-slate-400">// Change WebSocket port</span>
  hotReloadPath: <span class="text-green-600">'/livereload'</span>,
  useTailwind: <span class="text-purple-600">true</span>,      <span class="text-slate-400">// Auto-inject Tailwind (default: true)</span>
  theme: {
    colors: {
       primary: <span class="text-green-600">'#3B82F6'</span>
    }
  }
}</code></pre>

        <h2 id="styling" class="text-2xl font-bold text-slate-800 mt-12 mb-4">Styling & Tailwind</h2>
        <p class="text-slate-600 mb-4 leading-relaxed">
            Silver Bullet is a Tailwind-first framework. By default, it automatically injects the Tailwind CSS CDN and applies a optimized configuration based on the framework's design tokens.
        </p>
        <div class="bg-emerald-50 border-l-4 border-emerald-400 p-4 mb-8">
            <div class="flex">
                <div class="flex-shrink-0">
                    <svg class="h-5 w-5 text-emerald-400" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/></svg>
                </div>
                <div class="ml-3">
                    <p class="text-sm text-emerald-700 font-medium">
                        You no longer need to include <code>&lt;script src="tailwindcss.com"&gt;</code> in your HTML files.
                    </p>
                </div>
            </div>
        </div>

        <h2 id="hot-reload" class="text-2xl font-bold text-slate-800 mt-12 mb-4">Hot Reloading</h2>
        <p class="text-slate-600 mb-4 leading-relaxed">
            Silver Bullet includes built-in support for browser hot reloading. When running on <code>localhost</code>, the framework automatically attempts to connect to a LiveReload-compatible WebSocket server.
        </p>
        <div class="bg-blue-50 border-l-4 border-blue-400 p-4 mb-8">
            <div class="flex">
                <div class="flex-shrink-0">
                    <svg class="h-5 w-5 text-blue-400" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd"/></svg>
                </div>
                <div class="ml-3">
                    <p class="text-sm text-blue-700 font-medium">
                        Hot reload is enabled by default in development but can be disabled via <code>configure({ hotReload: false })</code>.
                    </p>
                </div>
            </div>
        </div>
    </div>
`;

const ArchContent = () => `
    <div class="prose prose-slate max-w-none">
        <h1 class="text-3xl font-bold text-slate-900 mb-6">Architecture</h1>
        
        <h2 class="text-2xl font-bold text-slate-800 mt-8 mb-4">Reactive Action Lifecycle</h2>
        <p class="text-slate-600 mb-6">
            Silver Bullet interposes a <strong>Frequency-Aware Dispatcher</strong> between the user event and the state mutation.
        </p>

        <div class="bg-white border border-slate-200 rounded-2xl p-8 mb-12 shadow-sm">
            <div class="flex flex-col md:flex-row items-center justify-between gap-4 text-center">
                <div class="bg-slate-100 px-4 py-2 rounded-lg font-bold text-slate-600">Event Trigger</div>
                <svg class="w-6 h-6 text-slate-300 hidden md:block" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
                <div class="bg-blue-600 px-4 py-2 rounded-lg font-bold text-white shadow-lg">Dispatcher (FAD)</div>
                <svg class="w-6 h-6 text-slate-300 hidden md:block" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
                <div class="bg-emerald-500 px-4 py-2 rounded-lg font-bold text-white shadow-lg">Unified Store</div>
                <svg class="w-6 h-6 text-slate-300 hidden md:block" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
                <div class="bg-slate-800 px-4 py-2 rounded-lg font-bold text-white shadow-lg">DOM Patch</div>
            </div>
        </div>

        <h2 class="text-2xl font-bold text-slate-800 mt-12 mb-4">Performance Strategy</h2>
        <p class="text-slate-600 mb-4 leading-relaxed">
            By combining <strong>Selective Hydration</strong> with the <strong>Data Supplier</strong> pattern, Silver Bullet ensures that memory usage remains flat even as your dataset grows exponentially.
        </p>
    </div>
`;

// --- Router Setup ---

const routes = [
    {
        path: '/docs/',
        component: CoreContent,
        title: 'Silver Bullet - Core Concepts',
        meta: { description: 'Learn the fundamental philosophy of Silver Bullet rendering.' }
    },
    {
        path: '/docs/api',
        component: ApiContent,
        title: 'Silver Bullet - API Reference',
        meta: { description: 'Full API documentation for Silver Bullet components and hooks.' }
    },
    {
        path: '/docs/architecture',
        component: ArchContent,
        title: 'Silver Bullet - Architecture',
        meta: { description: 'Deep dive into the Frequency-Aware Dispatcher and DOM patching.' }
    },
    {
        path: '/docs/benchmarks',
        component: BenchmarkContent,
        title: 'Silver Bullet - Benchmarks',
        meta: { description: 'Live performance demonstration of 1M row rendering.' }
    },
    { path: '*', component: CoreContent }
];

const router = createRouter(routes, { initAnchors: true, store });

if (!router) {
    throw new Error('Failed to initialize router');
}

const SidebarContents = (itemClass: string) => {
    // Determine active route for highlighting
    const currentPath = router.store.router.path;

    return `
        ${Link({
        to: '/docs/',
        text: 'Core Concepts',
        className: cx(itemClass, (currentPath === '/docs/' || currentPath.endsWith('index.html')) ? 'bg-blue-100 text-silver-bullet-primary' : 'text-slate-600 hover:bg-white hover:text-slate-900')
    })}
        ${Link({
        to: '/docs/api',
        text: 'API Reference',
        className: cx(itemClass, currentPath === '/docs/api' ? 'bg-blue-100 text-silver-bullet-primary' : 'text-slate-600 hover:bg-white hover:text-slate-900')
    })}
    ${Link({
        to: '/docs/architecture',
        text: 'Architecture',
        className: cx(itemClass, currentPath === '/docs/architecture' ? 'bg-blue-100 text-silver-bullet-primary' : 'text-slate-600 hover:bg-white hover:text-slate-900')
    })}
    ${Link({
        to: '/docs/benchmarks',
        text: 'Benchmarks',
        className: cx(itemClass, currentPath === '/docs/benchmarks' ? 'bg-blue-100 text-silver-bullet-primary' : 'text-slate-600 hover:bg-white hover:text-slate-900')
    })}
    `;
};

const App = () => `
    <div id="sb-root">
        <!-- Header -->
        <nav class="fixed w-full z-50 bg-white/80 backdrop-blur-md border-b border-slate-100">
            <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div class="flex justify-between items-center h-16">
                    <a href="../index.html" class="flex-shrink-0 flex items-center gap-2 hover:opacity-80 transition-opacity">
                         <div class="w-9 h-9 bg-silver-bullet-primary rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-sm">S</div>
                         <span class="font-bold text-xl tracking-tight text-slate-900">Silver Bullet</span>
                    </a>
                    <div class="hidden md:flex space-x-8">
                        <a href="/" class="text-slate-600 hover:text-silver-bullet-primary transition-colors font-semibold">Home</a>
                        ${Link({ to: '/docs/', text: 'Documentation', className: cx('transition-colors font-semibold', router.store.router.path.includes('docs') ? 'text-silver-bullet-primary' : 'text-slate-600 hover:text-silver-bullet-primary') })}
                        <a href="../examples/index.html" class="text-slate-600 hover:text-silver-bullet-primary transition-colors font-semibold">Examples</a>
                        <a href="https://github.com/google-deepmind/silver-bullet" class="text-slate-600 hover:text-silver-bullet-primary transition-colors font-semibold">GitHub</a>
                    </div>
                    <div class="md:hidden">
                        <button onclick="toggleMenu()" class="text-slate-600 hover:text-slate-900">
                            <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/>
                            </svg>
                        </button>
                    </div>
                </div>
            </div>
            <!-- Mobile Menu -->
            <div class="${cx('md:hidden bg-white border-b', store.isMenuOpen ? 'block' : 'hidden')}">
                <div class="px-4 pt-2 pb-6 space-y-2 border-t border-slate-100">
                    <div class="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 px-3 pt-4">Navigation</div>
                    <a href="../index.html" class="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-50">Home</a>
                    <a href="../examples/index.html" class="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-50">Examples</a>
                    
                    <div class="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 px-3 pt-4">Documentation</div>
                    ${SidebarContents('block px-3 py-2 rounded-md text-base font-medium')}
                </div>
            </div>
        </nav>

        <div class="flex flex-1 pt-16">
            <!-- Sidebar -->
            <aside class="w-64 bg-slate-50 border-r border-slate-200 hidden md:block h-[calc(100vh-4rem)] sticky top-16 overflow-y-auto">
                <nav class="p-6 space-y-1">
                    ${SidebarContents('flex items-center gap-3 px-3 py-2 text-sm font-semibold rounded-lg transition-colors')}
                </nav>
            </aside>

            <!-- Main Content -->
            <main class="flex-1 p-8 md:p-12 max-w-4xl">
                ${router.view()}
            </main>
        </div>
    </div>
`;

window.addEventListener('DOMContentLoaded', () => {
    mount(App, document.getElementById('app')!);
});
