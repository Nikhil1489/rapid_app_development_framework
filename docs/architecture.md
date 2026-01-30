# Silver Bullet Framework Architecture

**Version**: 0.1.0 (Draft)
**Philosophy**: "Reactive Action" over "Psychological Reactivity"

## 1. Core Concept: Frequency-Aware Dispatcher

Silver Bullet fundamentally changes how state changes are processed. Instead of every event immediately triggering a reaction, Silver Bullet interposes a **Frequency-Aware Dispatcher** (FAD) between the Event and the State mutation.

### The "Reactive Action" Lifecycle

```mermaid
graph LR
    E[Event Trigger] --> FAD[Frequency-Aware Dispatcher]
    
    subgraph Analysis Phase
    FAD --> FA{Frequency Analysis}
    FA -- "Stable" --> COMMIT[Commit Action]
    FA -- "Volatile" --> POLICY{Stability Policy}
    POLICY -- "Debounce" --> WAIT[Wait]
    POLICY -- "Throttle" --> QUEUE[Queue]
    POLICY -- "Ignore" --> DROP[Drop]
    WAIT --> FAD
    QUEUE --> FAD
    end
    
    COMMIT --> STORE[Unified Store]
    STORE --> RENDER[Selective Hydration]
```

### Stability Policies
Developers can define policies for actions:
- `immediate`: Standard behavior, 1:1 event-to-action.
- `stabilized`: Automatic frequency harvesting. If events fire faster than `action-frequency-signature`, they are batched or debounced.
- `paced`: Enforces a hard rhythm (e.g., max 1 update per 500ms).

## 2. System Architecture

### 2.1 Unified Store & Memoization
The Store is the single source of truth. It handles:
- **State**: The raw data.
- **Computed (Memo)**: Derived data, lazily evaluated.
- **Signals**: Dependency graph for the UI.

### 2.2 Privacy Vault (IndexedDB)
Silver Bullet includes a `Vault` class that wraps IndexedDB.
- **Scope**: Databases are prefixed with the application instance ID.
- **Access**: The `Vault` instance is not exposed on `window`. It is only accessible via dependency injection into Actions.
- **Encryption**: Optional at-rest encryption for sensitive fields.

## 3. Security & Inclusivity

### 3.1 Trust by Default (XSS Prevention)
The rendering engine uses a "Trusted Types" philosophy. String concatenation for DOM updates is forbidden.
- **Templates**: compiled to opcode instructions, never innerHTML.
- **Sanitization**: All dynamic content passes through an OWASP-compliant sanitizer before insertion.

### 3.2 Accessibility (A11y)
- **Announcer**: Built-in `SilverBullet.announce(message, priority)` for screen readers.
- **Focus Management**: The dispatcher automatically handles focus restoration after async actions complete.

## 4. PWA & Offline
- **Manifest Generation**: Silver Bullet configuration generates `manifest.json`.
- **Service Worker Controller**: Default strategy is "Stale-While-Revalidate" for static assets and "Network-First" for API actions.

## 5. Server-Side Rendering (SSR)
- **Hydration**: Silver Bullet uses "Selective Hydration". It only hydrates components that are within the viewport or have pending high-priority actions (Intelligent Resume).

## 6. SEO & Metadata Engine

Silver Bullet treats SEO as a first-class citizen with a built-in `Metadata` module.

### 6.1 Head Management
- **Universal Head**: A `useHead()` hook allows components to define title, meta tags, and link tags. These are collected during SSR and injected into the `<head>` before the response is streamed.
- **Deduplication**: The engine automatically prevents duplicate tags (e.g., ensuring only one `<title>` or `<link rel="canonical">` exists).

### 6.2 Structured Data (JSON-LD)
- **Auto-Serialization**: Silver Bullet provides a `Schema` helper that accepts a JS object and renders it as a minimized JSON-LD script tag.
- **Validation**: In development mode, the Schema helper warns about missing required fields for common schemas (Article, Product, Breadcrumb).

### 6.3 Crawler Optimization
- **Dynamic Prerendering**: For routes identified as "static" content, Silver Bullet can bypass the `Frequency-Aware Dispatcher` during SSR to ensure immediate delivery of final HTML to bots.
