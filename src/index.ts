/**
 * Silver Bullet Core - Main Entry Point
 */

import { initHotReload } from './dev';
import { initStyles } from './styles';

export { createStore, mount, subscribe } from './store';
export { action } from './action';
export { dispatcher } from './dispatcher';
export { cx } from './utils';
export { createRouter, navigate, Link } from './router';
export { runOnce, runAfterUpdate, useEffect } from './lifecycle';
export { configure, getConfig } from './config';
export { vault } from './vault';

// Initialize Defaults
initHotReload();
initStyles();

