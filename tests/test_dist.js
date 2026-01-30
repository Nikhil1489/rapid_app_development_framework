
// Import from the CJS build distribution
// Note: In a real app this would be `import ... from 'silver-bullet'`
import { createStore, action } from '../dist/silver-bullet.esm.js';

console.log('--- Verifying Dist Build (ESM) ---');

const store = createStore({ active: false });
const activate = action((state) => {
    state.active = true;
});

activate();

if (store.active === true) {
    console.log('PASS: Dist build works!');
} else {
    console.error('FAIL: Dist build failed state update');
    process.exit(1);
}
