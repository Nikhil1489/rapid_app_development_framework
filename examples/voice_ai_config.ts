/**
 * Voice AI Configuration
 * Manages API keys and settings for the Voice AI feature
 */

export interface VoiceAIConfig {
    apiKey: string;
    model: string;
    language: string;
    speechRate: number;
    speechPitch: number;
}

/**
 * Get Voice AI configuration from environment variables
 */
export const getVoiceAIConfig = (): VoiceAIConfig => {
    return {
        apiKey: import.meta.env.VITE_GEMINI_API_KEY || '',
        model: import.meta.env.VITE_GEMINI_MODEL || 'gemini-2.0-flash-exp',
        language: import.meta.env.VITE_VOICE_LANGUAGE || 'en-US',
        speechRate: parseFloat(import.meta.env.VITE_SPEECH_RATE || '1.0'),
        speechPitch: parseFloat(import.meta.env.VITE_SPEECH_PITCH || '1.0')
    };
};

/**
 * Check if Voice AI is properly configured
 */
export const isVoiceAIConfigured = (): boolean => {
    const config = getVoiceAIConfig();
    return config.apiKey.length > 0;
};
