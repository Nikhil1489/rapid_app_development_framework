/**
 * Silver Bullet Core - Action Wrapper
 */

import { dispatcher, ActionConfig } from './dispatcher';

export interface SilverBulletAction extends Function {
    (...args: any[]): any;
    _isSilverBulletAction?: boolean;
    _config?: ActionConfig;
}

export const action = (fn: Function, config: ActionConfig = {}): SilverBulletAction => {
    // Return a clearable wrapper that delegates to the dispatcher
    const wrappedAction: SilverBulletAction = (...args: any[]) => {
        return dispatcher.dispatch(fn, config, args);
    };

    // Attach metadata for debugging
    wrappedAction._isSilverBulletAction = true;
    wrappedAction._config = config;

    return wrappedAction;
};
