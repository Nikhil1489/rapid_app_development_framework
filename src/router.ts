/**
 * Silver Bullet Core - Routing System (SIMD/Segment Optimized)
 */

import { allowMutation, batch } from './store';

export interface Route {
    path: string;
    component: (params?: any) => string;
    title?: string;
    meta?: Record<string, string>;
    segments?: string[]; // Optimization: partial "SIMD" segments
    isWildcard?: boolean;
}

export interface RouterOptions {
    initAnchors?: boolean;
    store: any; // Requires global store instance
}

// Optimization: Pre-split path for faster scanning
const parseSegments = (path: string): string[] => {
    return path.split('/').filter(s => s.length > 0);
};

export class Router {
    routes: Route[];
    store: any;
    currentRoute: Route | null = null;

    constructor(routes: Route[], store: any) {
        this.store = store;
        this.routes = routes.map(route => ({
            ...route,
            segments: parseSegments(route.path),
            isWildcard: route.path.includes('*')
        }));

        // Initialize Router State within Global Store
        // Robust initialization using allowMutation
        allowMutation(() => {
            // Check if router exists, if not initialize it
            if (!this.store.router) {
                this.store.router = {
                    path: typeof window !== 'undefined' ? window.location.pathname : '/',
                    params: {}
                };
            }
        });

        if (typeof window !== 'undefined') {
            window.addEventListener('popstate', () => {
                this.handleNavigation(window.location.pathname);
            });

            // Initial match
            this.handleNavigation(window.location.pathname);
        }
    }

    matchRoute(urlSegments: string[]): { route: Route, params: Record<string, string> } | null {
        // Linear scan optimizing for segment mismatch (SIMD concept applied to JS arrays)
        for (const route of this.routes) {
            const routeSegments = route.segments!;
            const params: Record<string, string> = {};
            let isMatch = true;

            // 1. Wildcard Optimization
            if (route.isWildcard) {
                if (route.path === '*' || route.path === '/*') return { route, params };

                // Prefix match behavior for /docs/*
                if (urlSegments.length >= routeSegments.length - 1) {
                    for (let i = 0; i < routeSegments.length - 1; i++) {
                        if (routeSegments[i] !== urlSegments[i]) {
                            isMatch = false;
                            break;
                        }
                    }
                    if (isMatch) return { route, params };
                }
                continue;
            }

            // 2. Length Check (Fast Fail)
            if (routeSegments.length !== urlSegments.length) continue;

            // 3. Segment Match
            for (let i = 0; i < routeSegments.length; i++) {
                const rS = routeSegments[i];
                const uS = urlSegments[i];

                if (rS.charCodeAt(0) === 58) { // ':' character check (Fast)
                    params[rS.slice(1)] = uS;
                } else if (rS !== uS) {
                    isMatch = false;
                    break;
                }
            }

            if (isMatch) return { route, params };
        }

        return null;
    }

    handleNavigation(path: string) {
        // Normalize path
        const urlSegments = parseSegments(path);

        console.log(`[Router] Navigating to: ${path}`);
        const match = this.matchRoute(urlSegments);

        if (match) {
            console.log(`[Router] Match: ${match.route.path}`);
            batch(() => {
                this.currentRoute = match.route;
                allowMutation(() => {
                    // Ensure store.router exists before assignment to avoid crash
                    if (!this.store.router) this.store.router = { path: '/', params: {} };

                    this.store.router.params = match.params;
                    this.store.router.path = path;
                });
            });

            this.updateSEO(match.route);
        } else {
            console.warn('[Router] No match');
            // Fallback to 404
            batch(() => {
                this.currentRoute = this.routes.find(r => r.path === '*') || { path: '*', component: () => '<h1>404 Not Found</h1>' };
                allowMutation(() => {
                    if (!this.store.router) this.store.router = { path: '/', params: {} };
                    this.store.router.params = {};
                    this.store.router.path = path;
                });
            });
        }
    }

    private updateSEO(route: Route) {
        if (typeof document === 'undefined') return;
        if (route.title) document.title = route.title;
        if (route.meta) {
            Object.entries(route.meta).forEach(([name, content]) => {
                let metaEl = document.querySelector(`meta[name="${name}"]`) || document.querySelector(`meta[property="${name}"]`);
                if (!metaEl) {
                    metaEl = document.createElement('meta');
                    if (name.startsWith('og:')) metaEl.setAttribute('property', name);
                    else metaEl.setAttribute('name', name);
                    document.head.appendChild(metaEl);
                }
                metaEl.setAttribute('content', content);
            });
        }
    }

    navigate(path: string) {
        if (typeof window === 'undefined') return;
        if (window.location.pathname === path) return;
        window.history.pushState({}, '', path);
        this.handleNavigation(window.location.pathname);
    }

    initAnchors() {
        if (typeof window === 'undefined') return;
        window.addEventListener('click', (e) => {
            const link = (e.target as Element).closest('a');
            if (link) {
                const href = link.getAttribute('href');

                // CRITICAL: Only hijack links explicitly marked with data-sb-link
                // This allows cross-app navigation (/docs, /examples) to trigger full page reloads
                // while keeping intra-app navigation (within docs or examples) as SPA
                if (href && link.hasAttribute('data-sb-link')) {
                    // Internal SPA navigation
                    if (href.startsWith('/') || href.startsWith(window.location.origin)) {
                        e.preventDefault();
                        const url = new URL(href, window.location.origin);
                        this.navigate(url.pathname);
                    }
                }
                // If no data-sb-link, let browser handle it normally (full page reload)
            }
        });
    }

    view() {
        if (!this.currentRoute) return '';
        return this.currentRoute.component(this.store.router.params);
    }

    /**
     * Helper for active link detection
     */
    is(path: string) {
        if (!this.store.router) return false;
        return this.store.router.path === path;
    }
}

export const createRouter = (routes: Route[], options: RouterOptions) => new Router(routes, options.store); // options.store is strictly required now

export const navigate = (path: string) => {
    // Helper access
    console.warn('[Silver Bullet] navigate() standalone is deprecated. Use router instance or Link.');
};

export const Link = ({ to, text, className = '' }: { to: string, text: string, className?: string }) => {
    // Add data-sb-link to opt-in to SPA routing
    return `<a href="${to}" data-sb-link class="${className}">${text}</a>`;
};
