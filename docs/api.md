# API Reference

## `createStore(initialState)`

Creates a reactive store proxy.

*   **Arguments**:
    *   `initialState` (Object): The initial state object.
*   **Returns**: `Proxy` of the state.

## `action(handler, config)`

Wraps a function with the Dispatcher logic.

*   **Arguments**:
    *   `handler` (Function): `(state, ...args) => void`. The logic to run. The first argument is always the *active state* proxy.
    *   `config` (Object, optional):
        *   `mode`: `'immediate' | 'stabilized' | 'paced'` (Default: `'immediate'`)
        *   `frequencyLimit`: String (e.g., `'300ms'`, `'1s'`) or Number (ms).
        *   `strategy`: `'drop-intermediate'` (Default for stabilized).
*   **Returns**: A callable function `(...args) => void`.

## `mount(componentFn, rootElement)`

Mounts a functional component to the DOM and subscribes to store updates.

*   **Arguments**:
    *   `componentFn` (Function): Returns an HTML string.
    *   `rootElement` (HTMLElement): The DOM node to render into.
*   **Behavior**:
    *   Replaces `rootElement.innerHTML` on every store change.
    *   Preserves focus and cursor position for active input elements.

## `subscribe(listener)`

Manually listen to store changes.

*   **Arguments**:
    *   `listener` (Function): Callback invoked after any action completes.

## `cx(...classes)`

Conditional class merger.

*   **Arguments**:
    *   `...classes`: Strings, arrays of strings, or falsy values (which are ignored).
*   **Returns**: A single space-separated string.
