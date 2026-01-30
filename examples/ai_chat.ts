import { createStore, action, mount, configure } from '../src/index';

configure({ useTailwind: true });

interface Message {
    id: number;
    role: 'user' | 'assistant';
    content: string;
}

interface ChatState {
    messages: Message[];
    input: string;
    isStreaming: boolean;
}

const state = createStore<ChatState>({
    messages: [
        { id: 1, role: 'assistant', content: "Hello! I'm the Silver Bullet AI demo. I use frequency-aware dispatching to handle high-speed text streams without UI lag. Try typing something!" }
    ],
    input: '',
    isStreaming: false
});

const updateInput = action((e: Event) => {
    state.input = (e.target as HTMLInputElement).value;
}, { mode: 'immediate' });

const sendMessage = action(async () => {
    if (!state.input.trim() || state.isStreaming) return;

    const userQuery = state.input;
    state.messages.push({
        id: Date.now(),
        role: 'user',
        content: userQuery
    });
    state.input = '';
    state.isStreaming = true;

    // Simulate streaming AI response
    const aiMessageId = Date.now() + 1;
    state.messages.push({
        id: aiMessageId,
        role: 'assistant',
        content: ''
    });

    const fullResponse = "This is a simulated high-frequency stream. Silver Bullet's dispatcher ensures that even if we update the state hundreds of times per second, the UI stays butter smooth by intelligently batching renders.";
    const words = fullResponse.split(' ');

    for (let i = 0; i < words.length; i++) {
        await new Promise(r => setTimeout(r, 40)); // Fast streaming
        const currentMsg = state.messages.find(m => m.id === aiMessageId);
        if (currentMsg) {
            currentMsg.content += (i === 0 ? '' : ' ') + words[i];
        }
    }

    state.isStreaming = false;
});

const App = () => `
    <div class="max-w-4xl mx-auto h-screen flex flex-col p-4 md:p-8">
        <header class="mb-8 flex items-center justify-between">
            <div>
                <h1 class="text-3xl font-black text-gray-900 tracking-tight">AI Chat <span class="text-blue-600">Stream</span></h1>
                <p class="text-gray-500 font-medium">High-frequency state synchronization demo.</p>
            </div>
            <div class="flex items-center space-x-2 bg-blue-50 px-4 py-2 rounded-full border border-blue-100">
                <span class="w-2 h-2 bg-blue-600 rounded-full ${state.isStreaming ? 'animate-ping' : ''}"></span>
                <span class="text-xs font-bold text-blue-700 uppercase tracking-widest">${state.isStreaming ? 'Streaming' : 'Ready'}</span>
            </div>
        </header>

        <div class="flex-1 overflow-y-auto mb-6 space-y-6 pr-4 scroll-smooth" id="chat-window">
            ${state.messages.map(m => `
                <div class="flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-300">
                    <div class="${m.role === 'user' ? 'bg-blue-600 text-white shadow-blue-200' : 'bg-white text-gray-800 border border-gray-100 shadow-sm'} max-w-[85%] p-4 rounded-2xl shadow-lg">
                        <div class="text-[10px] font-bold uppercase tracking-widest mb-1 opacity-60">${m.role}</div>
                        <div class="text-[15px] leading-relaxed font-medium transition-all duration-75">${m.content || '<span class="animate-pulse">...</span>'}</div>
                    </div>
                </div>
            `).join('')}
        </div>

        <div class="relative group">
            <input 
                type="text" 
                value="${state.input}"
                oninput="${updateInput}"
                onkeydown="${(e: KeyboardEvent) => e.key === 'Enter' && sendMessage()}"
                placeholder="${state.isStreaming ? 'AI is thinking...' : 'Ask something...'}"
                ${state.isStreaming ? 'disabled' : ''}
                class="w-full bg-white border-2 border-gray-100 focus:border-blue-500 rounded-2xl p-5 pr-16 shadow-xl outline-none transition-all font-medium placeholder:text-gray-400"
            />
            <button 
                onclick="${sendMessage}"
                ${state.isStreaming ? 'disabled' : ''}
                class="absolute right-3 top-3 bottom-3 px-6 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl font-bold transition-all active:scale-95 flex items-center"
            >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
                </svg>
            </button>
        </div>
        
        <footer class="mt-4 text-center">
            <span class="text-[10px] font-bold text-gray-300 uppercase tracking-[0.2em]">Powered by Silver Bullet Dispatcher</span>
        </footer>
    </div>
`;

const container = document.getElementById('app');
if (container) {
    mount(App, container);

    // Auto-scroll logic
    const chatWindow = document.getElementById('chat-window');
    if (chatWindow) chatWindow.scrollTop = chatWindow.scrollHeight;
}
