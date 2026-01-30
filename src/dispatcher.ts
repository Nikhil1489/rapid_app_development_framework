/**
 * Silver Bullet Core - Frequency-Aware Dispatcher
 */

import { getActiveState, batch, forceNotify, allowMutation, dispatchToDevTools } from './store';

export type DispatchMode = 'immediate' | 'stabilized' | 'paced';

export interface ActionConfig {
    mode?: DispatchMode;
    frequencyLimit?: string;
}

class Dispatcher {
    timers: Map<string, any>;
    lastExecutions: Map<string, number>;

    constructor() {
        this.timers = new Map();
        this.lastExecutions = new Map();
    }

    dispatch(actionFn: Function, config: ActionConfig, args: any[]) {
        const { mode = 'immediate', frequencyLimit = '0ms' } = config;
        const actionId = actionFn.name || 'anonymous_action';
        const limitMs = this.parseDuration(frequencyLimit);

        if (mode === 'immediate') {
            return this.execute(actionFn, args);
        }

        if (mode === 'stabilized') {
            // Debounce behavior: Wait for silence
            return this.stabilize(actionId, actionFn, args, limitMs);
        }

        if (mode === 'paced') {
            // Throttle behavior: Enforce max frequency
            return this.pace(actionId, actionFn, args, limitMs);
        }
    }

    execute(actionFn: Function, args: any[], silent: boolean = false) {
        // Inject state as the first argument
        const state = getActiveState();
        if (!state) {
            console.warn('[Silver Bullet] No active store found. Action executed without state.');
            return;
        }

        // Batch updates: Notify only after action completes (unless silent)
        return batch(() => {
            const result = allowMutation(() => actionFn(state, ...args));

            // Log to Redux DevTools
            if (!silent) {
                const actionName = actionFn.name || 'anonymous_action';
                dispatchToDevTools(actionName, args);
            }
            return result;
        }, { silent });
    }

    stabilize(id: string, fn: Function, args: any[], delay: number) {
        if (this.timers.has(id)) {
            clearTimeout(this.timers.get(id));
        }

        return new Promise((resolve) => {
            const timer = setTimeout(() => {
                this.timers.delete(id);
                resolve(this.execute(fn, args));
            }, delay);
            this.timers.set(id, timer);
        });
    }

    pace(id: string, fn: Function, args: any[], limit: number) {
        const now = Date.now();
        const last = this.lastExecutions.get(id) || 0;
        const remaining = limit - (now - last);

        // Core Requirement: State must ALWAYS be updated to prevent data loss (e.g. LLM tokens).
        // Strategy: Execute silently during lockout, and schedule a trailing re-render.

        if (remaining <= 0) {
            // Leading Edge: Execute and Render immediately
            this.lastExecutions.set(id, now);
            if (this.timers.has(id)) {
                clearTimeout(this.timers.get(id));
                this.timers.delete(id);
            }
            return Promise.resolve(this.execute(fn, args, false));
        } else {
            // Lockout period: Execute silently (update state only)
            const result = this.execute(fn, args, true);

            // Schedule Trailing Edge: One final render after the frequency window closes
            if (!this.timers.has(id)) {
                const timer = setTimeout(() => {
                    forceNotify();
                    this.timers.delete(id);
                    // Update timestamp to the end of the window
                    this.lastExecutions.set(id, Date.now());
                }, remaining);
                this.timers.set(id, timer);
            }

            return Promise.resolve(result);
        }
    }

    parseDuration(str: string) {
        return parseInt(str.replace('ms', ''), 10) || 0;
    }
}

export const dispatcher = new Dispatcher();
