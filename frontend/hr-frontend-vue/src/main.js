import { createApp } from 'vue'
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import App from './App.vue'
import router from './router'
import { permission } from '@/utils/permission'

// 处理 ResizeObserver 错误
const originalError = console.error;
console.error = (...args) => {
    if (args[0] && typeof args[0] === 'string' && args[0].includes('ResizeObserver')) {
        return;
    }
    originalError.apply(console, args);
};

if (typeof window !== 'undefined') {
    const resizeObserverErr = window.onerror;
    window.onerror = function(err) {
        if (err && err.toString().includes('ResizeObserver')) {
            return false;
        }
        if (resizeObserverErr) return resizeObserverErr.apply(this, arguments);
    };
}

// 图标映射
const icons = { ...ElementPlusIconsVue }
const missingIcons = {
    'Music': icons['Headphones'] || icons['VideoCamera'] || icons['VideoPlay'],
    'FileText': icons['Document'] || icons['Files'],
    'File': icons['Document'] || icons['Files'],
    'FileDoc': icons['Document'] || icons['Files'],
    'Headphones': icons['Headset'] || icons['VideoCamera']
}
const allIcons = { ...icons, ...missingIcons }

// 确保 process 变量存在
if (typeof process === 'undefined') {
    window.process = {
        env: {
            NODE_ENV: import.meta.env.MODE || 'development',
            VUE_APP_API_URL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
            VUE_APP_TITLE: import.meta.env.VITE_APP_TITLE || 'HR系统'
        },
        version: '',
        platform: 'browser',
        cwd: () => '/',
        argv: [],
        nextTick: (fn) => setTimeout(fn, 0)
    }
}

// 创建应用实例
const app = createApp(App)
app.directive('permission', permission)

// 创建 Pinia 实例
const pinia = createPinia()

// 全局注册 Element Plus 图标
for (const [key, component] of Object.entries(allIcons)) {
    if (component) {
        app.component(key, component)
    }
}

// 使用插件
app.use(pinia)
app.use(ElementPlus)
app.use(router)

// 挂载应用
app.mount('#app')