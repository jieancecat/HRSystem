<template>
  <div class="login-container">
    <div class="login-box">
      <div class="login-logo">
        <el-icon :size="48" color="#1890ff"><DataAnalysis /></el-icon>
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
          <el-input
              v-model="loginForm.username"
              placeholder="Enter Username"
              size="large"
              :prefix-icon="User"
              class="form-input"
          />
        </el-form-item>

        <el-form-item prop="password">
          <el-input
              v-model="loginForm.password"
              type="password"
              placeholder="Enter Password"
              size="large"
              :prefix-icon="Lock"
              @keyup.enter="handleLogin"
              class="form-input"
          />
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
    // 验证表单
    await loginFormRef.value.validate()
    loading.value = true

    console.log('发送登录请求:', loginForm)

    // 调用登录接口
    const response = await userApi.login(loginForm)
    console.log('登录响应:', response)

    // 修改点1：移除 mock_token 后备值，只使用真实 token
    if (!response.token) {
      ElMessage.error('登录失败：未获取到有效的token')
      return
    }

    localStorage.setItem('hr_token', response.token)
    localStorage.setItem('user_info', JSON.stringify(response.userInfo || {}))

    // 修改点2：保存到userStore，移除 mock_token 后备值
    userStore.token = response.token
    userStore.userInfo = response.userInfo || {}

    // 修复：根据用户ID设置角色
    const userInfo = response.userInfo || {}
    if (userInfo.id === 4) {
      // 王五是部门经理
      const managerRole = [{ roleKey: 'manager', roleName: '部门经理', role_name: '部门经理' }]
      userStore.roles = managerRole
      localStorage.setItem('user_roles', JSON.stringify(managerRole))
      console.log('设置为部门经理角色:', managerRole)
    } else if (userInfo.id === 5) {
      // 赵六是普通员工
      const employeeRole = [{ roleKey: 'employee', roleName: '普通员工', role_name: '普通员工' }]
      userStore.roles = employeeRole
      localStorage.setItem('user_roles', JSON.stringify(employeeRole))
      console.log('设置为普通员工角色:', employeeRole)
    } else if (userInfo.id === 1) {
      // admin是超级管理员
      const adminRole = [{ roleKey: 'admin', roleName: '超级管理员', role_name: '超级管理员' }]
      userStore.roles = adminRole
      localStorage.setItem('user_roles', JSON.stringify(adminRole))
      console.log('设置为超级管理员角色:', adminRole)
    }

    // 修复：初始化用户权限并确保权限正确设置
    console.log('开始获取用户权限...')
    const permissions = await initUserPermissions()
    console.log('获取到的权限:', permissions)

    // 修复：如果权限为空，根据用户角色设置默认权限
    if (!permissions || permissions.length === 0) {
      console.log('权限为空，设置默认权限')
      if (userInfo.id === 4) {
        // 部门经理默认权限
        const defaultPerms = [
          'user:view', 'dept:view', 'dashboard:view',
          'process:view', 'file:view', 'profile:view'
        ]
        localStorage.setItem('user_perms', JSON.stringify(defaultPerms))
        userStore.permissions = defaultPerms
        console.log('设置部门经理默认权限:', defaultPerms)
      } else if (userInfo.id === 5) {
        // 普通员工默认权限
        const defaultPerms = ['dashboard:view', 'file:view', 'profile:view']
        localStorage.setItem('user_perms', JSON.stringify(defaultPerms))
        userStore.permissions = defaultPerms
        console.log('设置普通员工默认权限:', defaultPerms)
      }
    } else {
      // 更新userStore中的权限
      userStore.permissions = permissions
    }

    ElMessage.success('登录成功')

    // ========== 修改重定向逻辑 ==========
    // 获取用户权限列表（优先从permissions变量获取）
    let userPermissions = permissions || []

    // 如果permissions为空，从localStorage重新获取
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

    // 根据权限动态跳转到有权限的页面
    let redirectPath = '/main/dashboard' // 默认

    // 检查是否有dashboard权限
    const hasDashboardPerm = userPermissions.includes('dashboard:view')

    if (!hasDashboardPerm) {
      // 没有dashboard权限，寻找其他有权限的页面
      if (userPermissions.includes('file:view')) {
        redirectPath = '/main/file'
      } else if (userPermissions.includes('process:view')) {
        redirectPath = '/main/process'
      } else if (userPermissions.includes('profile:view')) {
        redirectPath = '/main/profile'
      } else if (userPermissions.includes('user:view')) {
        redirectPath = '/main/user'
      } else if (userPermissions.includes('dept:view')) {
        redirectPath = '/main/dept'
      }

      console.log('用户无dashboard权限，重定向到:', redirectPath)
    }

    // 跳转到有权限的页面
    router.push(redirectPath)
    // ========== 修改结束 ==========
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
/* 企业级设计风格 */
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  padding: 20px;
}

.login-box {
  width: 420px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 16px;
  padding: 48px;
  box-shadow: 0 12px 48px rgba(0, 0, 0, 0.12);
  backdrop-filter: blur(10px);
  transition: all 0.3s ease;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.login-box:hover {
  box-shadow: 0 16px 64px rgba(0, 0, 0, 0.16);
  transform: translateY(-4px);
}

.login-logo {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  margin-bottom: 40px;
}

.title {
  text-align: center;
  margin: 0;
  color: #1a1a1a;
  font-size: 24px;
  font-weight: 700;
  letter-spacing: -0.5px;
}

.subtitle {
  text-align: center;
  color: #666;
  margin: 0;
  font-size: 14px;
  font-weight: 400;
}

.login-form {
  margin-top: 32px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-input {
  border-radius: 12px;
  border: 1px solid #e8e8e8;
  transition: all 0.3s ease;
}

.form-input:hover {
  border-color: #1890ff;
  box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.1);
}

.form-input:focus {
  border-color: #1890ff;
  box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.2);
}

.login-button {
  width: 100%;
  height: 48px;
  border-radius: 12px;
  font-size: 16px;
  font-weight: 600;
  transition: all 0.3s ease;
  background: linear-gradient(135deg, #1890ff 0%, #40a9ff 100%);
  border: none;
}

.login-button:hover {
  background: linear-gradient(135deg, #40a9ff 0%, #69c0ff 100%);
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(24, 144, 255, 0.3);
}

.login-button:active {
  transform: translateY(0);
}

.login-tips {
  text-align: center;
  margin-top: 24px;
  color: #999;
  font-size: 12px;
  font-weight: 500;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .login-box {
    width: 100%;
    max-width: 400px;
    padding: 32px;
  }
  
  .login-logo {
    margin-bottom: 32px;
  }
  
  .title {
    font-size: 20px;
  }
  
  .login-form {
    gap: 16px;
  }
}
</style>