import { createStore, action, mount, configure, useEffect } from '../src/index';

configure({ useTailwind: true });

interface LifecycleState {
    isRunning: boolean;
    timer: number;
    logs: string[];
}

const state = createStore<LifecycleState>({
    isRunning: false,
    timer: 0,
    logs: []
});

const log = (msg: string) => {
    state.logs.unshift(`${new Date().toLocaleTimeString()} - ${msg}`);
};

const toggleTimer = action(() => {
    state.isRunning = !state.isRunning;
    log(state.isRunning ? 'Timer Started' : 'Timer Paused');
});

const App = () => {
    // 1. Dependency-aware effect (runs only when isRunning changes)
    useEffect(() => {
        if (!state.isRunning) return;

        log('Effect: Starting Interval');
        const interval = setInterval(() => {
            state.timer++;
        }, 1000);

        // Cleanup function (runs when dependency changes or unmounts)
        return () => {
            log('Effect: Cleaning up Interval');
            clearInterval(interval);
        };
    }, [state.isRunning]);

    // 2. Lifecycle log on every render (no dependencies)
    useEffect(() => {
        console.log('[Silver Bullet] App rendered at', new Date().getTime());
    });

    return `
        <div class="max-w-4xl mx-auto p-12 space-y-12">
            <header class="text-center">
                <h1 class="text-5xl font-black text-gray-900 mb-4 tracking-tight uppercase italic underline decoration-blue-500 underline-offset-8">Lifecycle <span class="text-blue-500">Hooks</span></h1>
                <p class="text-gray-500 font-medium text-lg italic">React-style <code>useEffect</code> in a minimal framework.</p>
            </header>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-12">
                <div class="bg-white p-10 rounded-3xl shadow-2xl border border-gray-100 flex flex-col items-center justify-center space-y-8">
                    <div class="relative">
                        <div class="w-48 h-48 rounded-full border-8 border-gray-50 flex items-center justify-center">
                            <span class="text-6xl font-black tabular-nums">${state.timer}</span>
                        </div>
                        ${state.isRunning ? `
                            <div class="absolute inset-0 w-48 h-48 rounded-full border-8 border-blue-500 border-t-transparent animate-spin"></div>
                        ` : ''}
                    </div>

                    <button 
                        onclick="${toggleTimer}"
                        class="w-full py-4 rounded-2xl font-black text-xl transition-all active:scale-95 shadow-2xl flex items-center justify-center space-x-3 ${state.isRunning ? 'bg-red-500 hover:bg-red-600 text-white shadow-red-200' : 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-200'}"
                    >
                        ${state.isRunning ? `
                            <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clip-rule="evenodd"/></svg>
                            <span>Pause Timer</span>
                        ` : `
                            <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clip-rule="evenodd"/></svg>
                            <span>Start Timer</span>
                        `}
                    </button>
                    
                    <button 
                        onclick="${action(() => { state.timer = 0; log('Timer Reset'); })}"
                        class="text-gray-400 font-bold hover:text-gray-600 transition-colors uppercase tracking-widest text-xs"
                    >
                        Reset Counter
                    </button>
                </div>

                <div class="bg-gray-900 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
                    <div class="flex items-center justify-between mb-6">
                        <h2 class="text-white font-black text-xl tracking-tight">Lifecycle Logs</h2>
                        <span class="text-blue-500 text-[10px] font-bold uppercase tracking-widest bg-blue-500/10 px-3 py-1 rounded-full border border-blue-500/20">Active</span>
                    </div>
                    <div class="space-y-3 h-80 overflow-y-auto pr-2 custom-scrollbar">
                        ${state.logs.map(l => `
                            <div class="flex items-start space-x-3 text-sm border-l-2 border-blue-500/30 pl-4 py-1 transition-all">
                                <code class="text-blue-400 font-medium">${l}</code>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
            
            <style>
                .custom-scrollbar::-webkit-scrollbar { width: 4px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: #3B82F6; border-radius: 10px; }
            </style>
        </div>
    `;
};

const container = document.getElementById('app');
if (container) {
    mount(App, container);
}
