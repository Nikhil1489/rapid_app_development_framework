interface ImportMetaEnv {
    readonly VITE_GEMINI_API_KEY: string;
    readonly VITE_GEMINI_MODEL: string;
    readonly VITE_VOICE_LANGUAGE: string;
    readonly VITE_SPEECH_RATE: string;
    readonly VITE_SPEECH_PITCH: string;
}

interface ImportMeta {
    readonly env: ImportMetaEnv;
}
