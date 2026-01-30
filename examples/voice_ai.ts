import { createStore, action, mount, configure } from '../src/index';
import { getVoiceAIConfig, isVoiceAIConfigured } from './voice_ai_config';

configure({ useTailwind: true });

interface VoiceState {
    isListening: boolean;
    transcript: string;
    isThinking: boolean;
    response: string;
    volume: number;
    error: string;
    isSpeaking: boolean;
    isConfigured: boolean;
    apiKey: string;
}

const config = getVoiceAIConfig();

const state = createStore<VoiceState>({
    isListening: false,
    transcript: '',
    isThinking: false,
    response: 'I am your neural assistant. Ready for your command.',
    volume: 0,
    error: '',
    isSpeaking: false,
    isConfigured: isVoiceAIConfigured(),
    apiKey: config.apiKey
});

// Web Speech API
let recognition: any = null;
let synthesis: SpeechSynthesis | null = null;

// Initialize Speech Recognition
const initSpeechRecognition = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
        setError('Speech recognition is not supported in this browser. Please use Chrome or Edge.');
        return null;
    }

    const recognitionInstance = new SpeechRecognition();
    recognitionInstance.continuous = false;
    recognitionInstance.interimResults = true;
    recognitionInstance.lang = config.language;

    recognitionInstance.onstart = () => {
        setListeningState(true);
        clearError();
    };

    recognitionInstance.onresult = (event: any) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
                finalTranscript += transcript;
            } else {
                interimTranscript += transcript;
            }
        }

        if (interimTranscript) {
            updateTranscript(interimTranscript);
        }

        if (finalTranscript) {
            updateTranscript(finalTranscript);
            // Send to LLM
            handleLLMRequest(finalTranscript);
        }
    };

    recognitionInstance.onerror = (event: any) => {
        setListeningState(false);

        switch (event.error) {
            case 'no-speech':
                setError('No speech detected. Please try again.');
                break;
            case 'audio-capture':
                setError('Microphone not found. Please check your device.');
                break;
            case 'not-allowed':
                setError('Microphone permission denied. Please allow microphone access.');
                break;
            default:
                setError(`Speech recognition error: ${event.error}`);
        }
    };

    recognitionInstance.onend = () => {
        setListeningState(false);
    };

    return recognitionInstance;
};

// Initialize Text-to-Speech
const initTextToSpeech = () => {
    if ('speechSynthesis' in window) {
        return window.speechSynthesis;
    }
    return null;
};

// Actions
const updateVolume = action((state: VoiceState, volume: number) => {
    state.volume = volume;
});

const updateTranscript = action((state: VoiceState, text: string) => {
    state.transcript = text;
});

const setListeningState = action((state: VoiceState, isListening: boolean) => {
    state.isListening = isListening;
});

const setThinkingState = action((state: VoiceState, isThinking: boolean) => {
    state.isThinking = isThinking;
});

const setResponse = action((state: VoiceState, response: string) => {
    state.response = response;
});

const setError = action((state: VoiceState, error: string) => {
    state.error = error;
});

const clearError = action((state: VoiceState) => {
    state.error = '';
});

const setSpeakingState = action((state: VoiceState, isSpeaking: boolean) => {
    state.isSpeaking = isSpeaking;
});

const setApiKey = action((state: VoiceState, apiKey: string) => {
    state.apiKey = apiKey;
    state.isConfigured = apiKey.length > 0;
});

// LLM Integration
const handleLLMRequest = async (userMessage: string) => {
    setThinkingState(true);
    clearError();

    try {
        const apiKey = state.apiKey || config.apiKey;

        if (!apiKey) {
            throw new Error('API key not configured. Please enter your Gemini API key.');
        }

        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${config.model}:generateContent?key=${apiKey}`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    contents: [{
                        parts: [{
                            text: userMessage
                        }]
                    }],
                    generationConfig: {
                        temperature: 0.7,
                        maxOutputTokens: 200,
                    }
                })
            }
        );

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error?.message || 'Failed to get response from AI');
        }

        const data = await response.json();
        const aiResponse = data.candidates?.[0]?.content?.parts?.[0]?.text || 'I apologize, but I could not generate a response.';

        setThinkingState(false);
        setResponse(aiResponse);

        // Speak the response
        speakResponse(aiResponse);

    } catch (error: any) {
        setThinkingState(false);
        setError(error.message || 'An error occurred while processing your request.');
        setResponse('Sorry, I encountered an error. Please try again.');
    }
};

// Text-to-Speech
const speakResponse = (text: string) => {
    if (!synthesis) {
        synthesis = initTextToSpeech();
    }

    if (!synthesis) {
        setError('Text-to-speech is not supported in this browser.');
        return;
    }

    // Cancel any ongoing speech
    synthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = config.speechRate;
    utterance.pitch = config.speechPitch;
    utterance.lang = config.language;

    utterance.onstart = () => {
        setSpeakingState(true);
    };

    utterance.onend = () => {
        setSpeakingState(false);
    };

    utterance.onerror = () => {
        setSpeakingState(false);
        setError('Speech synthesis error occurred.');
    };

    synthesis.speak(utterance);
};

// Start Voice Command
const handleVoiceCommand = () => {
    if (!recognition) {
        recognition = initSpeechRecognition();
    }

    if (!recognition) {
        return; // Error already set in initSpeechRecognition
    }

    if (!state.isConfigured && !state.apiKey) {
        setError('Please enter your Gemini API key to use voice AI.');
        return;
    }

    try {
        updateTranscript('');
        clearError();
        recognition.start();
    } catch (error: any) {
        setError('Failed to start voice recognition. Please try again.');
    }
};

const handleApiKeyInput = (event: Event) => {
    const input = event.target as HTMLInputElement;
    setApiKey(input.value.trim());
};

(window as any).startListening = handleVoiceCommand;
(window as any).handleApiKeyInput = handleApiKeyInput;

const App = () => `
    <div class="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-8 text-white font-sans selection:bg-blue-500/30">
        <div class="max-w-md w-full space-y-8">
            <!-- Header -->
            <header class="text-center space-y-2">
                <div class="inline-block p-1 px-3 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[10px] font-bold uppercase tracking-widest mb-4">Neural Interface v2.4</div>
                <h1 class="text-4xl font-black tracking-tighter">Silver <span class="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-500 text-shadow-glow">Assistant</span></h1>
            </header>

            ${!state.isConfigured ? `
            <!-- API Key Input -->
            <div class="bg-yellow-500/10 border border-yellow-500/30 p-6 rounded-2xl space-y-4">
                <div class="flex items-start gap-3">
                    <svg class="w-6 h-6 text-yellow-400 flex-shrink-0 mt-1" fill="currentColor" viewBox="0 0 20 20">
                        <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"/>
                    </svg>
                    <div class="flex-1">
                        <h3 class="font-bold text-yellow-400 mb-2">API Key Required</h3>
                        <p class="text-sm text-yellow-200/80 mb-4">Enter your Gemini API key to enable voice AI. Get your key from <a href="https://aistudio.google.com/apikey" target="_blank" class="underline hover:text-yellow-100">Google AI Studio</a>.</p>
                        <input 
                            type="password" 
                            placeholder="Enter your Gemini API key"
                            oninput="handleApiKeyInput(event)"
                            class="w-full px-4 py-3 rounded-lg bg-slate-900 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
                        />
                    </div>
                </div>
            </div>
            ` : ''}

            ${state.error ? `
            <!-- Error Message -->
            <div class="bg-red-500/10 border border-red-500/30 p-4 rounded-2xl">
                <div class="flex items-start gap-3">
                    <svg class="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                        <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"/>
                    </svg>
                    <p class="text-sm text-red-200">${state.error}</p>
                </div>
            </div>
            ` : ''}

            <!-- Visualizer -->
            <div class="relative flex items-center justify-center">
                <div class="absolute inset-0 bg-blue-600/20 blur-[100px] rounded-full"></div>
                
                <div class="relative w-64 h-64 flex items-center justify-center">
                    <!-- Rotating rings -->
                    <div class="absolute inset-0 border-2 border-dashed border-blue-500/30 rounded-full ${state.isThinking || state.isSpeaking ? 'animate-spin-slow' : 'animate-spin-super-slow'}"></div>
                    <div class="absolute inset-4 border-2 border-dashed border-indigo-500/20 rounded-full ${state.isThinking ? 'animate-spin-reverse' : ''}"></div>
                    
                    <!-- Core Visualizer -->
                    <div class="w-24 h-24 rounded-full bg-blue-600 shadow-[0_0_50px_rgba(37,99,235,0.6)] flex items-center justify-center transition-all duration-300 ${state.isListening ? 'scale-125' : state.isSpeaking ? 'scale-110 animate-pulse' : 'scale-100'}">
                        ${state.isListening ? `
                            <svg class="w-10 h-10 text-white animate-pulse" fill="currentColor" viewBox="0 0 20 20"><path d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4z"/><path d="M3 10a7 7 0 0014 0h-2a5 5 0 01-10 0H3z"/></svg>
                        ` : state.isThinking ? `
                            <div class="w-12 h-12 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
                        ` : state.isSpeaking ? `
                            <svg class="w-10 h-10 text-white" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM14.657 2.929a1 1 0 011.414 0A9.972 9.972 0 0119 10a9.972 9.972 0 01-2.929 7.071 1 1 0 01-1.414-1.414A7.971 7.971 0 0017 10c0-2.21-.894-4.208-2.343-5.657a1 1 0 010-1.414zm-2.829 2.828a1 1 0 011.415 0A5.983 5.983 0 0115 10a5.984 5.984 0 01-1.757 4.243 1 1 0 01-1.415-1.415A3.984 3.984 0 0013 10a3.983 3.983 0 00-1.172-2.828 1 1 0 010-1.415z" clip-rule="evenodd"/></svg>
                        ` : `
                            <svg class="w-10 h-10 text-white" fill="currentColor" viewBox="0 0 20 20"><path d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4z"/><path d="M3 10a7 7 0 0014 0h-2a5 5 0 01-10 0H3z"/></svg>
                        `}
                    </div>
                </div>
            </div>

            <!-- Response Console -->
            <div class="bg-white/5 backdrop-blur-xl border border-white/10 p-8 rounded-[32px] space-y-6 shadow-2xl relative group">
                <div class="absolute -top-3 left-8 bg-blue-600 text-[10px] font-black uppercase tracking-[0.2em] px-3 py-1 rounded-full shadow-lg">Console</div>
                
                <div class="space-y-4">
                    <div class="space-y-1">
                        <span class="text-[10px] font-bold text-gray-500 uppercase tracking-widest">User Request</span>
                        <p class="text-blue-200 font-medium italic underline decoration-blue-500/30 underline-offset-4 min-h-[24px]">${state.transcript || 'Awaiting input...'}</p>
                    </div>
                    
                    <div class="space-y-1 pt-4 border-t border-white/5">
                        <span class="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Assistant Response</span>
                        <p class="text-white text-lg font-bold leading-snug min-h-[28px]">${state.response}</p>
                    </div>
                </div>

                <button 
                    onclick="window.startListening()"
                    ${state.isListening || state.isThinking || state.isSpeaking || !state.isConfigured ? 'disabled' : ''}
                    class="w-full bg-white text-slate-950 py-5 rounded-2xl font-black text-lg transition-all active:scale-95 hover:bg-blue-50 shadow-xl disabled:opacity-20 disabled:cursor-not-allowed group-hover:scale-[1.02]"
                >
                    ${state.isListening ? '🎤 LISTENING...' : state.isThinking ? '🤔 ANALYZING...' : state.isSpeaking ? '🔊 SPEAKING...' : '🎙️ START VOICE COMMAND'}
                </button>
            </div>
        </div>

        <style>
            @keyframes spin-slow { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
            @keyframes spin-reverse { from { transform: rotate(360deg); } to { transform: rotate(0deg); } }
            .animate-spin-slow { animation: spin-slow 20s linear infinite; }
            .animate-spin-super-slow { animation: spin-slow 40s linear infinite; }
            .animate-spin-reverse { animation: spin-reverse 5s linear infinite; }
            .text-shadow-glow { text-shadow: 0 0 20px rgba(59, 130, 246, 0.5); }
        </style>
    </div>
`;

const container = document.getElementById('app');
if (container) {
    mount(App, container);
}
