<template>
  <div class="layout-container">
    <!-- 侧边栏 -->
    <div class="sidebar">
      <div class="logo">
        <div class="logo-icon">
          <el-icon :size="24" color="#fff"><DataAnalysis /></el-icon>
        </div>
        <h2>HR Management</h2>
      </div>
      <el-menu
          :default-active="activeMenu"
          router
          background-color="#1a1a2e"
          text-color="#a0aec0"
          active-text-color="#fff"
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
            <el-button 
              type="text" 
              :icon="Bell" 
              class="navbar-btn notification-btn" 
              @click="handleOpenNotifications"
            >
              <span v-if="unreadCount > 0" class="notification-badge">{{ unreadCount }}</span>
            </el-button>
            <el-button 
              type="text" 
              :icon="Setting" 
              class="navbar-btn" 
              @click="handleOpenSettings"
            />
            <!-- AI助手按钮 -->
            <el-button 
              type="primary" 
              plain 
              @click="toggleAIAssistant"
              class="navbar-btn ai-assistant-btn"
            >
              <el-icon><ChatDotRound /></el-icon>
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
                    <span>个人中心</span>
                  </el-dropdown-item>
                  <el-dropdown-item command="settings" class="dropdown-item">
                    <el-icon :size="16"><Setting /></el-icon>
                    <span>系统设置</span>
                  </el-dropdown-item>
                  <el-dropdown-item command="changepwd" class="dropdown-item">
                    <el-icon :size="16"><Key /></el-icon>
                    <span>修改密码</span>
                  </el-dropdown-item>
                  <el-dropdown-item command="logout" class="dropdown-item" divided>
                    <el-icon :size="16"><SwitchButton /></el-icon>
                    <span>退出登录</span>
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

    <!-- 通知中心弹窗 -->
    <el-dialog
      v-model="showNotifications"
      title="通知中心"
      width="400px"
      custom-class="notification-dialog"
    >
      <div class="notification-content">
        <div v-if="notifications.length === 0" class="empty-notification">
          <el-icon :size="48" color="#ccc"><Bell /></el-icon>
          <p>暂无通知</p>
        </div>
        <div v-else class="notification-list">
          <div 
            v-for="(notification, index) in notifications" 
            :key="index" 
            class="notification-item"
            :class="{ 'unread': !notification.read }"
            @click="markAsRead(index)"
          >
            <div class="notification-icon">
              <el-icon :size="20" :color="notification.type === 'success' ? '#10b981' : notification.type === 'warning' ? '#f59e0b' : '#6b7280'">
                <component :is="notification.icon" />
              </el-icon>
            </div>
            <div class="notification-info">
              <p class="notification-title">{{ notification.title }}</p>
              <p class="notification-time">{{ notification.time }}</p>
            </div>
          </div>
        </div>
      </div>
      <template #footer>
        <el-button @click="markAllAsRead" v-if="unreadCount > 0">全部已读</el-button>
        <el-button @click="showNotifications = false">关闭</el-button>
      </template>
    </el-dialog>

    <!-- 设置弹窗 -->
    <el-dialog
      v-model="showSettings"
      title="系统设置"
      width="500px"
      custom-class="settings-dialog"
    >
      <div class="settings-content">
        <el-form :model="settingsForm" label-width="120px">
          <el-form-item label="语言">
            <el-select v-model="settingsForm.language" placeholder="请选择语言">
              <el-option label="中文" value="zh-CN" />
              <el-option label="English" value="en-US" />
            </el-select>
          </el-form-item>
          <el-form-item label="主题">
            <el-select v-model="settingsForm.theme" placeholder="请选择主题">
              <el-option label="亮色模式" value="light" />
              <el-option label="暗色模式" value="dark" />
            </el-select>
          </el-form-item>
          <el-form-item label="字体大小">
            <el-select v-model="settingsForm.fontSize" placeholder="请选择字体大小">
              <el-option label="小号" value="small" />
              <el-option label="默认" value="medium" />
              <el-option label="大号" value="large" />
            </el-select>
          </el-form-item>
          <el-form-item label="自动刷新">
            <el-switch v-model="settingsForm.autoRefresh" />
          </el-form-item>
          <el-form-item label="声音提醒">
            <el-switch v-model="settingsForm.soundEnabled" />
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <el-button @click="resetSettings">重置</el-button>
        <el-button type="primary" @click="saveSettings">保存设置</el-button>
      </template>
    </el-dialog>

    <!-- 修改密码弹窗 -->
    <el-dialog
      v-model="showChangePassword"
      title="修改密码"
      width="450px"
      custom-class="changepwd-dialog"
      @close="resetPasswordForm"
    >
      <div class="changepwd-content">
        <el-form :model="passwordForm" label-width="100px">
          <el-form-item label="原密码">
            <el-input v-model="passwordForm.oldPassword" type="password" placeholder="请输入原密码" />
          </el-form-item>
          <el-form-item label="新密码">
            <el-input v-model="passwordForm.newPassword" type="password" placeholder="请输入新密码（至少6位）" />
          </el-form-item>
          <el-form-item label="确认密码">
            <el-input v-model="passwordForm.confirmPassword" type="password" placeholder="请再次输入新密码" />
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <el-button @click="showChangePassword = false">取消</el-button>
        <el-button type="primary" @click="changePassword">确认修改</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch, reactive } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessageBox, ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/userStore'
import AIAssistant from '@/components/AIAssistant.vue'
import request from '@/utils/request'
import {
  Odometer,
  User,
  OfficeBuilding,
  Folder,
  Document,
  DataAnalysis,
  InfoFilled,
  ArrowDown,
  Menu as MenuIcon,
  Key, 
  ChatLineRound,
  ChatDotRound,
  Bell,
  Setting,
  SwitchButton,
  HomeFilled,
  Check,
  Refresh,
  FolderOpened,
  Wallet,
  Clock,
  Calendar
} from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const userInfo = ref({})
const showDebugInfo = ref(false)
const showDebug = ref(false)
const showAIAssistant = ref(false)
const showNotifications = ref(false)
const showSettings = ref(false)
const showChangePassword = ref(false)

const notifications = ref([])
const unreadCount = ref(0)

const settingsForm = reactive({
  language: 'zh-CN',
  theme: 'light',
  fontSize: 'medium',
  autoRefresh: true,
  soundEnabled: false
})

const passwordForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const formatTime = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)
  
  if (minutes < 1) return '刚刚'
  if (minutes < 60) return `${minutes}分钟前`
  if (hours < 24) return `${hours}小时前`
  if (days < 7) return `${days}天前`
  
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

const getNotificationIcon = (type) => {
  switch (type) {
    case 'success': return Check
    case 'warning': return Refresh
    default: return FolderOpened
  }
}

const loadNotifications = async () => {
  try {
    const response = await request.get('/notification/list')
    if (response && response.list) {
      notifications.value = response.list.map(item => ({
        id: item.id,
        title: item.title,
        content: item.content,
        type: item.type || 'info',
        icon: getNotificationIcon(item.type),
        time: formatTime(item.createTime),
        read: item.readStatus === 1
      }))
      unreadCount.value = response.unreadCount || 0
    }
  } catch (error) {
    console.error('获取通知列表失败:', error)
    notifications.value = [
      { id: 1, title: '系统欢迎', type: 'info', icon: FolderOpened, time: '刚刚', read: false },
      { id: 2, title: '新功能发布', type: 'success', icon: Check, time: '5分钟前', read: true },
    ]
    unreadCount.value = 1
  }
}

const markAsRead = async (index) => {
  const notification = notifications.value[index]
  if (!notification.read) {
    try {
      await request.put(`/notification/${notification.id}/read`)
      notification.read = true
      if (unreadCount.value > 0) {
        unreadCount.value--
      }
    } catch (error) {
      console.error('标记已读失败:', error)
    }
  }
}

const markAllAsRead = async () => {
  try {
    await request.put('/notification/all/read')
    notifications.value.forEach(n => n.read = true)
    unreadCount.value = 0
    ElMessage.success('已全部标记为已读')
  } catch (error) {
    console.error('全部标记已读失败:', error)
    ElMessage.error('操作失败')
  }
}

const loadSettings = async () => {
  try {
    const response = await request.get('/user/setting/get')
    if (response) {
      settingsForm.language = response.language || 'zh-CN'
      settingsForm.theme = response.theme || 'light'
      settingsForm.fontSize = response.fontSize || 'medium'
      settingsForm.autoRefresh = response.autoRefresh !== undefined ? response.autoRefresh : true
      settingsForm.soundEnabled = response.soundEnabled !== undefined ? response.soundEnabled : false
    }
  } catch (error) {
    console.error('获取用户设置失败:', error)
  }
}

const saveSettings = async () => {
  try {
    await request.put('/user/setting/save', { ...settingsForm })
    ElMessage.success('设置已保存')
    showSettings.value = false
  } catch (error) {
    console.error('保存设置失败:', error)
    ElMessage.error('保存失败')
  }
}

const resetSettings = async () => {
  try {
    await request.put('/user/setting/reset')
    settingsForm.language = 'zh-CN'
    settingsForm.theme = 'light'
    settingsForm.fontSize = 'medium'
    settingsForm.autoRefresh = true
    settingsForm.soundEnabled = false
    ElMessage.success('已重置为默认设置')
  } catch (error) {
    console.error('重置设置失败:', error)
    ElMessage.error('重置失败')
  }
}

const handleOpenNotifications = async () => {
  await loadNotifications()
  showNotifications.value = true
}

const handleOpenSettings = async () => {
  await loadSettings()
  showSettings.value = true
}

const currentUser = computed(() => {
  return userStore.userInfo || {}
})

watch(() => route.path, (newPath) => {
  if (newPath === '/main') {
    router.replace('/main/')
  }
}, { immediate: true })

const filteredMenus = computed(() => {
  const allMenus = [
    {
      index: '/main/',
      icon: HomeFilled,
      title: '首页',
      requiredPermissions: []
    },
    {
      index: '/main/dashboard',
      icon: Odometer,
      title: '数据看板',
      requiredPermissions: ['dashboard:view'],
      hiddenForRoles: ['employee', 'manager']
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
      index: '/main/announcement',
      icon: Document,
      title: '公告通知',
      requiredPermissions: []
    },
    {
      index: '/main/salary',
      icon: Wallet,
      title: '薪资查询',
      requiredPermissions: ['salary:view']
    },
    {
      index: '/main/attendance',
      icon: Clock,
      title: '考勤管理',
      requiredPermissions: ['attendance:view']
    },
    {
      index: '/main/leave',
      icon: Calendar,
      title: '假期管理',
      requiredPermissions: ['leave:view']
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
    {
      index: '/main/role',
      icon: User,
      title: '角色管理',
      requiredPermissions: ['role:view']
    },
    {
      index: '/main/user-role',
      icon: User,
      title: '用户角色分配',
      requiredPermissions: ['user:edit']
    },
    {
      index: '/main/chat',
      icon: ChatLineRound,
      title: '内部沟通',
      requiredPermissions: ['chat:view']
    }
  ]

  return allMenus.filter(menu => {
    if (menu.hiddenForRoles && menu.hiddenForRoles.length > 0) {
      const userStore = useUserStore()
      const hasHiddenRole = menu.hiddenForRoles.some(role => {
        if (role === 'employee' && userStore.isEmployee) return true
        if (role === 'manager' && userStore.isManager) return true
        if (role === 'admin' && userStore.isAdmin) return true
        return false
      })

      if (hasHiddenRole) {
        return false
      }
    }

    if (!menu.requiredPermissions || menu.requiredPermissions.length === 0) {
      return true
    }

    return menu.requiredPermissions.every(perm => userStore.hasPermission(perm))
  })
})

const activeMenu = computed(() => route.path)

const userRoleNames = computed(() => {
  if (!userStore.roles || userStore.roles.length === 0) {
    return '无角色'
  }
  return userStore.roles.map(role => role.roleName || role.role_name || role.roleKey).join(', ')
})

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
  } else if (command === 'profile') {
    router.push('/main/profile')
  } else if (command === 'settings') {
    handleOpenSettings()
  } else if (command === 'changepwd') {
    showChangePassword.value = true
  }
}

const resetPasswordForm = () => {
  passwordForm.oldPassword = ''
  passwordForm.newPassword = ''
  passwordForm.confirmPassword = ''
}

const changePassword = async () => {
  if (!passwordForm.oldPassword) {
    ElMessage.warning('请输入原密码')
    return
  }
  if (!passwordForm.newPassword) {
    ElMessage.warning('请输入新密码')
    return
  }
  if (passwordForm.newPassword !== passwordForm.confirmPassword) {
    ElMessage.warning('两次输入的密码不一致')
    return
  }
  if (passwordForm.newPassword.length < 6) {
    ElMessage.warning('新密码长度不能少于6位')
    return
  }

  try {
    await request.put('/user/password', {
      oldPassword: passwordForm.oldPassword,
      newPassword: passwordForm.newPassword
    })
    ElMessage.success('密码修改成功，请重新登录')
    showChangePassword.value = false
    resetPasswordForm()
    userStore.logout()
    router.push('/login')
  } catch (error) {
    console.error('修改密码失败:', error)
    ElMessage.error('修改密码失败：' + (error.message || '原密码不正确'))
  }
}

const toggleAIAssistant = () => {
  showAIAssistant.value = !showAIAssistant.value
}

const showDebugInfoDetails = () => {
  console.log('=== 用户调试信息 ===')
  console.log('用户信息:', userStore.userInfo)
  console.log('用户ID:', userStore.userInfo?.id)
  console.log('用户角色:', userStore.roles)
  console.log('用户权限:', userStore.permissions)

  const keyPerms = ['user:view', 'dept:view', 'dashboard:view', 'process:view', 'file:view', 'profile:view']
  console.log('关键权限检查:')
  keyPerms.forEach(perm => {
    console.log(`${perm}: ${userStore.hasPermission(perm) ? '✓' : '✗'}`)
  })

  ElMessage.info('调试信息已输出到控制台')
}

onMounted(() => {
  const userStr = localStorage.getItem('user_info')
  if (userStr) {
    try {
      userInfo.value = JSON.parse(userStr)
    } catch (e) {
      console.error('解析用户信息失败:', e)
    }
  }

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
.layout-container {
  display: flex;
  height: 100vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #e4e8ec 100%);
}

.sidebar {
  width: 240px;
  background: linear-gradient(180deg, #1a1a2e 0%, #16213e 100%);
  flex-shrink: 0;
  box-shadow: 4px 0 20px rgba(0, 0, 0, 0.15);
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.sidebar::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%);
  pointer-events: none;
}

.sidebar:hover {
  box-shadow: 6px 0 30px rgba(0, 0, 0, 0.2);
}

.logo {
  height: 70px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  color: #fff;
  padding: 0 24px;
  position: relative;
  z-index: 1;
}

.logo-icon {
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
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
  position: relative;
  z-index: 1;
  flex: 1;
  overflow-y: auto;
}

.sidebar-menu::-webkit-scrollbar {
  width: 4px;
}

.sidebar-menu::-webkit-scrollbar-track {
  background: transparent;
}

.sidebar-menu::-webkit-scrollbar-thumb {
  background: rgba(102, 126, 234, 0.3);
  border-radius: 2px;
}

.sidebar-menu::-webkit-scrollbar-thumb:hover {
  background: rgba(102, 126, 234, 0.5);
}

.menu-item {
  margin: 8px 16px;
  border-radius: 10px;
  transition: all 0.3s ease;
}

.menu-item:hover {
  background: rgba(102, 126, 234, 0.15) !important;
  transform: translateX(4px);
}

.menu-item.is-active {
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.3) 0%, rgba(118, 75, 162, 0.3) 100%) !important;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.2);
}

.menu-icon {
  color: #718096;
  transition: all 0.3s ease;
}

.menu-item.is-active .menu-icon {
  color: #fff;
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
  background: rgba(255, 255, 255, 0.98);
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
  padding: 0 32px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  backdrop-filter: blur(20px);
}

.breadcrumb {
  font-size: 14px;
}

.breadcrumb-item {
  font-weight: 500;
  color: #666;
}

.breadcrumb-item:last-child {
  color: #667eea;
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
  position: relative;
}

.navbar-btn:hover {
  color: #667eea;
  transform: translateY(-2px);
}

.notification-btn {
  position: relative;
}

.notification-badge {
  position: absolute;
  top: -4px;
  right: -8px;
  min-width: 18px;
  height: 18px;
  background: #ef4444;
  color: #fff;
  font-size: 11px;
  font-weight: 600;
  border-radius: 9px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 5px;
}

.ai-assistant-btn {
  font-size: 14px;
  transition: all 0.3s ease;
  border-color: #667eea;
  color: #667eea;
}

.ai-assistant-btn:hover {
  background: #667eea;
  color: #fff;
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(102, 126, 234, 0.3);
}

.ai-assistant-dialog {
  border-radius: 12px;
  overflow: hidden;
}

.ai-assistant-dialog .el-dialog__header {
  display: none;
}

.ai-assistant-dialog .el-dialog__body {
  padding: 0;
  margin: 0;
}

.notification-dialog .el-dialog__body {
  padding: 16px 24px;
}

.notification-content {
  max-height: 300px;
  overflow-y: auto;
}

.empty-notification {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 0;
  color: #9ca3af;
}

.empty-notification p {
  margin-top: 12px;
  font-size: 14px;
}

.notification-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.notification-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  background: #f9fafb;
}

.notification-item:hover {
  background: #f3f4f6;
}

.notification-item.unread {
  background: #eff6ff;
  border-left: 3px solid #667eea;
}

.notification-icon {
  flex-shrink: 0;
}

.notification-info {
  flex: 1;
  min-width: 0;
}

.notification-title {
  margin: 0;
  font-size: 14px;
  font-weight: 500;
  color: #1f2937;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.notification-time {
  margin: 4px 0 0;
  font-size: 12px;
  color: #9ca3af;
}

.settings-dialog .el-dialog__body {
  padding: 16px 24px;
}

.settings-content {
  padding: 16px 0;
}

.settings-content .el-form-item {
  margin-bottom: 16px;
}

.user-dropdown {
  cursor: pointer;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 16px;
  border-radius: 24px;
  transition: all 0.3s ease;
}

.user-info:hover {
  background: rgba(102, 126, 234, 0.1);
}

.user-avatar {
  border: 2px solid #e8e8e8;
  transition: all 0.3s ease;
}

.user-info:hover .user-avatar {
  border-color: #667eea;
  transform: scale(1.05);
}

.user-name {
  font-size: 14px;
  font-weight: 500;
  color: #333;
}

.dropdown-menu {
  border-radius: 12px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  border: none;
  overflow: hidden;
  background: #fff;
}

.dropdown-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  transition: all 0.3s ease;
}

.dropdown-item:hover {
  background: rgba(102, 126, 234, 0.08);
}

.app-main {
  flex: 1;
  padding: 24px;
  background-color: transparent;
  overflow: auto;
}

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