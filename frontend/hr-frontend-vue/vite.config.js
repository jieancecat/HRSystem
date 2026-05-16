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
                // 保留/api前缀，因为后端接口的上下文路径是/api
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