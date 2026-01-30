# Core Concepts

## The Philosophy: Reactive Action

Traditional frameworks often rely on complex "Ref" or "Signal" graphs that trigger updates on every micro-change. **Silver Bullet** flips this: **State should only change when an Action successfully completes.**

By controlling the *flow* of actions, Silver Bullet provides built-in stability for your application.

## Frequency-Aware Dispatcher

The heart of Silver Bullet is the Dispatcher. It doesn't just execute code; it analyzes *how often* you are asking it to execute.

### Modes

When defining an `action`, you can specify a `mode`:

1.  **`immediate` (Default)**
    *   **Behavior**: Executes instantly.
    *   **Use Case**: Button clicks, form submissions, toggles.

2.  **`stabilized` (Debounce)**
    *   **Behavior**: Waits for a "silence" period (`frequencyLimit`) before executing. If a new action arrives before the timer expires, the old one is dropped (or queued, based on strategy).
    *   **Use Case**: Search bars, window resizing, auto-save text areas.
    *   **Config**: `frequencyLimit: '300ms'`

3.  **`paced` (Throttle)**
    *   **Behavior**: Executes immediately, then prevents execution for `frequencyLimit`.
    *   **Use Case**: Scroll listeners, game loops, precise interval updates.

### Usage Example

```javascript
/* Search Action: Stabilized */
export const search = action(async (state, query) => {
    // This code ONLY runs after the user stops typing for 300ms
    const results = await api.search(query);
    state.results = results;
}, {
    mode: 'stabilized',
    frequencyLimit: '300ms'
});
```

## Unified Store

Silver Bullet uses a single-tree state model (similar to Vue's reactive objects or Redux), but mutable via Proxies.

*   **Read**: Access properties directly (`store.count`).
*   **Write**: You strictly *should* only mutate state inside `action` callbacks. While technical enforcement is loose in dev, this is the pattern.
*   **React**: The `mount` function automatically subscribes to ANY change in the store tree and re-renders the component.

## Styling (Tailwind)

Silver Bullet implies a "Style-First" architecture.
*   **`cx(...classes)`**: A utility to merge class strings conditionally.
*   **Preset**: Use `require('silver-bullet/tailwind.preset')` in your user-land Tailwind config to inherit the system design tokens.
