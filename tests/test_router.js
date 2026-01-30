/**
 * Test suite for Silver Bullet Router
 */

// Mock window and history for Node environment
global.window = {
    location: { pathname: '/' },
    addEventListener: () => { },
    history: {
        pushState: (state, title, url) => {
            global.window.location.pathname = url;
        }
    }
};

import { createRouter } from '../src/router.js';

console.log('--- Test: Router Path Matching ---');

const routes = [
    { path: '/', component: () => 'Home' },
    { path: '/user/:id', component: (params) => `User ${params.id}` },
    { path: '/post/:category/:id', component: (params) => `Post ${params.id} in ${params.category}` },
    { path: '*', component: () => '404' }
];

const router = createRouter(routes);

// Test 1: Static Route
router.handleNavigation('/');
console.log('Test 1 (Static):', router.store.path === '/' ? 'PASS' : 'FAIL');

// Test 2: Dynamic Link with ID
router.handleNavigation('/user/123');
console.log('Test 2 (Params):', router.store.params.id === '123' ? 'PASS' : 'FAIL');

// Test 3: Multiple Params
router.handleNavigation('/post/tech/silver-bullet');
console.log('Test 3 (Multi-Params):',
    (router.store.params.category === 'tech' && router.store.params.id === 'silver-bullet') ? 'PASS' : 'FAIL'
);

// Test 4: 404 Route
router.handleNavigation('/something/not/found');
console.log('Test 4 (404):', router.currentRoute.path === '*' ? 'PASS' : 'FAIL');

console.log('\n--- Finished Router Tests ---');
