import { createStore, action, mount, configure } from '../src/index';

// 1. Configure the Silver Bullet framework
configure({
    useTailwind: true,
    theme: {
        colors: {
            // Extend the default palette
            'brand-blue': '#2563eb'
        }
    }
});

// 2. Define our Store & Logic
interface WorldState {
    greeting: string;
    count: number;
}

const state = createStore<WorldState>({
    greeting: "Hello from Silver Bullet!",
    count: 0
});

const increment = action(() => {
    state.count++;
});

// 3. Simple View Component
const App = () => `
    <div class="bg-white p-8 rounded-2xl shadow-2xl border border-gray-100 transform transition-all hover:scale-[1.01]">
        <h1 class="text-4xl font-extrabold text-silver-bullet-primary mb-2 bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">
            ${state.greeting}
        </h1>
        <p class="text-gray-500 mb-8 text-lg font-medium italic">
            "The fastest way to build reactive apps."
        </p>

        <div class="flex items-center space-x-6 bg-gray-50 p-6 rounded-xl border border-dashed border-gray-200">
            <div class="flex flex-col">
                <span class="text-xs font-bold uppercase tracking-widest text-gray-400 mb-1">Current Count</span>
                <span class="text-5xl font-black text-gray-800 tabular-nums">${state.count}</span>
            </div>
            
            <button 
                onclick="${increment}"
                class="flex-1 bg-gradient-to-br from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-bold py-4 px-8 rounded-xl shadow-lg shadow-blue-200 active:scale-95 transition-all flex items-center justify-center space-x-2"
            >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M12 4v16m8-8H4" />
                </svg>
                <span>Increment</span>
            </button>
        </div>

        <div class="mt-8 pt-6 border-t border-gray-100 flex items-center justify-between text-xs text-gray-400 font-medium">
            <span>Runtime: Silver Bullet v0.1.0</span>
            <span class="flex items-center">
                <span class="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></span>
                Reactivity Active
            </span>
        </div>
    </div>
`;

// 4. Initialization
const container = document.getElementById('app');
if (container) {
    mount(App, container);
}
