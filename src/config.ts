/**
 * Silver Bullet - Global Configuration
 */

export interface SBConfig {
    hotReload: boolean;
    hotReloadPort: number;
    hotReloadPath: string;
    useTailwind: boolean;
    theme: any;
}

let config: SBConfig = {
    hotReload: true,
    hotReloadPort: 35729, // Standard LiveReload port
    hotReloadPath: '/livereload',
    useTailwind: true,
    theme: {}
};

/**
 * Configure global Silver Bullet settings
 * @param userConfig 
 */
export const configure = (userConfig: Partial<SBConfig>) => {
    config = { ...config, ...userConfig };
};

/**
 * Get current configuration
 * @returns 
 */
export const getConfig = (): SBConfig => config;
