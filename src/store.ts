import morphdom from 'morphdom';
import { flushEffects } from './lifecycle';
import { revealApp } from './styles';

type Subscriber = () => void;
const subscribers = new Set<Subscriber>();
let batchDepth = 0;

let activeState: any = null;

// Strict Mode Flag
let isMutationAllowed = false;

export const allowMutation = <T>(fn: () => T): T => {
    const prev = isMutationAllowed;
    isMutationAllowed = true;
    try {
        return fn();
    } finally {
        isMutationAllowed = prev;
    }
};

// DevTools & Singleton Reference
let devTools: any = null;
const isBrowser = typeof window !== 'undefined';

if (isBrowser && (window as any).__REDUX_DEVTOOLS_EXTENSION__) {
    devTools = (window as any).__REDUX_DEVTOOLS_EXTENSION__.connect({ name: 'Silver Bullet App' });
}

export const createStore = <T extends object>(initialState: T): T => {
    // Singleton Check: If a store already exists, warn or return (but for now support one root)
    if (activeState) {
        console.warn('[Silver Bullet] A store is already active. Silver Bullet favors a Single Source of Truth.');
    }

    const handler: ProxyHandler<T> = {
        set(target, property, value) {
            if (!isMutationAllowed) {
                console.error(`[Silver Bullet] Strict Mode Error: Direct state mutation detected on property '${String(property)}'. State changes must happen inside an action.`);
                throw new Error('[Silver Bullet] State mutation allowed only inside actions.');
            }
            (target as any)[property] = value;
            notify();

            // DevTools: Send update
            // if (devTools) {
            //     devTools.send(`MUTATE ${String(property)}`, JSON.parse(JSON.stringify(activeState)));
            // }
            return true;
        },
        get(target, property) {
            return (target as any)[property];
        }
    };

    // Deep Proxy could be implemented here for nested strictness, 
    // but for now we stick to shallow strictness for performance.
    const state = new Proxy(initialState, handler);
    activeState = state;

    // DevTools: Init & Subscribe
    if (devTools) {
        devTools.init(initialState);

        devTools.subscribe((message: any) => {
            if (message.type === 'DISPATCH') {
                switch (message.payload.type) {
                    case 'COMMIT':
                        devTools.init(activeState);
                        break;
                    case 'RESET':
                        window.location.reload();
                        break;
                    case 'ROLLBACK':
                    case 'JUMP_TO_STATE':
                    case 'JUMP_TO_ACTION':
                        if (message.state) {
                            const newState = JSON.parse(message.state);
                            allowMutation(() => {
                                batch(() => {
                                    Object.assign(activeState, newState);
                                });
                            });
                        }
                        break;
                }
            }
        });
    }

    return state;
};

// Helper to log actions to DevTools from Dispatcher
export const dispatchToDevTools = (actionName: string, payload: any = {}) => {
    if (devTools && activeState) {
        devTools.send({ type: actionName, payload }, JSON.parse(JSON.stringify(activeState)));
    }
};

export const getActiveState = () => activeState;

export const batch = <T>(fn: () => T, options: { silent?: boolean } = {}): T => {
    const { silent = false } = options;
    batchDepth++;
    try {
        return fn();
    } finally {
        batchDepth--;
        if (batchDepth === 0 && !silent) {
            notify();
        }
    }
};

// Internal subscription mechanism for the rendering engine
export const subscribe = (callback: Subscriber) => {
    subscribers.add(callback);
    return () => subscribers.delete(callback);
};

const notify = () => {
    if (batchDepth > 0) return;
    subscribers.forEach(callback => callback());
};

export const forceNotify = () => {
    subscribers.forEach(callback => callback());
};

// Helper for 'mount' to connect store updates to UI re-render
export const mount = (componentFn: () => string, rootElement: HTMLElement) => {
    const render = () => {
        // 1. Capture Focus State
        const activeEl = document.activeElement as HTMLInputElement | HTMLTextAreaElement | null;
        const activeId = activeEl && activeEl.id;
        const selectionStart = activeEl && activeEl.selectionStart;
        const selectionEnd = activeEl && activeEl.selectionEnd;

        // 2. Render HTML
        console.time('[Silver Bullet] StringGen');
        const html = componentFn();
        console.timeEnd('[Silver Bullet] StringGen');

        // Heuristic: For massive DOM updates, MorphDOM overhead (parsing + diffing) exceeds the benefit.
        // Fallback to innerHTML for raw speed when content is very large (> 50k chars).
        // 10k items * ~100 chars = 1,000,000 chars.
        const LARGE_DOM_THRESHOLD = 50000;

        if (rootElement.childElementCount === 0 || html.length > LARGE_DOM_THRESHOLD) {
            // Initial Render or Massive Update (Fastest)
            // Note: This destroys DOM state (scroll, input values) in changed regions, 
            // but restoreFocus handles the basics.
            rootElement.innerHTML = html;
        } else {
            // Update (Diffing)
            // Use <template> for significantly faster HTML-to-DOM parsing
            console.time('[Silver Bullet] ParseHTML');
            const template = document.createElement('template');
            template.innerHTML = html;
            const content = template.content;
            console.timeEnd('[Silver Bullet] ParseHTML');

            console.time('[Silver Bullet] MorphDOM');
            morphdom(rootElement, content, {
                childrenOnly: true,
                // OPTIMIZATION: Skip branch if node hasn't changed (requires 'data-checksum' or similar heuristic provided by template)
                // OR skip if the element has an ID and it's already in the same state (fallback to identity check)
                onBeforeElUpdated: function (fromEl, toEl) {
                    // If the content is identical, skip this sub-tree
                    if (fromEl.isEqualNode(toEl)) {
                        return false;
                    }
                    return true;
                },
                // OPTIMIZATION: Use 'id' or 'key' attribute for element reordering
                getNodeKey: function (node: Node) {
                    if (node instanceof HTMLElement) {
                        return node.id || node.getAttribute('key') || null;
                    }
                    return null;
                }
            });
            console.timeEnd('[Silver Bullet] MorphDOM');
        }

        // 3. Restore Focus (Morphdom usually preserves it, but we keep as backup/poly-fill logic)
        if (activeId) {
            const el = document.getElementById(activeId) as HTMLInputElement | HTMLTextAreaElement | null;
            if (el) {
                el.focus();
                // Restore cursor position for inputs/textareas
                if (typeof selectionStart === 'number' && typeof selectionEnd === 'number' && el.setSelectionRange) {
                    try {
                        el.setSelectionRange(selectionStart, selectionEnd);
                    } catch (e) {
                        // Ignore errors for non-text inputs
                    }
                }
            }
        }

        // 4. Lifecycle Hooks
        flushEffects();
    };

    // Initial render
    render();

    // Reveal the app (hidden by default to prevent FOUC)
    revealApp();

    // Subscribe to store updates
    subscribe(render);
};
