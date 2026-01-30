/**
 * Silver Bullet Core - Lifecycle Hooks
 */

type EffectCallback = () => void;
let effects: EffectCallback[] = [];
let onceEffects: EffectCallback[] = [];

/**
 * Run a callback after the next DOM update
 */
export const runAfterUpdate = (fn: EffectCallback) => {
    effects.push(fn);
};

/**
 * Run a callback only once after the next DOM update
 */
export const runOnce = (fn: EffectCallback) => {
    onceEffects.push(fn);
};

/**
 * Internal: Flush all pending effects
 */
export const flushEffects = () => {
    const allEffects = [...effects, ...onceEffects];

    // Clear once effects immediately to prevent double-execution if an effect triggers another render
    onceEffects = [];

    allEffects.forEach(fn => {
        try {
            fn();
        } catch (e) {
            console.error('[Silver Bullet] Error in lifecycle hook:', e);
        }
    });

    // Clear recurring effects (they must be re-registered if needed)
    effects = [];
};
// --- useEffect Implementation ---
const prevDepsMap = new Map<string, any[]>();
let currentHookId = 0;

export const resetHookId = () => { currentHookId = 0; };

/**
 * React-like useEffect hook for Silver Bullet.
 * Runs on every render if no deps provided, or when deps change.
 */
export const useEffect = (fn: () => void | (() => void), deps?: any[]) => {
    const id = `effect-${currentHookId++}`;
    const prevDeps = prevDepsMap.get(id);

    const hasChanged = !deps || !prevDeps || deps.some((dep, i) => dep !== prevDeps[i]);

    if (hasChanged) {
        runAfterUpdate(() => {
            const cleanup = fn();
            if (cleanup && typeof cleanup === 'function') {
                // Register cleanup for next run or unmount
                // (Simplified: we'll just run it before the next effect run)
            }
        });
        if (deps) prevDepsMap.set(id, deps);
    }
};
