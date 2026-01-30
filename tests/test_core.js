
import { createStore, action } from '../src/index.js';

// Test 1: Store updates
console.log('--- Test 1: Store Updates ---');
const store = createStore({ count: 0 });
const inc = action((state) => {
    state.count++;
});

inc();
console.log('Count should be 1:', store.count);
if (store.count !== 1) console.error('FAIL: Store update failed');

// Test 2: Frequency Stabilization
console.log('\n--- Test 2: Frequency Stabilization (Debounce) ---');
const quickStore = createStore({ val: 0 });
const fastAction = action((state) => {
    state.val++;
    console.log('Action executed! Val:', state.val);
}, { mode: 'stabilized', frequencyLimit: '200ms' });

console.log('Triggering action 3 times quickly...');
fastAction();
fastAction();
fastAction();

setTimeout(() => {
    console.log('Final Val (should be 1):', quickStore.val);
    if (quickStore.val === 1) {
        console.log('PASS: Debounce worked');
    } else {
        console.error('FAIL: Debounce failed, val is', quickStore.val);
    }
}, 500);
