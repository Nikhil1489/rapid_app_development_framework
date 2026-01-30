import { createStore, action, mount, configure } from '../src/index';

configure({ useTailwind: true });

interface FormState {
    query: string;
    results: string[];
    isSearching: boolean;
}

const state = createStore<FormState>({
    query: '',
    results: [],
    isSearching: false
});

const DATA_SET = [
    "Silver Bullet Framework",
    "High Performance Reactivity",
    "Frequency-Aware Dispatching",
    "MorphDOM Patching engine",
    "TypeScript First Design",
    "Zero Boilerplate State",
    "Hot Reloading Client",
    "Global Style Configuration"
];

const performSearch = action((state: FormState, query: string) => {
    state.isSearching = true;

    // Simulate API delay
    setTimeout(() => {
        if (query.trim() === '') {
            state.results = [];
        } else {
            state.results = DATA_SET.filter(item =>
                item.toLowerCase().includes(query.toLowerCase())
            );
        }
        state.isSearching = false;
    }, 300);
}, {
    mode: 'stabilized',
    frequencyLimit: '400ms' // Debounce for 400ms
});

const updateQuery = action((state: FormState, e: Event) => {
    const value = (e.target as HTMLInputElement).value;
    state.query = value;
    performSearch(value);
});

const App = () => `
    <div class="max-w-2xl mx-auto p-12">
        <header class="mb-10">
            <h1 class="text-4xl font-black text-gray-900 mb-2 tracking-tight">Stabilized <span class="text-emerald-500">Search</span></h1>
            <p class="text-gray-500 font-medium">Automatic debouncing via frequency-aware dispatching.</p>
        </header>

        <div class="relative mb-8">
            <input 
                type="text" 
                value="${state.query}"
                oninput="${updateQuery}"
                placeholder="Search framework features..."
                class="w-full bg-white border-2 border-gray-100 focus:border-emerald-500 rounded-2xl p-6 text-lg shadow-xl outline-none transition-all font-medium"
            />
            <div class="absolute right-6 top-1/2 -translate-y-1/2">
                ${state.isSearching ? `
                    <svg class="animate-spin h-6 w-6 text-emerald-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                ` : `
                    <svg class="h-6 w-6 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                `}
            </div>
        </div>

        <div class="space-y-4">
            ${state.results.length > 0 ? state.results.map(res => `
                <div class="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all flex items-center space-x-4">
                    <div class="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center">
                        <svg class="w-6 h-6 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                        </svg>
                    </div>
                    <span class="text-gray-700 font-bold text-lg">${res}</span>
                </div>
            `).join('') : (state.query ? `
                <div class="text-center py-10 text-gray-300 italic font-medium">No results found for "${state.query}"</div>
            ` : `
                <div class="text-center py-10 text-gray-300 italic font-medium underline decoration-dashed offset-4">Start typing to see the magic...</div>
            `)}
        </div>

        <div class="mt-12 p-6 bg-emerald-50 rounded-2xl border border-emerald-100">
            <p class="text-sm text-emerald-700 font-medium leading-relaxed">
                <strong>How it works:</strong> The <code>performSearch</code> action is configured with <code>mode: 'stabilized'</code> and a <code>frequencyLimit: '400ms'</code>. This means the framework effectively debounces your input automatically without you needing <code>_.debounce</code> or manual timers.
            </p>
        </div>
    </div>
`;

const container = document.getElementById('app');
if (container) {
    mount(App, container);
}
