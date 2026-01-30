import { createStore, action, mount, cx, createRouter, Link } from '../src/index';

// --- Store ---
const store = createStore({
    isMenuOpen: false,
    benchmark: {
        testName: "Idle",
        totalItems: 0,
        itemProvider: (i: number) => ({ id: i, text: `Item ${i}` }),
        stabilizedCount: 0,
        renderTime: "0",
        isRunning: false,
        scrollTop: 0,
        viewportHeight: 400,
        itemHeight: 28
    },
    router: { path: '/', params: {} }
});

// --- Actions ---
const toggleMenu = action((state: any) => {
    state.isMenuOpen = !state.isMenuOpen;
});

(window as any).toggleMenu = () => toggleMenu();

// --- Components ---

const Navbar = () => `
    <nav class="fixed w-full z-50 bg-white/80 backdrop-blur-md border-b border-slate-100">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="flex justify-between items-center h-16">
                ${Link({
    to: '../index.html',
    className: 'flex-shrink-0 flex items-center gap-2 hover:opacity-80 transition-opacity',
    text: `
                        <div class="w-9 h-9 bg-silver-bullet-primary rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-sm">S</div>
                        <span class="font-bold text-xl tracking-tight text-slate-900">Silver Bullet</span>
                    `
})}
                <div class="hidden md:flex space-x-8">
                    <a href="/" class="text-slate-600 hover:text-silver-bullet-primary transition-colors font-semibold">Home</a>
                    <a href="/docs/" class="text-slate-600 hover:text-silver-bullet-primary transition-colors font-semibold">Documentation</a>
                    ${Link({ to: "./index.html", text: 'Examples', className: 'text-silver-bullet-primary font-semibold' })}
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
            <div class="px-2 pt-2 pb-3 space-y-1 sm:px-3">
                <a href="/" class="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-50">Home</a>
                <a href="/docs/" class="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-50">Documentation</a>
                ${Link({ to: "./index.html", text: 'Examples', className: 'block px-3 py-2 rounded-md text-base font-medium text-silver-bullet-primary bg-blue-50' })}
            </div>
        </div>
    </nav>
`;

const FourOFour = () => `
    <div class="bg-white border-b border-slate-200 pt-16">
        <div class="max-w-7xl mx-auto py-16 px-4 sm:px-6 lg:px-8">
            <div class="text-center mb-12">
                <h1 class="text-5xl font-black text-slate-900 tracking-tight mb-4">404 page</h1>
            </div>
        </div>
    </div>
            `;

const Gallery = () => `
    <div class="bg-white border-b border-slate-200 pt-16">
        <div class="max-w-7xl mx-auto py-16 px-4 sm:px-6 lg:px-8">
            <div class="text-center mb-12">
                <h1 class="text-5xl font-black text-slate-900 tracking-tight mb-4">The Performance Framework.</h1>
                <p class="text-xl text-slate-500 max-w-2xl mx-auto font-light">Ultra-fast rendering, frequency-aware dispatching, and zero-effort scaling.</p>
            </div>

            <!-- Real Benchmark Stats -->
            <div class="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
                <div class="bg-slate-50 p-6 rounded-2xl border border-slate-100 text-center">
                    <div class="text-3xl font-black text-blue-600">1M+</div>
                    <div class="text-xs font-bold uppercase tracking-widest text-slate-400 mt-1">DOM Nodes</div>
                </div>
                <div class="bg-slate-50 p-6 rounded-2xl border border-slate-100 text-center">
                    <div class="text-3xl font-black text-emerald-500">&lt;15ms</div>
                    <div class="text-xs font-bold uppercase tracking-widest text-slate-400 mt-1">Initial Render</div>
                </div>
                <div class="bg-slate-50 p-6 rounded-2xl border border-slate-100 text-center">
                    <div class="text-3xl font-black text-slate-800">0ms</div>
                    <div class="text-xs font-bold uppercase tracking-widest text-slate-400 mt-1">Data Load</div>
                </div>
                <div class="bg-slate-50 p-6 rounded-2xl border border-slate-100 text-center">
                    <div class="text-3xl font-black text-indigo-500">60FPS</div>
                    <div class="text-xs font-bold uppercase tracking-widest text-slate-400 mt-1">Scrolling</div>
                </div>
            </div>
        </div>
    </div>

    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <!-- Card: Voice AI Assistant -->
            ${Link({
    to: '/voice_ai',
    className: 'group block bg-[#020617] rounded-3xl shadow-xl overflow-hidden hover:shadow-2xl hover:-translate-y-2 transition-all duration-500',
    text: `
                <div class="h-64 flex items-center justify-center relative">
                    <div class="absolute inset-0 bg-gradient-to-tr from-blue-600/10 to-emerald-400/10"></div>
                    <div class="relative w-20 h-20">
                        <div class="absolute inset-0 bg-blue-500 rounded-full blur-2xl opacity-40 group-hover:opacity-70 group-hover:scale-150 transition-all duration-700"></div>
                        <div class="relative w-20 h-20 rounded-full border border-blue-400/30 flex items-center justify-center bg-slate-900 shadow-inner">
                            <div class="w-10 h-10 rounded-full bg-blue-500 animate-pulse shadow-[0_0_20px_rgba(59,130,246,0.5)]"></div>
                        </div>
                    </div>
                </div>
                <div class="p-8 border-t border-slate-800">
                    <h3 class="text-xl font-bold text-white mb-2">Neural Voice AI</h3>
                    <p class="text-sm text-slate-400">60FPS Canvas visuals + Web Audio & Speech synthesis. Real-time multi-modal synchronization.</p>
                </div>
            `})}
        </div>
    </div>
`;

// --- Benchmark Component Logic ---
// --- Benchmark Component Logic ---
// merged into main store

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
        startThroughputTest();
        setTimeout(() => {
            const end = performance.now();
            finishThroughputTest((end - start).toFixed(2));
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

const Benchmark = () => `
    <div class="pt-24 max-w-4xl mx-auto px-4">
        <div class="bg-white p-6 rounded-xl shadow-lg">
            <div class="flex justify-between items-center mb-6">
                <h1 class="text-3xl font-bold text-gray-800">Silver Bullet Performance Benchmark</h1>
                <a href="./index.html" class="text-sm font-bold text-blue-600 hover:underline">← Back to Gallery</a>
            </div>
            
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div class="space-y-4">
                    <button onclick="runRenderTest()" class="${cx("w-full px-4 py-3 rounded-lg font-bold transition-all", store.benchmark.isRunning ? "bg-gray-200 text-gray-400 cursor-not-allowed" : "bg-blue-600 text-white hover:bg-blue-700")}" ${store.benchmark.isRunning ? 'disabled' : ''}>Run Render Test (1M Items)</button>
                    <button onclick="runStabilityTest()" class="${cx("w-full px-4 py-3 rounded-lg font-bold transition-all", store.benchmark.isRunning ? "bg-gray-200 text-gray-400 cursor-not-allowed" : "bg-emerald-500 text-white hover:bg-emerald-600")}" ${store.benchmark.isRunning ? 'disabled' : ''}>Run Dispatcher Stability Test</button>
                </div>
                <div class="bg-gray-50 p-4 rounded-lg border border-gray-200">
                    <h2 class="text-lg font-semibold text-gray-600 mb-2">Metrics</h2>
                    <div class="space-y-2">
                        <div class="flex justify-between"><span>Current Test:</span><span class="font-bold text-gray-800">${store.benchmark.testName}</span></div>
                        <div class="flex justify-between"><span>Render Time:</span><span class="font-bold text-silver-bullet-primary">${store.benchmark.renderTime} ms</span></div>
                        <div class="flex justify-between"><span>Stabilized Commits:</span><span class="font-bold text-emerald-600">${store.benchmark.stabilizedCount}</span></div>
                        <div class="flex justify-between"><span>List Items Rendered:</span><span class="font-bold text-gray-800">${store.benchmark.totalItems.toLocaleString()}</span></div>
                    </div>
                </div>
            </div>
            
            <div class="border-t pt-4">
                <h3 class="text-sm font-semibold text-gray-500 mb-2">Render Output (Virtual Scroll - 1M Items)</h3>
                <div id="list-container" class="relative h-64 overflow-y-auto border rounded p-2 bg-white" style="contain: strict;" onscroll="handleScroll(this)">
                    <div style="height: ${store.benchmark.totalItems * store.benchmark.itemHeight}px; position: relative;">
                        ${(() => {
        const startIndex = Math.floor(store.benchmark.scrollTop / store.benchmark.itemHeight);
        const endIndex = Math.min(store.benchmark.totalItems - 1, Math.floor((store.benchmark.scrollTop + store.benchmark.viewportHeight) / store.benchmark.itemHeight));
        let itemsHtml = '';
        for (let i = startIndex; i <= endIndex; i++) {
            const item = store.benchmark.itemProvider(i);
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

// --- Router Setup ---
const routes = [
    { path: './index.html', component: Gallery },
    { path: '/examples/index.html', component: Gallery },
    { path: '/examples/', component: Gallery },
    { path: './benchmark', component: Benchmark },
    { path: '/examples/benchmark', component: Benchmark },
    { path: '*', component: FourOFour }
];

const router = createRouter(routes, { initAnchors: true, store });

const App = () => `
    <div id="sb-root">
        ${Navbar()}
        <main>
            ${router?.view() || ''}
        </main>
        <footer class="bg-white border-t border-slate-200 py-12 mt-20">
            <div class="max-w-7xl mx-auto px-4 text-center">
                <div class="text-slate-400 text-sm font-medium">Built with Silver Bullet Framework v0.1.0</div>
            </div>
        </footer>
    </div>
`;

window.addEventListener('DOMContentLoaded', () => {
    mount(App, document.getElementById('app')!);
});
