import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// https://vitejs.dev/config/
export default defineConfig({
    plugins: [vue()],
    resolve: {
        alias: {
            '@': path.resolve(__dirname, './src')
        }
    },
    server: {
        port: 5173,
        host: true,
        open: true,
        proxy: {
            // 只保留一个代理规则，将 /api 开头的请求代理到后端
            '/api': {
                target: 'http://localhost:8080',
                changeOrigin: true,
                secure: false
                // rewrite: (path) => path // 不需要重写，保持原样
                // 如果你的后端接口路径也是 /api 开头，直接代理即可
                // 如果后端没有 /api 前缀，需要去掉：rewrite: (path) => path.replace(/^\/api/, '')
            },
            '/ws': {
                target: 'ws://localhost:8080',
                ws: true,
                changeOrigin: true
            }
            // 删除 '/process' 代理规则，统一使用 '/api'
        }
    },
    build: {
        outDir: 'dist',
        assetsDir: 'assets',
        sourcemap: false,
        minify: 'terser',
        terserOptions: {
            compress: {
                drop_console: true,
                drop_debugger: true
            }
        },
        chunkSizeWarningLimit: 1000,
        cssCodeSplit: true,
        rollupOptions: {
            output: {
                chunkFileNames: 'js/[name]-[hash].js',
                entryFileNames: 'js/[name]-[hash].js',
                assetFileNames: '[ext]/[name]-[hash].[ext]',
                manualChunks: {
                    'vendor': ['vue', 'vue-router', 'pinia'],
                    'element-plus': ['element-plus'],
                    'echarts': ['echarts']
                }
            }
        }
    }
})