<template>
  <div id="app">
    <!-- 如果 token 存在则显示内容，否则显示登录提示 -->
    <router-view v-if="hasToken" />
    <div v-else class="app-loading">
      <div class="loading-container">
        <div class="loading-logo">
          <el-icon :size="48" color="#1890ff"><DataAnalysis /></el-icon>
          <h1>HR Management System</h1>
        </div>
        <div class="loading-content">
          <el-skeleton :rows="3" animated />
          <p class="loading-text">Loading application...</p>
          <p class="loading-redirect">If not redirected automatically, <a href="/login" class="login-link">click here to login</a></p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { DataAnalysis } from '@element-plus/icons-vue'

const hasToken = computed(() => {
  // 检查是否有 token，或者当前是否是登录页
  const token = localStorage.getItem('hr_token')
  const isLoginPage = window.location.pathname.includes('/login')
  return token || isLoginPage
})
</script>

<style>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');

#app {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  height: 100vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
}

.app-loading {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  width: 100vw;
}

.loading-container {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  padding: 48px;
  text-align: center;
  backdrop-filter: blur(10px);
  max-width: 400px;
  width: 90%;
  transition: all 0.3s ease;
}

.loading-container:hover {
  box-shadow: 0 12px 48px rgba(0, 0, 0, 0.15);
  transform: translateY(-4px);
}

.loading-logo {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  margin-bottom: 32px;
}

.loading-logo h1 {
  margin: 0;
  color: #1a1a1a;
  font-size: 24px;
  font-weight: 700;
  letter-spacing: -0.5px;
}

.loading-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.loading-text {
  color: #666;
  font-size: 14px;
  font-weight: 500;
  margin: 16px 0;
}

.loading-redirect {
  color: #999;
  font-size: 12px;
  margin: 8px 0;
}

.login-link {
  color: #1890ff;
  text-decoration: none;
  font-weight: 600;
  transition: all 0.3s ease;
}

.login-link:hover {
  color: #40a9ff;
  text-decoration: underline;
}

/* 全局样式重置 */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  color: #333;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
}

/* 自定义滚动条 */
::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

::-webkit-scrollbar-track {
  background: rgba(0, 0, 0, 0.05);
  border-radius: 4px;
}

::-webkit-scrollbar-thumb {
  background: rgba(0, 0, 0, 0.2);
  border-radius: 4px;
  transition: background 0.3s ease;
}

::-webkit-scrollbar-thumb:hover {
  background: rgba(0, 0, 0, 0.3);
}
</style>