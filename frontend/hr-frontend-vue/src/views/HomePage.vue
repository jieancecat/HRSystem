<template>
  <div class="homepage-container">
    <div class="welcome-section">
      <div class="welcome-content">
        <div class="greeting">
          <h1>欢迎回来，{{ userName }}</h1>
          <p class="greeting-subtitle">{{ currentTime }}</p>
        </div>
        <div class="quick-stats">
          <div class="stat-item">
            <span class="stat-value">{{ pendingTasks }}</span>
            <span class="stat-label">待办事项</span>
          </div>
          <div class="stat-divider"></div>
          <div class="stat-item">
            <span class="stat-value">{{ newNotifications }}</span>
            <span class="stat-label">新通知</span>
          </div>
          <div class="stat-divider"></div>
          <div class="stat-item">
            <span class="stat-value">{{ userRole === 'admin' ? pendingApprovals : overviewData.messages }}</span>
            <span class="stat-label">{{ userRole === 'admin' ? '待审批' : '未读消息' }}</span>
          </div>
        </div>
      </div>
    </div>

    <div class="main-content">
      <div class="left-panel">
        <div class="section-card quick-actions">
          <div class="section-header">
            <h3>快捷入口</h3>
          </div>
          <div class="action-grid">
            <div 
              v-for="action in quickActions" 
              :key="action.id" 
              class="action-card"
              @click="handleQuickAction(action)"
            >
              <div class="action-icon" :style="{ backgroundColor: action.bgColor }">
                <el-icon :size="24" :color="action.iconColor"><component :is="action.icon" /></el-icon>
              </div>
              <span class="action-name">{{ action.name }}</span>
            </div>
          </div>
        </div>

        <div class="section-card pending-tasks">
          <div class="section-header">
            <h3>待办事项</h3>
            <el-button type="text" size="small" class="view-all-btn" @click="goToAllTasks">查看全部</el-button>
          </div>
          <div class="task-list">
            <div 
              v-for="task in pendingTaskList" 
              :key="task.id" 
              class="task-item"
            >
              <div class="task-checkbox">
                <el-checkbox :checked="task.completed" />
              </div>
              <div class="task-content">
                <p class="task-title">{{ task.title }}</p>
                <p class="task-meta">{{ task.meta }}</p>
              </div>
              <div class="task-priority" :class="task.priority">
                {{ task.priority === 'high' ? '紧急' : task.priority === 'medium' ? '中等' : '普通' }}
              </div>
            </div>
          </div>
        </div>

        <div class="section-card announcements">
          <div class="section-header">
            <h3>公司公告</h3>
            <el-button type="text" size="small" class="view-all-btn" @click="goToAllAnnouncements">查看全部</el-button>
          </div>
          <div class="announcement-list">
            <div 
              v-for="announcement in announcements" 
              :key="announcement.id" 
              class="announcement-item"
            >
              <div class="announcement-badge" :class="announcement.type"></div>
              <div class="announcement-content">
                <p class="announcement-title">{{ announcement.title }}</p>
                <p class="announcement-time">{{ announcement.time }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="right-panel">
        <template v-if="userRole === 'admin'">
          <div class="section-card data-overview">
            <div class="section-header">
              <h3>数据概览</h3>
              <el-select v-model="timeRange" size="small" class="time-select">
                <el-option label="本周" value="week" />
                <el-option label="本月" value="month" />
                <el-option label="本季度" value="quarter" />
              </el-select>
            </div>
            <div class="overview-grid">
              <div class="overview-card">
                <div class="overview-icon bg-blue">
                  <el-icon :size="20" color="#fff"><Odometer /></el-icon>
                </div>
                <div class="overview-info">
                  <p class="overview-value">{{ overviewData.totalEmployees }}</p>
                  <p class="overview-label">员工总数</p>
                </div>
              </div>
              <div class="overview-card">
                <div class="overview-icon bg-green">
                  <el-icon :size="20" color="#fff"><User /></el-icon>
                </div>
                <div class="overview-info">
                  <p class="overview-value">{{ overviewData.newHires }}</p>
                  <p class="overview-label">本月入职</p>
                </div>
              </div>
              <div class="overview-card">
                <div class="overview-icon bg-orange">
                  <el-icon :size="20" color="#fff"><Document /></el-icon>
                </div>
                <div class="overview-info">
                  <p class="overview-value">{{ overviewData.approvals }}</p>
                  <p class="overview-label">审批完成</p>
                </div>
              </div>
              <div class="overview-card">
                <div class="overview-icon bg-purple">
                  <el-icon :size="20" color="#fff"><ChatLineRound /></el-icon>
                </div>
                <div class="overview-info">
                  <p class="overview-value">{{ overviewData.messages }}</p>
                  <p class="overview-label">未读消息</p>
                </div>
              </div>
            </div>
          </div>

          <div class="section-card recent-activities">
            <div class="section-header">
              <h3>最近动态</h3>
            </div>
            <div class="activity-list">
              <div 
                v-for="activity in recentActivities" 
                :key="activity.id" 
                class="activity-item"
              >
                <div class="activity-avatar">
                  <el-avatar :size="36">
                    {{ activity.avatar }}
                  </el-avatar>
                </div>
                <div class="activity-content">
                  <p class="activity-text">
                    <span class="activity-user">{{ activity.user }}</span>
                    {{ activity.action }}
                    <span class="activity-target">{{ activity.target }}</span>
                  </p>
                  <p class="activity-time">{{ activity.time }}</p>
                </div>
              </div>
            </div>
          </div>
        </template>

        <template v-else>
          <div class="section-card personal-overview">
            <div class="section-header">
              <h3>我的信息</h3>
            </div>
            <div class="personal-info">
              <div class="personal-avatar">
                <el-avatar :size="64">{{ userName.charAt(0) }}</el-avatar>
              </div>
              <div class="personal-details">
                <p class="personal-name">{{ userName }}</p>
                <p class="personal-role">{{ userRole === 'manager' ? '部门管理员' : '普通员工' }}</p>
              </div>
            </div>
            <div class="personal-stats">
              <div class="personal-stat-item">
                <span class="stat-num">{{ pendingTasks }}</span>
                <span class="stat-text">待办</span>
              </div>
              <div class="personal-stat-item">
                <span class="stat-num">{{ newNotifications }}</span>
                <span class="stat-text">新通知</span>
              </div>
              <div class="personal-stat-item">
                <span class="stat-num">{{ overviewData.messages }}</span>
                <span class="stat-text">未读消息</span>
              </div>
            </div>
          </div>

          <div class="section-card quick-links">
            <div class="section-header">
              <h3>常用服务</h3>
            </div>
            <div class="links-list">
              <div 
                v-for="link in quickLinks" 
                :key="link.name" 
                class="link-item"
                @click="handleQuickLink(link)"
              >
                <el-icon :size="16" :color="link.color"><component :is="link.icon" /></el-icon>
                <span>{{ link.name }}</span>
              </div>
            </div>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/userStore'
import { ElMessage } from 'element-plus'
import {
  Document,
  ChatLineRound,
  Calendar,
  Briefcase,
  Setting,
  User,
  Folder,
  Odometer,
  OfficeBuilding
} from '@element-plus/icons-vue'
import { getHomePageData } from '@/api/home'

const router = useRouter()
const userStore = useUserStore()

const timeRange = ref('month')
const pendingTasks = ref(0)
const newNotifications = ref(0)
const pendingApprovals = ref(0)

const userRole = computed(() => {
  const roles = userStore.roles || []
  if (roles.some(r => r.roleKey === 'admin')) return 'admin'
  if (roles.some(r => r.roleKey === 'manager')) return 'manager'
  return 'employee'
})

const userName = computed(() => {
  return userStore.userInfo?.nickName || userStore.userInfo?.username || '用户'
})

const currentTime = computed(() => {
  const now = new Date()
  const hours = now.getHours()
  let greeting = ''
  if (hours < 6) greeting = '夜深了，注意休息'
  else if (hours < 9) greeting = '早上好'
  else if (hours < 12) greeting = '上午好'
  else if (hours < 14) greeting = '中午好'
  else if (hours < 18) greeting = '下午好'
  else if (hours < 22) greeting = '晚上好'
  else greeting = '夜深了，注意休息'
  
  const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  const month = now.getMonth() + 1
  const day = now.getDate()
  const weekDay = weekDays[now.getDay()]
  
  return `${greeting} · ${month}月${day}日 ${weekDay}`
})

const overviewData = ref({
  totalEmployees: 0,
  newHires: 0,
  approvals: 0,
  messages: 0
})

const quickActions = ref([
  { id: 1, name: '发起审批', icon: Document, bgColor: '#e6f7ff', iconColor: '#1890ff' },
  { id: 2, name: '申请请假', icon: Calendar, bgColor: '#f6ffed', iconColor: '#52c41a' },
  { id: 3, name: '加班申请', icon: Briefcase, bgColor: '#fff7e6', iconColor: '#fa8c16' },
  { id: 4, name: '费用报销', icon: Folder, bgColor: '#fff0f6', iconColor: '#eb2f96' },
  { id: 5, name: '内部沟通', icon: ChatLineRound, bgColor: '#f9f0ff', iconColor: '#722ed1' },
  { id: 6, name: '系统设置', icon: Setting, bgColor: '#e6fffb', iconColor: '#13c2c2' }
])

const pendingTaskList = ref([])

const announcements = ref([])

const recentActivities = ref([])

const quickLinks = ref([
  { name: '员工手册', icon: Document, color: '#1890ff', path: '#' },
  { name: '考勤系统', icon: Calendar, color: '#52c41a', path: '#' },
  { name: '绩效评估', icon: Briefcase, color: '#fa8c16', path: '#' },
  { name: '内部沟通', icon: ChatLineRound, color: '#eb2f96', path: '/main/chat' },
  { name: '个人设置', icon: Setting, color: '#722ed1', path: '/main/profile' }
])

const handleQuickLink = (link) => {
  if (link.path && link.path !== '#') {
    router.push(link.path)
  } else {
    ElMessage.info(`${link.name} 功能开发中`)
  }
}

const getPriorityText = (priority) => {
  switch (priority) {
    case 3: return '紧急'
    case 2: return '中等'
    default: return '普通'
  }
}

const getPriorityClass = (priority) => {
  switch (priority) {
    case 3: return 'high'
    case 2: return 'medium'
    default: return 'low'
  }
}

const getAnnouncementType = (priority) => {
  switch (priority) {
    case 3: return 'warning'
    case 2: return 'important'
    default: return 'normal'
  }
}

const handleQuickAction = (action) => {
  switch (action.name) {
    case '发起审批':
      router.push('/main/process')
      break
    case '申请请假':
      router.push('/main/process')
      break
    case '加班申请':
      router.push('/main/process')
      break
    case '费用报销':
      router.push('/main/process')
      break
    case '内部沟通':
      router.push('/main/chat')
      break
    case '系统设置':
      router.push('/main/profile')
      break
    default:
      ElMessage.info(`即将跳转到: ${action.name}`)
  }
}

const goToAllTasks = () => {
  router.push('/main/process')
}

const goToAllAnnouncements = () => {
  router.push('/main/announcement')
}

onMounted(async () => {
  try {
    const data = await getHomePageData()
    if (data) {
      if (data.stats) {
        pendingTasks.value = data.stats.pendingTasks || 0
        newNotifications.value = data.stats.newNotifications || 0
        pendingApprovals.value = data.stats.pendingApprovals || 0
      }
      
      if (data.overview) {
        overviewData.value = {
          totalEmployees: data.overview.totalEmployees || 0,
          newHires: data.overview.newHires || 0,
          approvals: data.overview.approvals || 0,
          messages: data.overview.messages || 0
        }
      }
      
      if (data.todoList) {
        pendingTaskList.value = data.todoList.map(item => ({
          id: item.id,
          title: item.title,
          meta: item.description || '暂无描述',
          priority: getPriorityClass(item.priority),
          completed: item.status === 1
        }))
      }
      
      if (data.announcements) {
        announcements.value = data.announcements.map(item => ({
          id: item.id,
          title: item.title,
          type: getAnnouncementType(item.priority),
          time: item.publishTime
        }))
      }
      
      if (data.recentActivities) {
        recentActivities.value = data.recentActivities
      }
    }
  } catch (error) {
    console.error('获取首页数据失败:', error)
  }
})
</script>

<style scoped>
.homepage-container {
  min-height: 100%;
  padding: 24px;
  background: linear-gradient(135deg, #f0f4f8 0%, #e8ecef 100%);
}

.welcome-section {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 20px;
  padding: 40px;
  margin-bottom: 24px;
  box-shadow: 0 20px 60px rgba(102, 126, 234, 0.35);
  position: relative;
  overflow: hidden;
}

.welcome-section::before {
  content: '';
  position: absolute;
  top: -50%;
  right: -20%;
  width: 300px;
  height: 300px;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.15) 0%, transparent 70%);
  border-radius: 50%;
}

.welcome-section::after {
  content: '';
  position: absolute;
  bottom: -30%;
  left: -10%;
  width: 200px;
  height: 200px;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.1) 0%, transparent 70%);
  border-radius: 50%;
}

.welcome-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  position: relative;
  z-index: 1;
}

.greeting h1 {
  margin: 0;
  color: #fff;
  font-size: 32px;
  font-weight: 700;
  letter-spacing: -1px;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.greeting-subtitle {
  color: rgba(255, 255, 255, 0.9);
  font-size: 15px;
  margin-top: 10px;
  font-weight: 400;
}

.quick-stats {
  display: flex;
  align-items: center;
  gap: 40px;
  background: rgba(255, 255, 255, 0.18);
  padding: 20px 32px;
  border-radius: 16px;
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  transition: transform 0.3s ease;
}

.stat-item:hover {
  transform: translateY(-4px);
}

.stat-value {
  font-size: 32px;
  font-weight: 700;
  color: #fff;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
}

.stat-label {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.85);
  margin-top: 6px;
  font-weight: 500;
}

.stat-divider {
  width: 1px;
  height: 50px;
  background: rgba(255, 255, 255, 0.25);
}

.main-content {
  display: flex;
  gap: 24px;
}

.left-panel {
  width: 420px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.right-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.section-card {
  background: #fff;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06);
  border: 1px solid rgba(0, 0, 0, 0.04);
  transition: all 0.3s ease;
}

.section-card:hover {
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.08);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.section-header h3 {
  margin: 0;
  font-size: 17px;
  font-weight: 600;
  color: #1a1a2e;
  display: flex;
  align-items: center;
  gap: 8px;
}

.section-header h3::before {
  content: '';
  width: 4px;
  height: 16px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 2px;
}

.view-all-btn {
  color: #667eea;
  font-size: 13px;
  font-weight: 500;
}

.view-all-btn:hover {
  color: #764ba2;
}

.time-select {
  width: 110px;
}

.action-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.action-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px 12px;
  border-radius: 16px;
  background: linear-gradient(135deg, #fafbfc 0%, #f5f7fa 100%);
  cursor: pointer;
  transition: all 0.35s ease;
  border: 1px solid rgba(0, 0, 0, 0.03);
}

.action-card:hover {
  background: linear-gradient(135deg, #f0f4ff 0%, #f5f0ff 100%);
  transform: translateY(-4px) scale(1.02);
  box-shadow: 0 12px 32px rgba(102, 126, 234, 0.15);
  border-color: rgba(102, 126, 234, 0.2);
}

.action-icon {
  width: 48px;
  height: 48px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 10px;
  transition: transform 0.3s ease;
}

.action-card:hover .action-icon {
  transform: scale(1.1);
}

.action-name {
  font-size: 13px;
  color: #2d3748;
  font-weight: 500;
}

.task-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.task-item {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  padding: 16px;
  background: linear-gradient(135deg, #fafbfc 0%, #f5f7fa 100%);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 1px solid rgba(0, 0, 0, 0.03);
}

.task-item:hover {
  background: linear-gradient(135deg, #f0f4ff 0%, #fafaff 100%);
  transform: translateX(4px);
  box-shadow: 0 4px 16px rgba(102, 126, 234, 0.08);
}

.task-checkbox {
  margin-top: 2px;
}

.task-content {
  flex: 1;
  min-width: 0;
}

.task-title {
  margin: 0;
  font-size: 14px;
  color: #1a1a2e;
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.task-meta {
  margin: 6px 0 0;
  font-size: 12px;
  color: #718096;
}

.task-priority {
  font-size: 11px;
  padding: 3px 10px;
  border-radius: 6px;
  font-weight: 500;
}

.task-priority.high {
  background: linear-gradient(135deg, #fff5f5 0%, #fff0f0 100%);
  color: #fc8181;
  box-shadow: 0 2px 8px rgba(252, 129, 129, 0.2);
}

.task-priority.medium {
  background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%);
  color: #f59e0b;
  box-shadow: 0 2px 8px rgba(245, 158, 11, 0.2);
}

.task-priority.low {
  background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%);
  color: #10b981;
  box-shadow: 0 2px 8px rgba(16, 185, 129, 0.2);
}

.announcement-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.announcement-item {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  padding: 16px;
  background: linear-gradient(135deg, #fafbfc 0%, #f5f7fa 100%);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
  border-left: 3px solid transparent;
}

.announcement-item:hover {
  background: #fff;
  transform: translateX(4px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
}

.announcement-item.important {
  border-left-color: #fc8181;
}

.announcement-item.warning {
  border-left-color: #f59e0b;
}

.announcement-item.normal {
  border-left-color: #667eea;
}

.announcement-badge {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-top: 6px;
  flex-shrink: 0;
  box-shadow: 0 0 8px currentColor;
}

.announcement-badge.important {
  background: #fc8181;
  color: #fc8181;
}

.announcement-badge.warning {
  background: #f59e0b;
  color: #f59e0b;
}

.announcement-badge.normal {
  background: #667eea;
  color: #667eea;
}

.announcement-content {
  flex: 1;
  min-width: 0;
}

.announcement-title {
  margin: 0;
  font-size: 14px;
  color: #1a1a2e;
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.announcement-time {
  margin: 6px 0 0;
  font-size: 12px;
  color: #718096;
}

.overview-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
}

.overview-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  background: linear-gradient(135deg, #fff 0%, #fafbfc 100%);
  border-radius: 16px;
  border: 1px solid rgba(0, 0, 0, 0.04);
  transition: all 0.35s ease;
  cursor: pointer;
}

.overview-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 32px rgba(102, 126, 234, 0.12);
  border-color: rgba(102, 126, 234, 0.15);
}

.overview-icon {
  width: 52px;
  height: 52px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.3s ease;
}

.overview-card:hover .overview-icon {
  transform: scale(1.1);
}

.overview-icon.bg-blue {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  box-shadow: 0 8px 24px rgba(102, 126, 234, 0.35);
}

.overview-icon.bg-green {
  background: linear-gradient(135deg, #10b981 0%, #34d399 100%);
  box-shadow: 0 8px 24px rgba(16, 185, 129, 0.35);
}

.overview-icon.bg-orange {
  background: linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%);
  box-shadow: 0 8px 24px rgba(245, 158, 11, 0.35);
}

.overview-icon.bg-purple {
  background: linear-gradient(135deg, #ec4899 0%, #f472b6 100%);
  box-shadow: 0 8px 24px rgba(236, 72, 153, 0.35);
}

.overview-info {
  flex: 1;
}

.overview-value {
  margin: 0;
  font-size: 24px;
  font-weight: 700;
  color: #1f2329;
}

.overview-label {
  margin: 4px 0 0;
  font-size: 13px;
  color: #718096;
}

.activity-list {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.activity-item {
  display: flex;
  gap: 14px;
  padding: 14px 16px;
  background: linear-gradient(135deg, #fafbfc 0%, #f5f7fa 100%);
  border-radius: 12px;
  transition: all 0.3s ease;
  cursor: pointer;
}

.activity-item:hover {
  background: #fff;
  transform: translateX(4px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
}

.activity-avatar {
  flex-shrink: 0;
}

.activity-avatar .el-avatar {
  width: 40px;
  height: 40px;
  font-size: 14px;
  font-weight: 600;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.activity-content {
  flex: 1;
  min-width: 0;
}

.activity-text {
  margin: 0;
  font-size: 14px;
  color: #4a5568;
  line-height: 1.6;
}

.activity-user {
  color: #1a1a2e;
  font-weight: 600;
}

.activity-target {
  color: #667eea;
  font-weight: 500;
}

.activity-time {
  margin: 6px 0 0;
  font-size: 12px;
  color: #a0aec0;
}

.links-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.link-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  border-radius: 12px;
  text-decoration: none;
  color: #4a5568;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.35s ease;
  cursor: pointer;
  background: linear-gradient(135deg, #fafbfc 0%, #f5f7fa 100%);
}

.link-item:hover {
  background: linear-gradient(135deg, #f0f4ff 0%, #f5f0ff 100%);
  color: #667eea;
  transform: translateX(4px);
  box-shadow: 0 4px 16px rgba(102, 126, 234, 0.1);
}

.personal-overview {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
}

.personal-overview .section-header h3 {
  color: rgba(255, 255, 255, 0.9);
}

.personal-info {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px 0;
}

.personal-avatar {
  flex-shrink: 0;
}

.personal-avatar .el-avatar {
  width: 64px;
  height: 64px;
  font-size: 24px;
  font-weight: 600;
  background: rgba(255, 255, 255, 0.2);
}

.personal-details {
  flex: 1;
}

.personal-name {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
}

.personal-role {
  margin: 4px 0 0;
  font-size: 13px;
  opacity: 0.85;
}

.personal-stats {
  display: flex;
  justify-content: space-around;
  padding-top: 16px;
  border-top: 1px solid rgba(255, 255, 255, 0.2);
}

.personal-stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.personal-stat-item .stat-num {
  font-size: 24px;
  font-weight: 700;
}

.personal-stat-item .stat-text {
  font-size: 12px;
  opacity: 0.85;
  margin-top: 4px;
}

@media (max-width: 1200px) {
  .main-content {
    flex-direction: column;
  }
  
  .left-panel {
    width: 100%;
  }
  
  .action-grid {
    grid-template-columns: repeat(4, 1fr);
  }
}

@media (max-width: 768px) {
  .homepage-container {
    padding: 16px;
  }
  
  .welcome-section {
    padding: 20px;
  }
  
  .welcome-content {
    flex-direction: column;
    gap: 16px;
    align-items: flex-start;
  }
  
  .quick-stats {
    width: 100%;
    justify-content: space-around;
    gap: 0;
  }
  
  .action-grid {
    grid-template-columns: repeat(3, 1fr);
  }
  
  .overview-grid {
    grid-template-columns: 1fr;
  }
  
  .greeting h1 {
    font-size: 22px;
  }
  
  .stat-value {
    font-size: 22px;
  }
}
</style>