import { createStore, action, mount, configure } from '../src/index';

configure({ useTailwind: true });

interface KitchenSinkState {
    theme: 'light' | 'dark' | 'glass';
    isModalOpen: boolean;
    tabs: string[];
    activeTab: number;
    tasks: { id: number; text: string; completed: boolean }[];
    newTaskText: string;
}

const state = createStore<KitchenSinkState>({
    theme: 'light',
    isModalOpen: false,
    tabs: ['Dashboard', 'Profiles', 'Settings'],
    activeTab: 0,
    tasks: [
        { id: 1, text: 'Master Frequency-Aware Dispatching', completed: true },
        { id: 2, text: 'Implement MorphDOM Patching', completed: true },
        { id: 3, text: 'Finish Kitchen Sink Demo', completed: false }
    ],
    newTaskText: ''
});

const toggleTheme = action(() => {
    const cycles: ('light' | 'dark' | 'glass')[] = ['light', 'dark', 'glass'];
    const currentIdx = cycles.indexOf(state.theme);
    state.theme = cycles[(currentIdx + 1) % cycles.length];
});

const setActiveTab = action((idx: number) => {
    state.activeTab = idx;
});

const toggleTask = action((id: number) => {
    const task = state.tasks.find(t => t.id === id);
    if (task) task.completed = !task.completed;
});

const addTask = action(() => {
    if (!state.newTaskText.trim()) return;
    state.tasks.push({
        id: Date.now(),
        text: state.newTaskText,
        completed: false
    });
    state.newTaskText = '';
});

const App = () => {
    const themeClass = state.theme === 'dark' ? 'bg-gray-900 text-white' :
        state.theme === 'glass' ? 'bg-gradient-to-br from-blue-500 to-purple-600 min-h-screen p-8' :
            'bg-slate-50 text-slate-900';

    return `
        <div class="transition-colors duration-500 min-h-screen ${themeClass}">
            <div class="max-w-5xl mx-auto p-4 md:p-12 space-y-12">
                <!-- Header -->
                <header class="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                        <h1 class="text-5xl font-black tracking-tighter">Kitchen <span class="text-blue-500">Sink</span></h1>
                        <p class="opacity-60 font-medium text-lg">Every core feature in one demo.</p>
                    </div>
                    <div class="flex items-center space-x-3">
                        <button onclick="${toggleTheme}" class="px-6 py-3 bg-white text-black font-bold rounded-2xl shadow-xl active:scale-95 transition-all">
                            Theme: ${state.theme.toUpperCase()}
                        </button>
                    </div>
                </header>

                <!-- Navigation Tabs -->
                <div class="flex p-2 bg-black/5 rounded-2xl backdrop-blur-sm self-start">
                    ${state.tabs.map((tab, i) => `
                        <button 
                            onclick="${() => setActiveTab(i)}"
                            class="px-8 py-3 rounded-xl font-bold transition-all ${state.activeTab === i ? 'bg-white shadow-lg text-blue-600 scale-105' : 'opacity-50 hover:opacity-100'}"
                        >
                            ${tab}
                        </button>
                    `).join('')}
                </div>

                <div class="grid grid-cols-1 lg:grid-cols-2 gap-12">
                    <!-- Task Manager Section -->
                    <section class="${state.theme === 'glass' ? 'bg-white/20 backdrop-blur-xl border border-white/30' : 'bg-white border border-gray-100'} p-8 rounded-3xl shadow-2xl space-y-6">
                        <h2 class="text-2xl font-black">Tasks (Interactive List)</h2>
                        <div class="space-y-3">
                            ${state.tasks.map(task => `
                                <div 
                                    onclick="${() => toggleTask(task.id)}"
                                    class="flex items-center space-x-4 p-4 rounded-2xl cursor-pointer transition-all ${task.completed ? 'opacity-40 grayscale' : 'hover:bg-blue-50'}"
                                >
                                    <div class="w-6 h-6 border-2 border-blue-500 rounded-lg flex items-center justify-center ${task.completed ? 'bg-blue-500' : ''}">
                                        ${task.completed ? '<svg class="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"/></svg>' : ''}
                                    </div>
                                    <span class="font-bold flex-1">${task.text}</span>
                                </div>
                            `).join('')}
                        </div>
                        <div class="flex space-x-3 pt-4 pt-4">
                            <input 
                                type="text" 
                                value="${state.newTaskText}"
                                oninput="${action((e: Event) => { state.newTaskText = (e.target as HTMLInputElement).value; })}"
                                onkeydown="${(e: KeyboardEvent) => e.key === 'Enter' && addTask()}"
                                placeholder="New task..."
                                class="flex-1 bg-black/5 p-4 rounded-xl outline-none focus:ring-2 ring-blue-500 border-none font-bold"
                            />
                            <button onclick="${addTask}" class="bg-blue-600 text-white px-8 py-4 rounded-xl font-bold active:scale-95 transition-all shadow-xl">Add</button>
                        </div>
                    </section>

                    <!-- Feature Showcase Section -->
                    <section class="space-y-8">
                        <div class="bg-blue-600 p-10 rounded-3xl text-white shadow-2xl relative overflow-hidden group">
                            <div class="relative z-10">
                                <h3 class="text-3xl font-black mb-4">Silver Bullet</h3>
                                <p class="text-blue-100 font-medium leading-relaxed mb-6">Experience the power of efficient DOM patching with <code>morphdom</code> and the frequency-aware dispatcher.</p>
                                <button class="bg-white text-blue-600 px-8 py-3 rounded-full font-bold shadow-lg">Documentation</button>
                            </div>
                            <svg class="absolute -right-20 -bottom-20 w-64 h-64 text-blue-500 opacity-20 transform -rotate-12 group-hover:rotate-0 transition-transform duration-700" fill="currentColor" viewBox="0 0 20 20">
                                <path fill-rule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clip-rule="evenodd" />
                            </svg>
                        </div>
                        
                        <div class="grid grid-cols-2 gap-6">
                            <div class="p-6 bg-white rounded-3xl border border-gray-100 flex flex-col items-center text-center">
                                <span class="text-4xl mb-2">⚡</span>
                                <span class="font-bold text-gray-500 text-sm italic tracking-widest uppercase">Lightning Fast</span>
                            </div>
                            <div class="p-6 bg-white rounded-3xl border border-gray-100 flex flex-col items-center text-center">
                                <span class="text-4xl mb-2">💎</span>
                                <span class="font-bold text-gray-500 text-sm italic tracking-widest uppercase">Type-Safe Core</span>
                            </div>
                        </div>
                    </section>
                </div>
            </div>
        </div>
    `;
};

const container = document.getElementById('app');
if (container) {
    mount(App, container);
}
