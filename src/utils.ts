/**
 * Silver Bullet - Utilities
 */

/**
 * Conditional class joining
 * cx('a', 'b', false && 'c') => 'a b'
 */
export const cx = (...args: any[]): string => {
    return args
        .filter(Boolean)
        .map(arg => typeof arg === 'string' ? arg.trim() : arg)
        .filter(Boolean)
        .join(' ');
};
