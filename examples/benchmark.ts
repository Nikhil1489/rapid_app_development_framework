import { createStore, action, mount, configure } from '../src/index';

configure({ useTailwind: true });

interface BenchmarkState {
    count: number;
    items: number[];
    startTime: number;
    lastRenderTime: number;
}

const state = createStore<BenchmarkState>({
    count: 0,
    items: [],
    startTime: 0,
    lastRenderTime: 0
});

const runBenchmark = action((state: BenchmarkState, count: number) => {
    state.startTime = performance.now();
    state.count = count;
    state.items = Array.from({ length: count }, (_, i) => i);
}, { mode: 'immediate' });

const clearBenchmark = action((state: BenchmarkState) => {
    state.items = [];
    state.count = 0;
    state.lastRenderTime = 0;
});

// Expose actions to window for HTML event attributes
(window as any).runBenchmark = runBenchmark;
(window as any).clearBenchmark = clearBenchmark;

const App = () => {
    if (state.startTime > 0) {
        requestAnimationFrame(() => {
            state.lastRenderTime = performance.now() - state.startTime;
            state.startTime = 0;
        });
    }

    return `
        <div class="max-w-6xl mx-auto p-10">
            <div class="mb-12 text-center">
                <h1 class="text-5xl font-black text-gray-900 mb-4 tracking-tighter">Performance <span class="bg-blue-600 text-white px-4 py-1 rounded-xl">Stress Test</span></h1>
                <p class="text-gray-500 text-xl font-medium">Rendering up to 1,000,000 reactive nodes with MorphDOM patching.</p>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
                <div class="bg-white p-8 rounded-3xl shadow-xl border border-gray-100 flex flex-col items-center justify-center text-center">
                    <span class="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Total Elements</span>
                    <span class="text-5xl font-black text-gray-900 tabular-nums">${state.count.toLocaleString()}</span>
                </div>
                <div class="bg-white p-8 rounded-3xl shadow-xl border border-gray-100 flex flex-col items-center justify-center text-center">
                    <span class="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Render Time</span>
                    <span class="text-5xl font-black text-blue-600 tabular-nums">${state.lastRenderTime > 0 ? state.lastRenderTime.toFixed(2) + 'ms' : '--'}</span>
                </div>
                <div class="bg-white p-8 rounded-3xl shadow-xl border border-gray-100 flex flex-col items-center justify-center text-center">
                    <span class="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Strategy</span>
                    <span class="text-3xl font-black text-green-500 uppercase tracking-tight">MorphDOM</span>
                </div>
            </div>

            <div class="flex flex-wrap justify-center gap-4 mb-16">
                <button onclick="runBenchmark(1000)" class="bg-gray-900 hover:bg-black text-white px-8 py-4 rounded-2xl font-bold transition-all active:scale-95 shadow-lg">1,000</button>
                <button onclick="runBenchmark(10000)" class="bg-gray-900 hover:bg-black text-white px-8 py-4 rounded-2xl font-bold transition-all active:scale-95 shadow-lg">10,000</button>
                <button onclick="runBenchmark(100000)" class="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-2xl font-bold transition-all active:scale-95 shadow-xl shadow-blue-200">100,000</button>
                <button onclick="runBenchmark(1000000)" class="bg-orange-500 hover:bg-orange-600 text-white px-8 py-4 rounded-2xl font-bold transition-all active:scale-95 shadow-lg">1,000,000</button>
                <button onclick="clearBenchmark()" class="bg-white border-2 border-gray-100 hover:border-red-500 hover:text-red-500 px-8 py-4 rounded-2xl font-bold transition-all active:scale-95">Clear</button>
            </div>

            <div class="grid grid-cols-5 sm:grid-cols-10 md:grid-cols-20 gap-1 overflow-hidden rounded-2xl border border-gray-50 bg-gray-50 p-2 min-h-[200px]">
                ${state.items.length > 50000 ? `
                    <div class="col-span-full py-20 text-center">
                        <div class="text-4xl font-black text-gray-200 mb-2">Massive Load Active</div>
                        <div class="text-gray-400 font-medium italic">MorphDOM optimization: using raw innerHTML for speed</div>
                    </div>
                ` : state.items.map(i => `
                    <div class="aspect-square bg-blue-500 rounded-sm opacity-20 hover:opacity-100 transition-opacity cursor-pointer" title="Node ${i}"></div>
                `).join('')}
            </div>

            ${state.count === 0 ? `
                <div class="mt-20 flex flex-col items-center text-gray-300">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-16 w-16 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    <span class="font-bold tracking-widest uppercase text-xs">Awaiting Stress Test</span>
                </div>
            ` : ''}
        </div>
    `;
};

const container = document.getElementById('app');
if (container) {
    mount(App, container);
}
