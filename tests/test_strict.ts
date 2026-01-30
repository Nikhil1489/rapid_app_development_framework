
import { createStore } from '../src/store';
import { action } from '../src/action';

// 1. Setup Store
const state = createStore({
    count: 0
});

console.log('--- Starting Strict Mode Verified ---');

// 2. Test Direct Mutation (Should Fail)
try {
    console.log('Test 1: Attempting direct mutation...');
    state.count = 1;
    console.error('FAIL: Direct mutation success (Expected Error)');
} catch (e: any) {
    console.log('PASS: Direct mutation blocked:', e.message);
}

// 3. Test Action Mutation (Should Succeed)
const increment = action((s: any) => {
    s.count++;
});

try {
    console.log('Test 2: Attempting action mutation...');
    increment();
    if (state.count === 1) {
        console.log('PASS: Action mutation successful. Count is', state.count);
    } else {
        console.error('FAIL: Action mutation failed to update state.');
    }
} catch (e) {
    console.error('FAIL: Action mutation threw error:', e);
}
