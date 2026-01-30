/**
 * Silver Bullet - Development Tools (Hot Reload)
 */

import { getConfig } from './config';

export function initHotReload(): void {
    const config = getConfig();

    // Early exit if hot reload is disabled
    if (!config.hotReload) return;

    // Detect if we are in a browser environment
    if (typeof window === 'undefined' || typeof WebSocket === 'undefined') return;

    // Only attempt hot reload in development environment
    const isDevelopment =
        window.location.hostname === 'localhost' ||
        window.location.hostname === '127.0.0.1';

    if (!isDevelopment) return;

    let socket: WebSocket | null = null;
    let retryCount = 0;
    let retryTimeoutId: number | null = null;

    const MAX_RETRIES = 5; // Maximum retry attempts
    const BASE_DELAY = 1000; // Base delay for exponential backoff (1 second)
    const MAX_DELAY = 30000; // Maximum retry delay (30 seconds)

    /**
     * Clean up WebSocket connection and clear any pending retries
     */
    const cleanup = (): void => {
        if (socket) {
            socket.onopen = null;
            socket.onmessage = null;
            socket.onerror = null;
            socket.onclose = null;

            if (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING) {
                socket.close();
            }
            socket = null;
        }

        if (retryTimeoutId !== null) {
            clearTimeout(retryTimeoutId);
            retryTimeoutId = null;
        }
    };

    /**
     * Establish WebSocket connection with exponential backoff retry logic
     */
    const connect = (): void => {
        // Stop retrying after max attempts
        if (retryCount >= MAX_RETRIES) {
            console.warn('[Hot Reload] Max retry attempts reached. Hot reload disabled.');
            return;
        }

        // Clean up any existing connection
        cleanup();

        try {
            // Use configuration values for WebSocket connection
            const wsUrl = `ws://${window.location.hostname}:${config.hotReloadPort}${config.hotReloadPath}`;
            socket = new WebSocket(wsUrl);

            socket.onopen = (): void => {
                retryCount = 0; // Reset retry count on successful connection

                // Send handshake message to LiveReload server
                if (socket && socket.readyState === WebSocket.OPEN) {
                    socket.send(JSON.stringify({
                        command: 'hello',
                        protocols: ['http://livereload.com/protocols/official-7']
                    }));
                }
            };

            socket.onmessage = (event: MessageEvent): void => {
                try {
                    const data = JSON.parse(event.data as string);

                    // Handle reload command from LiveReload server
                    if (data && data.command === 'reload') {
                        window.location.reload();
                    }
                } catch (parseError) {
                    // Silently ignore malformed messages
                }
            };

            socket.onerror = (): void => {
                // Suppress error output to reduce console noise
            };

            socket.onclose = (): void => {
                socket = null;
                retryCount++;

                // Calculate exponential backoff delay
                const delay = Math.min(BASE_DELAY * Math.pow(2, retryCount - 1), MAX_DELAY);

                // Schedule reconnection attempt
                retryTimeoutId = window.setTimeout(connect, delay);
            };

        } catch (error) {
            // Handle WebSocket construction errors
            retryCount++;
            const delay = Math.min(BASE_DELAY * Math.pow(2, retryCount - 1), MAX_DELAY);
            retryTimeoutId = window.setTimeout(connect, delay);
        }
    };

    // Clean up on page unload
    window.addEventListener('beforeunload', cleanup);

    // Start the connection
    connect();
}
