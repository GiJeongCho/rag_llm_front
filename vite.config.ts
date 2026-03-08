import { reactRouter } from '@react-router/dev/vite';
import path from 'node:path';
import { defineConfig } from 'vite';
import tsconfigPaths from 'vite-tsconfig-paths';

export default defineConfig({
    plugins: [reactRouter(), tsconfigPaths()],
    resolve: {
        alias: {
            '@': path.resolve(__dirname, 'app'),
            '@styles': path.resolve(__dirname, 'app/styles'),
            'katex/dist/katex.min.css': path.resolve(__dirname, 'app/styles/empty.css'),
            'streamdown/dist/index.css': path.resolve(__dirname, 'app/styles/empty.css'),
        },
    },
    css: {
        preprocessorOptions: {
            scss: {
                api: 'modern-compiler',
                loadPaths: [path.resolve(__dirname, 'app'), path.resolve(__dirname, 'app/styles')],
            },
        },
        devSourcemap: true,
    },
    optimizeDeps: {
        include: ['@heroicons/react/20/solid', '@headlessui/react', 'streamdown', 'react-markdown', 'rehype-highlight', 'remark-gfm'],
    },
    ssr: {
        noExternal: ['streamdown', 'rehype-katex', 'katex', 'shiki'],
    },
    server: {
        port: 5173,
        host: '0.0.0.0',
        allowedHosts: true,
        proxy: {
            '/v1': {
                target: 'http://localhost:3005',
                changeOrigin: true,
                secure: false,
            },
            '/api/mock-company': {
                target: 'http://localhost:3005',
                changeOrigin: true,
                secure: false,
                rewrite: path => path.replace(/^\/api\/mock-company/, ''),
            },
            '/mock-company': {
                target: 'http://localhost:3005',
                changeOrigin: true,
                secure: false,
            },
            '/api': {
                target: 'http://localhost:8686',
                changeOrigin: true,
                rewrite: (path) => path.replace(/^\/api/, ''),
            },
        },
    },
});
