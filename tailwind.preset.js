/**
 * Silver Bullet Framework - Default Tailwind Preset
 * Usage: In tailwind.config.js: presets: [require('silver-bullet/tailwind.preset')]
 */
module.exports = {
    theme: {
        extend: {
            colors: {
                'silver-bullet': {
                    primary: '#3B82F6', // Blue 500
                    secondary: '#10B981', // Emerald 500
                    danger: '#EF4444', // Red 500
                    surface: '#F3F4F6' // Gray 100
                }
            }
        }
    },
    plugins: []
};
