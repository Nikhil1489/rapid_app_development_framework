/**
 * Silver Bullet - Style Initialization (Tailwind Integration)
 */

import { getConfig } from './config';

/**
 * Injects Tailwind CSS CDN and applies the framework design system.
 */
export function initStyles() {
    const config = getConfig();
    if (!config.useTailwind) return;

    if (typeof document === 'undefined') return;

    // 0. Inject immediate loader to prevent blank screen
    injectLoader();

    // 1. Inject Tailwind CDN if not already present
    if (!document.querySelector('script[src*="tailwindcss.com"]')) {
        const script = document.createElement('script');
        script.src = 'https://cdn.tailwindcss.com?plugins=typography';
        document.head.appendChild(script);

        // Wait for Tailwind to be ready before applying config
        script.onload = () => {
            applyTailwindConfig(config.theme);
        };
    } else {
        // Tailwind already exists, just apply/update config
        applyTailwindConfig(config.theme);
    }
}

/**
 * Injects a branded loader into the #app container to prevent FOUC.
 */
export function injectLoader() {
    if (typeof document === 'undefined') return;
    const app = document.getElementById('app');
    if (!app || app.innerHTML.trim() !== '') return;

    const loader = document.createElement('div');
    loader.id = 'sb-loader';
    loader.style.cssText = `
        position: fixed;
        inset: 0;
        background: #fff;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        z-index: 9999;
        transition: opacity 0.5s ease;
        font-family: 'Inter', sans-serif;
    `;

    loader.innerHTML = `
        <div class="sb-spinner-container" style="position: relative; width: 64px; height: 64px;">
            <div style="position: absolute; inset: 0; border: 4px solid #3B82F6; border-radius: 50%; opacity: 0.2;"></div>
            <div style="position: absolute; inset: 0; border: 4px solid transparent; border-top-color: #3B82F6; border-radius: 50%; animation: sb-spin 1s cubic-bezier(0.5, 0, 0.5, 1) infinite;"></div>
            <div style="position: absolute; inset: 12px; border: 4px solid transparent; border-bottom-color: #10B981; border-radius: 50%; animation: sb-spin 1.5s reverse linear infinite; opacity: 0.6;"></div>
        </div>
        <div style="margin-top: 24px; color: #1e293b; font-size: 16px; font-weight: 800; tracking: -0.025em; text-transform: uppercase; letter-spacing: 0.1em;">Silver Bullet</div>
        <div style="margin-top: 4px; color: #94a3b8; font-size: 12px; font-weight: 500;">Initializing Framework...</div>
        <style>
            @keyframes sb-spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        </style>
    `;

    app.appendChild(loader);
}

let revealed = false;

/**
 * Robustly reveals the application after ensuring styles are ready.
 * Uses a hidden sentinel element to verify Tailwind processing.
 */
export async function revealApp() {
    if (typeof document === 'undefined' || revealed) return;
    const app = document.getElementById('app');
    if (!app) return;

    // 1. Ensure a sentinel exists to check for Tailwind processing + Custom Config
    let sentinel = document.getElementById('sb-sentinel');
    if (!sentinel) {
        sentinel = document.createElement('div');
        sentinel.id = 'sb-sentinel';
        sentinel.className = 'text-silver-bullet-primary absolute invisible pointer-events-none opacity-0';
        document.body.appendChild(sentinel);
    }

    // 2. Poll until the sentinel reflects CUSTOM Tailwind styles
    const stylesReady = await waitForStyles(sentinel);

    if (stylesReady) {
        revealed = true;
        const loader = document.getElementById('sb-loader');

        // Final frame deferral for layout stability
        requestAnimationFrame(() => {
            if (loader) loader.style.opacity = '0';

            // Reveal app
            app.style.visibility = 'visible';
            app.style.opacity = '1';
            app.style.transition = 'opacity 0.6s cubic-bezier(0.4, 0, 0.2, 1)';

            // Final cleanup
            setTimeout(() => {
                if (loader && loader.parentNode) loader.parentNode.removeChild(loader);
                if (sentinel && sentinel.parentNode) sentinel.parentNode.removeChild(sentinel);
            }, 700);
        });
    }
}

/**
 * Polls an element until its computed styles reflect the expected Tailwind values.
 */
function waitForStyles(el: HTMLElement, timeout = 2500): Promise<boolean> {
    const start = Date.now();
    return new Promise((resolve) => {
        const check = () => {
            const style = window.getComputedStyle(el);
            const color = style.color;

            // resilient check for rgb(59, 130, 246)
            const isCustomColorReady = color.includes('59, 130, 246');

            if (isCustomColorReady || (Date.now() - start > timeout)) {
                if (Date.now() - start > timeout) {
                    console.warn('[Silver Bullet] UI Reveal triggered by timeout.');
                }
                resolve(true);
            } else {
                requestAnimationFrame(check);
            }
        };
        check();
    });
}

function applyTailwindConfig(userTheme: any = {}) {
    if (typeof window === 'undefined') return;

    const win = window as any;
    win.tailwind = win.tailwind || {};
    win.tailwind.config = {
        theme: {
            extend: {
                colors: {
                    'silver-bullet': {
                        primary: '#3B82F6',   // Blue 500
                        secondary: '#10B981', // Emerald 500
                        danger: '#EF4444',    // Red 500
                        surface: '#F8FAFC',   // Slate 50
                        ...(userTheme.colors || {})
                    }
                },
                fontFamily: {
                    sans: ['Inter', 'sans-serif'],
                    ...(userTheme.fontFamily || {})
                },
                ...userTheme
            }
        }
    };
}
