import { createStore, action, mount, configure, createRouter, Link } from '../src/index';

configure({ useTailwind: true });

// 1. Define Store
interface RoutingState {
    user: string;
}
const state = createStore<RoutingState>({
    user: 'Explorer'
});

// 2. Define Components for Routes
const HomePage = () => `
    <div class="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <h2 class="text-3xl font-black text-gray-900 leading-tight">Welcome to the <br/><span class="text-blue-600">Dynamic Router</span></h2>
        <p class="text-gray-500 font-medium text-lg leading-relaxed">Silver Bullet's router handles client-side navigation with zero page reloads. It integrates directly with the state management system for seamless transitions.</p>
        <div class="grid grid-cols-2 gap-4">
            <div class="bg-blue-50 p-6 rounded-2xl border border-blue-100 flex flex-col items-center text-center">
                <span class="text-3xl mb-2">🚀</span>
                <span class="font-bold text-blue-700 uppercase tracking-widest text-[10px]">Instant</span>
            </div>
            <div class="bg-slate-50 p-6 rounded-2xl border border-slate-100 flex flex-col items-center text-center">
                <span class="text-3xl mb-2">🔗</span>
                <span class="font-bold text-slate-700 uppercase tracking-widest text-[10px]">SPA</span>
            </div>
        </div>
    </div>
`;

const AboutPage = () => `
    <div class="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 text-center">
        <div class="w-20 h-20 bg-blue-600 rounded-3xl mx-auto flex items-center justify-center text-white text-4xl shadow-2xl">?</div>
        <h2 class="text-3xl font-black text-gray-900">About the Router</h2>
        <p class="text-gray-500 font-medium text-lg leading-relaxed max-w-sm mx-auto">This router uses history API pushing and regex-based route matching to provide a smooth, reactive navigation experience.</p>
    </div>
`;

const NestedPage = () => `
    <div class="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div class="flex items-center space-x-3 text-blue-600 font-bold uppercase tracking-widest text-xs">
            <span>Home</span>
            <span>/</span>
            <span class="text-gray-400">Settings</span>
        </div>
        <h2 class="text-3xl font-black text-gray-900">Account Settings</h2>
        <p class="text-gray-500 font-medium text-lg">You are logged in as <span class="text-blue-600 font-black decoration-blue-200 underline underline-offset-4">${state.user}</span>.</p>
        <button onclick="${action(() => { state.user = state.user === 'Explorer' ? 'Admin' : 'Explorer'; })}" class="w-full bg-slate-900 text-white font-bold py-4 rounded-xl shadow-xl active:scale-95 transition-all">Toggle User Identity</button>
    </div>
`;

// 3. Main App Layout
const App = () => {
    const router = createRouter([
        { path: '/', component: HomePage },
        { path: '/about', component: AboutPage },
        { path: '/settings', component: NestedPage }
    ], { initAnchors: true, store: state });

    return `
        <div class="max-w-2xl mx-auto min-h-screen flex items-center justify-center p-6">
            <div class="bg-white w-full rounded-[40px] shadow-2xl border border-gray-100 overflow-hidden flex flex-col items-center">
                <!-- Tab Navbar -->
                <nav class="w-full p-4 bg-gray-50 flex justify-center space-x-1">
                    ${Link({
        to: '/',
        text: 'Home',
        className: `px-6 py-2 rounded-full font-bold transition-all ${router.is('/') ? 'bg-white shadow text-blue-600' : 'text-gray-400 hover:text-gray-600'}`
    })}
                    ${Link({
        to: '/about',
        text: 'About',
        className: `px-6 py-2 rounded-full font-bold transition-all ${router.is('/about') ? 'bg-white shadow text-blue-600' : 'text-gray-400 hover:text-gray-600'}`
    })}
                    ${Link({
        to: '/settings',
        text: 'Settings',
        className: `px-6 py-2 rounded-full font-bold transition-all ${router.is('/settings') ? 'bg-white shadow text-blue-600' : 'text-gray-400 hover:text-gray-600'}`
    })}
                </nav>

                <!-- Dynamic Page Container -->
                <div class="p-12 w-full min-h-[400px]">
                    ${router.view()}
                </div>
                
                <footer class="w-full p-6 border-t border-gray-50 text-center">
                    <span class="text-[10px] font-bold text-gray-300 uppercase tracking-[0.2em] italic underline decoration-blue-100 decoration-4">Zero Refresh Routing Active</span>
                </footer>
            </div>
        </div>
    `;
};

const container = document.getElementById('app');
if (container) {
    mount(App, container);
}
