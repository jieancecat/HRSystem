<template>
  <div class="login-container">
    <div class="login-bg-decoration">
      <div class="bg-circle bg-circle-1"></div>
      <div class="bg-circle bg-circle-2"></div>
      <div class="bg-circle bg-circle-3"></div>
    </div>

    <div class="login-box">
      <div class="login-logo">
        <div class="logo-icon">
          <el-icon :size="48" color="#fff"><DataAnalysis /></el-icon>
        </div>
        <h2 class="title">HR Management System</h2>
        <p class="subtitle">Enterprise Human Resource Platform</p>
      </div>

      <el-form
          ref="loginFormRef"
          :model="loginForm"
          :rules="loginRules"
          class="login-form"
      >
        <el-form-item prop="username">
          <div class="input-wrapper">
            <el-icon class="input-icon"><User /></el-icon>
            <el-input
                v-model="loginForm.username"
                placeholder="Enter Username"
                size="large"
                class="form-input"
            />
          </div>
        </el-form-item>

        <el-form-item prop="password">
          <div class="input-wrapper">
            <el-icon class="input-icon"><Lock /></el-icon>
            <el-input
                v-model="loginForm.password"
                type="password"
                placeholder="Enter Password"
                size="large"
                @keyup.enter="handleLogin"
                class="form-input"
            />
          </div>
        </el-form-item>

        <el-form-item class="remember-item">
          <el-checkbox v-model="rememberMe" class="remember-checkbox">Remember me</el-checkbox>
        </el-form-item>

        <el-form-item>
          <el-button
              type="primary"
              size="large"
              :loading="loading"
              @click="handleLogin"
              class="login-button"
          >
            Sign In
          </el-button>
        </el-form-item>

        <div class="login-tips">
          <span>Test Account: admin / 123456</span>
        </div>
      </el-form>

      <div class="login-footer">
        <span>© 2026 HR Management System. All rights reserved.</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User, Lock, DataAnalysis } from '@element-plus/icons-vue'
import request from '@/utils/request'
import { useUserStore } from '@/stores/userStore'
import { initUserPermissions } from '@/utils/permission'
import { userApi } from '@/api/user'

const router = useRouter()
const loginFormRef = ref()
const userStore = useUserStore()

const loginForm = reactive({
  username: '',
  password: ''
})

const rememberMe = ref(false)
const loading = ref(false)

const loginRules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}

const handleLogin = async () => {
  if (!loginForm.username || !loginForm.password) {
    ElMessage.error('请输入用户名和密码')
    return
  }

  try {
    await loginFormRef.value.validate()
    loading.value = true

    console.log('发送登录请求:', loginForm)

    const response = await userApi.login(loginForm)
    console.log('登录响应:', response)

    if (!response.token) {
      ElMessage.error('登录失败：未获取到有效的token')
      return
    }

    localStorage.setItem('hr_token', response.token)
    localStorage.setItem('user_info', JSON.stringify(response.userInfo || {}))

    userStore.token = response.token
    userStore.userInfo = response.userInfo || {}

    const userInfo = response.userInfo || {}
    let roles = response.roles || []
    
    if (roles.length === 0) {
      if (userInfo.id === 1) {
        roles = [{ roleKey: 'admin', roleName: '超级管理员', role_name: '超级管理员' }]
      } else if (userInfo.id === 2 || userInfo.id === 4 || userInfo.id === 7) {
        roles = [{ roleKey: 'manager', roleName: '部门经理', role_name: '部门经理' }]
      } else {
        roles = [{ roleKey: 'employee', roleName: '普通员工', role_name: '普通员工' }]
      }
    }
    
    userStore.roles = roles
    localStorage.setItem('user_roles', JSON.stringify(roles))
    console.log('设置用户角色:', roles)

    console.log('开始获取用户权限...')
    const permissions = await initUserPermissions()
    console.log('获取到的权限:', permissions)

    if (!permissions || permissions.length === 0) {
      console.log('权限为空，设置默认权限')
      if (userInfo.id === 1) {
        const defaultPerms = ['*']
        localStorage.setItem('user_perms', JSON.stringify(defaultPerms))
        userStore.permissions = defaultPerms
        console.log('设置超级管理员默认权限:', defaultPerms)
      } else if (userInfo.id === 2 || userInfo.id === 4 || userInfo.id === 7) {
        const defaultPerms = [
          'user:view', 'dept:view', 'dashboard:view',
          'process:view', 'file:view', 'profile:view',
          'notice:publish', 'attendance:view', 'salary:view',
          'leave:view', 'leave:apply', 'leave:approve', 'chat:view'
        ]
        localStorage.setItem('user_perms', JSON.stringify(defaultPerms))
        userStore.permissions = defaultPerms
        console.log('设置部门经理默认权限:', defaultPerms)
      } else {
        const defaultPerms = ['dashboard:view', 'file:view', 'profile:view', 'leave:view', 'leave:apply', 'attendance:view', 'salary:view', 'chat:view']
        localStorage.setItem('user_perms', JSON.stringify(defaultPerms))
        userStore.permissions = defaultPerms
        console.log('设置普通员工默认权限:', defaultPerms)
      }
    } else {
      userStore.permissions = permissions
    }

    ElMessage.success('登录成功')

    let userPermissions = permissions || []

    if (userPermissions.length === 0) {
      const permsStr = localStorage.getItem('user_perms')
      if (permsStr) {
        try {
          userPermissions = JSON.parse(permsStr)
        } catch (error) {
          console.error('解析权限失败:', error)
        }
      }
    }

    console.log('用于重定向的权限列表:', userPermissions)

    // 所有用户登录后都导航到首页
    const redirectPath = '/main/'
    console.log('登录成功，重定向到首页:', redirectPath)

    router.push(redirectPath)
  } catch (error) {
    console.error('登录失败:', error)
    console.error('错误详情:', error.message)
    ElMessage.error('登录失败：' + error.message)
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 50%, #db2777 100%);
  padding: 20px;
  position: relative;
  overflow: hidden;
}

.login-bg-decoration {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
}

.bg-circle {
  position: absolute;
  border-radius: 50%;
  backdrop-filter: blur(60px);
}

.bg-circle-1 {
  width: 600px;
  height: 600px;
  top: -150px;
  right: -150px;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.15) 0%, transparent 60%);
  animation: float 6s ease-in-out infinite;
}

.bg-circle-2 {
  width: 400px;
  height: 400px;
  bottom: -100px;
  left: -100px;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.12) 0%, transparent 60%);
  animation: float 8s ease-in-out infinite reverse;
}

.bg-circle-3 {
  width: 250px;
  height: 250px;
  top: 40%;
  left: 15%;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.08) 0%, transparent 60%);
  animation: float 5s ease-in-out infinite;
}

@keyframes float {
  0%, 100% {
    transform: translateY(0) scale(1);
  }
  50% {
    transform: translateY(-20px) scale(1.05);
  }
}

.login-box {
  width: 100%;
  max-width: 380px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 20px;
  padding: 28px 32px;
  box-shadow: 0 25px 50px rgba(0, 0, 0, 0.12), 0 0 0 1px rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(20px);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  border: 1px solid rgba(255, 255, 255, 0.6);
  position: relative;
  z-index: 10;
}



.login-box:hover {
  box-shadow: 0 28px 80px rgba(0, 0, 0, 0.2);
  transform: translateY(-4px);
}

.login-logo {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  margin-bottom: 22px;
}

.logo-icon {
  width: 52px;
  height: 52px;
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8px 24px rgba(99, 102, 241, 0.35);
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.login-box:hover .logo-icon {
  transform: scale(1.08);
}

.title {
  text-align: center;
  margin: 0;
  color: #1f2937;
  font-size: 22px;
  font-weight: 700;
  letter-spacing: -0.3px;
}

.subtitle {
  text-align: center;
  color: #6b7280;
  margin: 0;
  font-size: 13px;
  font-weight: 400;
}

.login-form {
  margin-top: 20px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.input-icon {
  position: absolute;
  left: 14px;
  color: #9ca3af;
  font-size: 16px;
  z-index: 1;
}

.form-input {
  width: 100%;
  height: 44px;
  border-radius: 12px;
  border: 1.5px solid #e5e7eb;
  padding-left: 44px;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  font-size: 15px;
  background: #fafafa;
}

.form-input:hover {
  border-color: #8b5cf6;
  box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.08);
}

.form-input:focus {
  border-color: #6366f1;
  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.15);
  outline: none;
  background: #ffffff;
}

.remember-item {
  padding: 0;
  margin-top: 4px;
}

.remember-checkbox {
  font-size: 12px;
  color: #606266;
}

.login-button {
  width: 100%;
  height: 46px;
  border-radius: 12px;
  font-size: 15px;
  font-weight: 600;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  border: none;
  box-shadow: 0 4px 16px rgba(99, 102, 241, 0.38);
}

.login-button:hover {
  background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(99, 102, 241, 0.45);
}

.login-button:active {
  transform: translateY(-1px);
}

.login-button:disabled {
  opacity: 0.7;
  cursor: not-allowed;
  transform: none;
}

.login-tips {
  text-align: center;
  margin-top: 14px;
  color: #8b949e;
  font-size: 12px;
  font-weight: 500;
  padding: 10px 14px;
  background: #f3f4f6;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
}

.login-footer {
  text-align: center;
  margin-top: 18px;
  padding-top: 16px;
  border-top: 1px solid #e5e7eb;
  color: #9ca3af;
  font-size: 11px;
}

@media (max-width: 768px) {
  .login-box {
    width: 100%;
    max-width: 340px;
    padding: 22px 24px;
    border-radius: 16px;
  }

  .login-logo {
    margin-bottom: 18px;
  }

  .title {
    font-size: 20px;
  }

  .login-form {
    gap: 14px;
  }

  .logo-icon {
    width: 48px;
    height: 48px;
  }

  .form-input {
    height: 42px;
  }

  .login-button {
    height: 44px;
  }
}
</style>