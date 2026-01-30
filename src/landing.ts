import { createStore, action, mount, cx } from './index';

// --- Store ---
const store = createStore({
    isMenuOpen: false,
    heroCount: 0
});

// --- Actions ---
const toggleMenu = action((state: any) => {
    state.isMenuOpen = !state.isMenuOpen;
});

const incrementHero = action((state: any) => {
    state.heroCount++;
});

(window as any).toggleMenu = () => toggleMenu();
(window as any).incrementHero = () => incrementHero();

// --- Component ---
const App = () => `
    <div id="sb-root">
        <!-- Navbar -->
        <nav class="fixed w-full z-50 bg-white/80 backdrop-blur-md border-b border-slate-100">
            <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div class="flex justify-between items-center h-16">
                    <a href="index.html" class="flex-shrink-0 flex items-center gap-2 hover:opacity-80 transition-opacity">
                         <div class="w-9 h-9 bg-silver-bullet-primary rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-sm">S</div>
                         <span class="font-bold text-xl tracking-tight text-slate-900">Silver Bullet</span>
                    </a>
                    <div class="hidden md:flex space-x-8">
                        <a href="/" class="text-silver-bullet-primary font-semibold">Home</a>
                        <a href="/docs/" class="text-slate-600 hover:text-silver-bullet-primary transition-colors font-semibold">Documentation</a>
                        <a href="/examples/" class="text-slate-600 hover:text-silver-bullet-primary transition-colors font-semibold">Examples</a>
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
                    <a href="/" class="block px-3 py-2 rounded-md text-base font-medium text-silver-bullet-primary bg-blue-50">Home</a>
                    <a href="/docs/" class="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-50">Documentation</a>
                    <a href="/examples/" class="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-50">Examples</a>
                </div>
            </div>
        </nav>

        <!-- Hero Section -->
        <section class="relative pt-32 pb-20 lg:pt-40 lg:pb-28 overflow-hidden">
            <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
                <div class="inline-flex items-center px-4 py-2 rounded-full bg-blue-50 text-silver-bullet-primary text-sm font-semibold mb-8">
                    <span class="flex h-2 w-2 rounded-full bg-silver-bullet-primary mr-2 animate-pulse"></span>
                    v0.1.0 Beta Now Available
                </div>
                <h1 class="text-5xl md:text-7xl font-extrabold text-slate-900 tracking-tight mb-8">
                    Ultra Fast.<br>
                    <span class="text-transparent bg-clip-text bg-gradient-to-r from-silver-bullet-primary to-silver-bullet-secondary">Reactive Action.</span>
                </h1>
                <p class="mt-4 max-w-2xl mx-auto text-xl text-slate-600 mb-10">
                    The JavaScript framework built for <strong>Frequency-Aware</strong> applications. 
                    Render millions of rows at 60FPS with the power of the Silver Bullet dispatcher.
                </p>
                <div class="flex justify-center gap-4">
                    <a href="./examples/index.html" class="px-8 py-4 rounded-full bg-silver-bullet-primary text-white font-bold text-lg shadow-lg hover:bg-blue-600 hover:shadow-xl transition-all transform hover:-translate-y-1">
                        Explore Demos
                    </a>
                    <button onclick="incrementHero()" class="px-8 py-4 rounded-full bg-white text-slate-700 border border-slate-200 font-bold text-lg shadow-sm hover:bg-slate-50 transition-all flex items-center gap-2">
                        <span>Interacted: ${store.heroCount}</span>
                    </button>
                </div>
            </div>
            
            <!-- Background Decoration -->
            <div class="absolute top-0 left-1/2 transform -translate-x-1/2 w-full h-full z-0 opacity-30 pointer-events-none">
                 <div class="absolute top-20 left-10 w-72 h-72 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
                 <div class="absolute top-20 right-10 w-72 h-72 bg-emerald-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
            </div>
        </section>

        <!-- Features Grid -->
        <section class="py-20 bg-slate-50">
            <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div class="grid md:grid-cols-3 gap-12">
                     <!-- Feature 1 -->
                     <a href="./docs/index.html" class="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow group">
                        <div class="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center text-silver-bullet-primary mb-6 group-hover:bg-silver-bullet-primary group-hover:text-white transition-colors">
                            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
                        </div>
                        <h3 class="text-xl font-bold text-slate-900 mb-3 group-hover:text-silver-bullet-primary transition-colors">Frequency-Aware</h3>
                        <p class="text-slate-600 leading-relaxed">
                            Built-in <code>stabilized</code> and <code>paced</code> modes handle rapid user input at the framework level. Zero lag for AI streaming.
                        </p>
                    </a>
                    <!-- Feature 2 -->
                    <a href="./docs/api/index.html" class="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow group">
                        <div class="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center text-silver-bullet-secondary mb-6 group-hover:bg-silver-bullet-secondary group-hover:text-white transition-colors">
                            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4"/></svg>
                        </div>
                        <h3 class="text-xl font-bold text-slate-900 mb-3 group-hover:text-silver-bullet-secondary transition-colors">Unified Store</h3>
                        <p class="text-slate-600 leading-relaxed">
                            A single source of truth powered by Proxies. State management is simple, mutable, and automatically connected to your UI.
                        </p>
                    </a>
                    <!-- Feature 3 -->
                    <a href="./examples/benchmark.html" class="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow group">
                        <div class="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center text-purple-500 mb-6 group-hover:bg-purple-500 group-hover:text-white transition-colors">
                            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01"/></svg>
                        </div>
                        <h3 class="text-xl font-bold text-slate-900 mb-3 group-hover:text-purple-500 transition-colors">Million Row Performance</h3>
                        <p class="text-slate-600 leading-relaxed">
                            Designed with speed in mind. The Data Supplier pattern enables rendering massive datasets with sub-1ms DOM patching.
                        </p>
                    </a>
                </div>
            </div>
        </section>

        <!-- CTA -->
         <section class="py-20">
            <div class="max-w-4xl mx-auto px-4 text-center">
                <h2 class="text-3xl font-bold text-slate-900 mb-6">Ready for the Silver Bullet?</h2>
                <p class="text-lg text-slate-600 mb-8">
                    Explore the feature gallery and verify the benchmarks yourself.
                </p>
                <a href="./examples/index.html" class="inline-block px-8 py-4 rounded-lg bg-slate-900 text-white font-bold hover:bg-slate-800 transition-colors">
                    View Examples
                </a>
            </div>
        </section>

        <footer class="bg-white border-t border-slate-100 py-12">
             <div class="max-w-7xl mx-auto px-4 text-center text-slate-400">
                <p>&copy; 2024 Silver Bullet Framework. Released under ISC License.</p>
             </div>
        </footer>
    </div>
`;

window.addEventListener('DOMContentLoaded', () => {
    mount(App, document.getElementById('app')!);
});
