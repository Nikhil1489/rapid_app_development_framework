import resolve from '@rollup/plugin-node-resolve';
import postcss from 'rollup-plugin-postcss';
import typescript from '@rollup/plugin-typescript';
import html from '@rollup/plugin-html';
import commonjs from '@rollup/plugin-commonjs';
import serve from 'rollup-plugin-serve';
import livereload from 'rollup-plugin-livereload';

const isWatch = process.env.ROLLUP_WATCH === 'true';

const frameworkConfig = {
    input: 'src/index.ts',
    output: [
        {
            file: 'dist/silver-bullet.esm.js',
            format: 'es',
            sourcemap: true
        },
        {
            file: 'dist/silver-bullet.cjs.js',
            format: 'cjs',
            sourcemap: true,
            exports: 'named'
        },
        {
            file: 'dist/silver-bullet.umd.js',
            format: 'umd',
            name: 'SilverBullet',
            sourcemap: true,
            exports: 'named'
        }
    ],
    plugins: [
        resolve(),
        commonjs(),
        typescript({ tsconfig: './tsconfig.json' }),
        postcss({
            config: true,
            extensions: ['.css']
        }),
        isWatch && serve({
            open: false,
            contentBase: ['dist', '.'],
            historyApiFallback: true,
            host: 'localhost',
            port: 10001,
        }),
        isWatch && livereload({
            watch: 'dist',
            port: 35729
        })
    ].filter(Boolean)
};

const appConfig = {
    input: 'docs/docs.ts',
    output: {
        file: 'dist/docs/docs.js',
        format: 'es',
        sourcemap: true
    },
    plugins: [
        resolve(),
        commonjs(),
        typescript({ tsconfig: './tsconfig.json' }),
        postcss({
            config: true,
            extensions: ['.css']
        }),
        html({
            fileName: 'index.html',
            title: 'Silver Bullet - Documentation',
            template: ({ attributes, files, meta, publicPath, title }) => {
                const scripts = (files.js || [])
                    .map(({ fileName }) => `<script src="./${fileName}" type="module"></script>`)
                    .join('\n');
                return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title}</title>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;800&family=Fira+Code:wght@400;500&display=swap" rel="stylesheet">
    <style>#app { opacity: 0; visibility: hidden; } body { background: #fff; }</style>
</head>
<body>
    <div id="app"></div>
    ${scripts}
</body>
</html>`;
            }
        })
    ]
};

const landingConfig = {
    input: 'src/landing.ts',
    output: {
        file: 'dist/index.js',
        format: 'es',
        sourcemap: true
    },
    plugins: [
        resolve(),
        commonjs(),
        typescript({ tsconfig: './tsconfig.json' }),
        postcss({
            config: true,
            extensions: ['.css']
        }),
        html({
            fileName: 'index.html',
            title: 'Silver Bullet - High Performance Reactivity',
            template: ({ attributes, files, meta, publicPath, title }) => {
                const scripts = (files.js || [])
                    .map(({ fileName }) => `<script src="./${fileName}" type="module"></script>`)
                    .join('\n');
                return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title}</title>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;800&display=swap" rel="stylesheet">
    <style>#app { opacity: 0; visibility: hidden; } body { background: #fff; }</style>
</head>
<body>
    <div id="app"></div>
    ${scripts}
</body>
</html>`;
            }
        })
    ]
};

const createExampleConfig = (name, title) => ({
    input: `examples/${name}.ts`,
    output: {
        file: `dist/examples/${name}.js`,
        format: 'es',
        sourcemap: true
    },
    plugins: [
        resolve(),
        commonjs(),
        typescript({ tsconfig: './tsconfig.json' }),
        postcss({
            config: true,
            extensions: ['.css']
        }),
        html({
            fileName: `${name}.html`,
            title: `Silver Bullet - ${title}`,
            template: ({ attributes, files, meta, publicPath, title }) => {
                const scripts = (files.js || [])
                    .map(({ fileName }) => `<script src="./${fileName}" type="module"></script>`)
                    .join('\n');
                return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title}</title>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;800&display=swap" rel="stylesheet">
    <style>#app { opacity: 0; visibility: hidden; } body { background: #fff; }</style>
</head>
<body>
    <div id="app"></div>
    ${scripts}
</body>
</html>`;
            }
        })
    ]
});

const exampleEntryPoints = [
    createExampleConfig('examples', 'Performance Gallery'),
    createExampleConfig('hello', 'Hello World'),
    createExampleConfig('ai_chat', 'AI Chat Streaming'),
    createExampleConfig('form', 'Stabilized Search'),
    createExampleConfig('benchmark', 'Performance Benchmark'),
    createExampleConfig('kitchen_sink', 'Kitchen Sink'),
    createExampleConfig('lifecycle', 'Lifecycle Hooks'),
    createExampleConfig('routing_demo', 'Routing Demo'),
    createExampleConfig('voice_ai', 'Neural Voice Assistant')
];

export default [
    frameworkConfig,
    appConfig,
    landingConfig,
    ...exampleEntryPoints
];
