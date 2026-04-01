<template>
  <div class="layout-container">
    <!-- 侧边栏 -->
    <div class="sidebar">
      <div class="logo">
        <el-icon :size="24" color="#1890ff"><DataAnalysis /></el-icon>
        <h2>HR Management</h2>
      </div>
      <el-menu
          :default-active="activeMenu"
          router
          background-color="#ffffff"
          text-color="#666666"
          active-text-color="#1890ff"
          :unique-opened="true"
          class="sidebar-menu"
      >

        <!-- 使用计算属性 filteredMenus 动态生成菜单 -->
        <template v-for="menu in filteredMenus" :key="menu.index">
          <el-menu-item :index="menu.index" class="menu-item">
            <el-icon :size="18" class="menu-icon">
              <component :is="menu.icon" />
            </el-icon>
            <span class="menu-text">{{ menu.title }}</span>
          </el-menu-item>
        </template>

        <!-- 调试信息：显示用户角色和权限 -->
        <el-menu-item v-if="showDebugInfo" index="#" disabled class="debug-menu-item">
          <el-icon :size="16"><InfoFilled /></el-icon>
          <span style="font-size: 12px;">Role: {{ userRoleNames }}</span>
        </el-menu-item>

        <!-- 调试信息 -->
        <el-menu-item index="#" disabled v-if="showDebug" class="debug-menu-item">
          <el-icon :size="16"><InfoFilled /></el-icon>
          <span style="font-size: 12px; color: #999;">
            {{ currentUser.username }} (ID: {{ currentUser.id }})
          </span>
        </el-menu-item>

      </el-menu>
    </div>

    <!-- 主内容区 -->
    <div class="main-container">
      <!-- 顶部导航栏 -->
      <div class="navbar">
        <div class="left">
          <el-breadcrumb separator="/" class="breadcrumb">
            <el-breadcrumb-item class="breadcrumb-item">HR Management System</el-breadcrumb-item>
            <el-breadcrumb-item class="breadcrumb-item">{{ route.meta.title || 'Home' }}</el-breadcrumb-item>
          </el-breadcrumb>
        </div>
        <div class="right">
          <div class="navbar-actions">
            <el-button type="text" :icon="Bell" class="navbar-btn" />
            <el-button type="text" :icon="Setting" class="navbar-btn" />
            <!-- AI助手按钮 -->
            <el-button 
              type="primary" 
              plain 
              icon="el-icon-chat-dot-round" 
              @click="toggleAIAssistant"
              class="navbar-btn ai-assistant-btn"
            >
              AI助手
            </el-button>
            <el-dropdown @command="handleCommand" class="user-dropdown">
              <span class="user-info">
                <el-avatar :size="32" :src="userInfo.avatar || ''" class="user-avatar">
                  {{ userInfo.nickName?.charAt(0) || 'A' }}
                </el-avatar>
                <span class="user-name">{{ userInfo.nickName || 'Admin' }}</span>
                <el-icon :size="16"><ArrowDown /></el-icon>
              </span>
              <template #dropdown>
                <el-dropdown-menu class="dropdown-menu">
                  <el-dropdown-item command="profile" class="dropdown-item">
                    <el-icon :size="16"><User /></el-icon>
                    <span>Profile</span>
                  </el-dropdown-item>
                  <el-dropdown-item command="settings" class="dropdown-item">
                    <el-icon :size="16"><Setting /></el-icon>
                    <span>Settings</span>
                  </el-dropdown-item>
                  <el-dropdown-item command="logout" class="dropdown-item" divided>
                    <el-icon :size="16"><SwitchButton /></el-icon>
                    <span>Logout</span>
                  </el-dropdown-item>
                  <el-dropdown-item command="debug" class="dropdown-item" divided>
                    <el-icon :size="16"><InfoFilled /></el-icon>
                    <span>Debug Info</span>
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </div>
      </div>

      <!-- 页面内容 -->
      <div class="app-main">
        <router-view />
      </div>
    </div>
    
    <!-- AI助手弹窗 -->
    <el-dialog
      v-model="showAIAssistant"
      title=""
      width="350px"
      :close-on-click-modal="false"
      :show-close="false"
      custom-class="ai-assistant-dialog"
    >
      <AIAssistant 
        :visible="showAIAssistant"
        @close="showAIAssistant = false"
      />
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted ,watch} from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessageBox, ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/userStore'
import AIAssistant from '@/components/AIAssistant.vue'
import {
  Odometer,
  User,
  OfficeBuilding,
  Folder,
  Document,
  DataAnalysis,
  InfoFilled,
  ArrowDown,
  Menu as MenuIcon, // 菜单图标
  Key, ChatLineRound, // 钥匙图标
  Bell, // 通知图标
  Setting, // 设置图标
  SwitchButton // 切换图标
} from '@element-plus/icons-vue' // 导入调试图标

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const userInfo = ref({})
const showDebugInfo = ref(false) // 控制调试信息显示
const showDebug = ref(false)
const showAIAssistant = ref(false) // 控制AI助手弹窗显示

// 获取当前用户信息
const currentUser = computed(() => {
  return userStore.userInfo || {}
})

watch(() => route.path, (newPath) => {
  if (newPath === '/main') {
    // 获取用户信息
    const userInfoStr = localStorage.getItem('user_info')
    const permsStr = localStorage.getItem('user_perms')

    if (userInfoStr && permsStr) {
      try {
        const userInfo = JSON.parse(userInfoStr)
        const permissions = JSON.parse(permsStr)

        // 检查是否有dashboard权限
        const hasDashboardPerm = permissions.includes('dashboard:view')

        // 根据权限重定向
        if (hasDashboardPerm) {
          router.replace('/main/dashboard')
        } else {
          // 寻找第一个有权限的菜单
          const availableMenus = filteredMenus.value
          if (availableMenus.length > 0) {
            router.replace(availableMenus[0].index)
          } else {
            router.replace('/main/profile') // 默认重定向到个人中心
          }
        }
      } catch (error) {
        console.error('解析用户信息失败:', error)
        router.replace('/main/dashboard') // 发生错误时使用默认
      }
    }
  }
}, { immediate: true })

// 计算属性：根据权限过滤菜单
const filteredMenus = computed(() => {
  const allMenus = [
    {
      index: '/main/dashboard',
      icon: Odometer,
      title: '数据看板',
      requiredPermissions: ['dashboard:view'],
      hiddenForRoles: ['employee'] // 增加角色限制
    },
    {
      index: '/main/user',
      icon: User,
      title: '用户管理',
      requiredPermissions: ['user:view']
    },
    {
      index: '/main/dept',
      icon: OfficeBuilding,
      title: '部门管理',
      requiredPermissions: ['dept:view']
    },
    {
      index: '/main/file',
      icon: Folder,
      title: '文件共享',
      requiredPermissions: ['file:view']
    },
    {
      index: '/main/process',
      icon: Document,
      title: '流程审批',
      requiredPermissions: ['process:view']
    },
    {
      index: '/main/profile',
      icon: User,
      title: '个人中心',
      requiredPermissions: ['profile:view']
    },
    {
      index: '/main/dashboard-enhanced',
      icon: DataAnalysis,
      title: '数据看板(增强)',
      requiredPermissions: ['dashboard:view', 'dashboard:analysis']
    },
    // 新增菜单项（对应路由配置）
    {
      index: '/main/role',
      icon: 'User',
      title: '角色管理',
      requiredPermissions: ['role:view']
    },
    {
      index: '/main/user-role',
      icon: 'User',
      title: '用户角色分配',
      requiredPermissions: ['user:edit']
    },
    // 新增聊天菜单项
    {
      index: '/main/chat',
      icon: ChatLineRound, // 需要导入这个图标
      title: '内部沟通',
      requiredPermissions: ['chat:view']
    }
  ]

  // 过滤菜单：用户有所有需要的权限才显示
  return allMenus.filter(menu => {

    // 首先检查角色限制
    if (menu.hiddenForRoles && menu.hiddenForRoles.length > 0) {
      const userStore = useUserStore()
      // 如果用户有被限制的角色，则不显示
      const hasHiddenRole = menu.hiddenForRoles.some(role => {
        if (role === 'employee' && userStore.isEmployee) return true
        if (role === 'manager' && userStore.isManager) return true
        if (role === 'admin' && userStore.isAdmin) return true
        return false
      })

      if (hasHiddenRole) {
        console.log(`菜单 ${menu.title} 对用户角色隐藏`)
        return false
      }
    }

    if (!menu.requiredPermissions || menu.requiredPermissions.length === 0) {
      return true
    }

    // 检查是否拥有所有需要的权限
    return menu.requiredPermissions.every(perm => userStore.hasPermission(perm))
  })
})

const activeMenu = computed(() => route.path)

// 计算用户角色名称
const userRoleNames = computed(() => {
  if (!userStore.roles || userStore.roles.length === 0) {
    return '无角色'
  }
  return userStore.roles.map(role => role.roleName || role.role_name || role.roleKey).join(', ')
})

// 检查权限的辅助方法
const hasPermission = (permissions) => {
  return userStore.hasPermission(permissions)
}

const handleCommand = (command) => {
  if (command === 'logout') {
    ElMessageBox.confirm('确定要退出登录吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }).then(() => {
      userStore.logout()
      router.push('/login')
    })
  } else if (command === 'debug') {
    showDebugInfo.value = !showDebugInfo.value
    showDebugInfoDetails()
  }
}

// 切换AI助手弹窗显示
const toggleAIAssistant = () => {
  showAIAssistant.value = !showAIAssistant.value
}

// 显示调试信息
const showDebugInfoDetails = () => {
  console.log('=== 用户调试信息 ===')
  console.log('用户信息:', userStore.userInfo)
  console.log('用户ID:', userStore.userInfo?.id)
  console.log('用户角色:', userStore.roles)
  console.log('用户权限:', userStore.permissions)

  // 检查关键权限
  const keyPerms = ['user:view', 'dept:view', 'dashboard:view', 'process:view', 'file:view', 'profile:view']
  console.log('关键权限检查:')
  keyPerms.forEach(perm => {
    console.log(`${perm}: ${userStore.hasPermission(perm) ? '✓' : '✗'}`)
  })

  ElMessage.info('调试信息已输出到控制台')
}

onMounted(() => {
  // 从本地存储加载用户信息
  const userStr = localStorage.getItem('user_info')
  if (userStr) {
    try {
      userInfo.value = JSON.parse(userStr)
    } catch (e) {
      console.error('解析用户信息失败:', e)
    }
  }

  // 调试：自动显示用户权限信息
  setTimeout(() => {
    console.log('当前用户权限检查:')
    console.log('用户ID:', userInfo.value.id)
    console.log('用户名:', userInfo.value.username)

    const permsStr = localStorage.getItem('user_perms')
    if (permsStr) {
      try {
        const perms = JSON.parse(permsStr)
        console.log('权限列表:', perms)
      } catch (e) {
        console.error('解析权限失败:', e)
      }
    }

    const rolesStr = localStorage.getItem('user_roles')
    if (rolesStr) {
      try {
        const roles = JSON.parse(rolesStr)
        console.log('角色列表:', roles)
      } catch (e) {
        console.error('解析角色失败:', e)
      }
    }
  }, 1000)
})
</script>

<style scoped>
/* 企业级设计风格 */
.layout-container {
  display: flex;
  height: 100vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
}

.sidebar {
  width: 240px;
  background-color: #ffffff;
  flex-shrink: 0;
  box-shadow: 0 0 20px rgba(0, 0, 0, 0.08);
  border-right: 1px solid #e8e8e8;
  transition: all 0.3s ease;
}

.sidebar:hover {
  box-shadow: 0 0 30px rgba(0, 0, 0, 0.12);
}

.logo {
  height: 70px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  color: #1a1a1a;
  border-bottom: 1px solid #f0f0f0;
  padding: 0 24px;
}

.logo h2 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  letter-spacing: -0.5px;
}

.sidebar-menu {
  border-right: none;
  padding: 16px 0;
}

.menu-item {
  margin: 8px 16px;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.menu-item:hover {
  background-color: rgba(24, 144, 255, 0.05) !important;
}

.menu-item.is-active {
  background-color: rgba(24, 144, 255, 0.1) !important;
}

.menu-icon {
  color: #999;
  transition: color 0.3s ease;
}

.menu-item.is-active .menu-icon {
  color: #1890ff;
}

.menu-text {
  font-size: 14px;
  font-weight: 500;
  transition: color 0.3s ease;
}

.debug-menu-item {
  margin-top: 24px;
  padding: 0 16px;
}

.main-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.navbar {
  height: 70px;
  background: rgba(255, 255, 255, 0.95);
  border-bottom: 1px solid #e8e8e8;
  padding: 0 32px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  backdrop-filter: blur(10px);
}

.breadcrumb {
  font-size: 14px;
}

.breadcrumb-item {
  font-weight: 500;
  color: #666;
}

.breadcrumb-item:last-child {
  color: #1890ff;
  font-weight: 600;
}

.navbar-actions {
  display: flex;
  align-items: center;
  gap: 16px;
}

.navbar-btn {
  font-size: 18px;
  color: #666;
  transition: all 0.3s ease;
}

.navbar-btn:hover {
  color: #1890ff;
  transform: translateY(-2px);
}

.ai-assistant-btn {
  font-size: 14px;
  transition: all 0.3s ease;
}

.ai-assistant-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(24, 144, 255, 0.2);
}

.ai-assistant-dialog {
  border-radius: 8px;
  overflow: hidden;
}

.ai-assistant-dialog .el-dialog__header {
  display: none;
}

.ai-assistant-dialog .el-dialog__body {
  padding: 0;
  margin: 0;
}

.user-dropdown {
  cursor: pointer;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 16px;
  border-radius: 20px;
  transition: all 0.3s ease;
}

.user-info:hover {
  background-color: rgba(24, 144, 255, 0.05);
}

.user-avatar {
  border: 2px solid #f0f0f0;
  transition: all 0.3s ease;
}

.user-info:hover .user-avatar {
  border-color: #1890ff;
  transform: scale(1.05);
}

.user-name {
  font-size: 14px;
  font-weight: 500;
  color: #333;
}

.dropdown-menu {
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.12);
  border: none;
  overflow: hidden;
}

.dropdown-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  transition: all 0.3s ease;
}

.dropdown-item:hover {
  background-color: rgba(24, 144, 255, 0.05);
}

.app-main {
  flex: 1;
  padding: 24px;
  background-color: transparent;
  overflow: auto;
}

/* 自定义滚动条 */
.app-main::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

.app-main::-webkit-scrollbar-track {
  background: rgba(0, 0, 0, 0.05);
  border-radius: 4px;
}

.app-main::-webkit-scrollbar-thumb {
  background: rgba(0, 0, 0, 0.2);
  border-radius: 4px;
  transition: background 0.3s ease;
}

.app-main::-webkit-scrollbar-thumb:hover {
  background: rgba(0, 0, 0, 0.3);
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .sidebar {
    width: 200px;
  }
  
  .logo h2 {
    font-size: 16px;
  }
  
  .navbar {
    padding: 0 24px;
  }
  
  .app-main {
    padding: 20px;
  }
}

@media (max-width: 768px) {
  .sidebar {
    width: 180px;
  }
  
  .logo {
    padding: 0 16px;
  }
  
  .logo h2 {
    font-size: 14px;
  }
  
  .navbar {
    padding: 0 16px;
  }
  
  .breadcrumb {
    display: none;
  }
  
  .user-name {
    display: none;
  }
  
  .app-main {
    padding: 16px;
  }
}
</style>