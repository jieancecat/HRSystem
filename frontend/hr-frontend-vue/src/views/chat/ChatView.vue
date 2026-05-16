<template>
  <div class="chat-container">
    <el-container class="chat-layout">
      <!-- 左侧：会话列表 -->
      <el-aside width="280px" class="session-sidebar">
        <div class="sidebar-header">
          <div class="header-title">
            <div class="title-icon">
              <el-icon class="icon-chat"><ChatDotRound /></el-icon>
            </div>
            <div>
              <h3>内部沟通</h3>
              <p class="subtitle">{{ chatStore.sessions.length }} 个会话</p>
            </div>
          </div>
          <el-button
              type="primary"
              size="small"
              class="create-btn"
              @click="showCreateGroup = true"
          >
            <el-icon><Plus /></el-icon>
            新建群聊
          </el-button>
        </div>

        <!-- 待处理邀请 -->
        <div v-if="pendingInvitations.length > 0" class="pending-invitations">
          <div class="invitation-header">
            <span>群邀请</span>
            <el-badge :value="pendingInvitations.length" type="warning" />
          </div>
          <div class="invitation-list">
            <div
                v-for="invitation in pendingInvitations"
                :key="invitation.id"
                class="invitation-item"
            >
              <div class="invitation-info">
                <div class="invitation-title">{{ invitation.groupName }}</div>
                <div class="invitation-subtitle">{{ invitation.inviterName }} 邀请你加入</div>
              </div>
              <div class="invitation-actions">
                <el-button type="success" size="small" @click="handleAcceptInvitation(invitation.id)">
                  接受
                </el-button>
                <el-button type="danger" size="small" @click="handleRejectInvitation(invitation.id)">
                  拒绝
                </el-button>
              </div>
            </div>
          </div>
        </div>

        <div class="session-list">
          <!-- 最近联系人/群组列表 -->
          <div
              v-for="session in chatStore.sessions"
              :key="`${session.type}-${session.id}`"
              class="session-item"
              :class="{ active: isActiveSession(session) }"
              @click="selectSession(session)"
          >
            <div class="avatar-wrapper">
              <el-avatar :size="44" :src="getValidImageUrl(session.avatar)" class="session-avatar">
                <template #default>
                  <el-icon v-if="session.type === 'group'" class="avatar-icon"><UserFilled /></el-icon>
                  <span v-else>{{ session.name?.charAt(0) || '?' }}</span>
                </template>
              </el-avatar>
              <span v-if="session.type === 'group'" class="session-type-badge">群</span>
            </div>
            <div class="session-info">
              <div class="session-name-row">
                <span class="session-name">{{ session.name }}</span>
                <span class="session-time">{{ session.time }}</span>
              </div>
              <div class="session-preview">
                <el-icon v-if="session.type === 'group'" class="preview-icon"><UserFilled /></el-icon>
                <span>{{ session.lastMessage }}</span>
              </div>
            </div>
            <div class="session-meta">
              <el-badge
                  v-if="session.unreadCount > 0"
                  :value="session.unreadCount > 99 ? '99+' : session.unreadCount"
                  type="danger"
                  class="unread-badge"
              />
            </div>
          </div>
          
          <!-- 加载中 -->
          <div v-if="chatStore.loading" class="loading-state">
            <el-skeleton :rows="3" animated />
          </div>
          
          <!-- 空状态 -->
          <div v-if="!chatStore.loading && chatStore.sessions.length === 0" class="empty-sessions">
            <el-icon :size="48" color="#c0c4cc"><ChatLineRound /></el-icon>
            <p>暂无聊天记录</p>
            <el-button type="primary" size="small" @click="showCreateGroup = true">
              新建群聊
            </el-button>
          </div>
        </div>
      </el-aside>

      <!-- 右侧主区域 -->
      <el-main class="chat-main">
        <!-- 默认状态：选择会话提示 -->
        <div v-if="!activeSession" class="empty-chat">
          <div class="empty-icon">
            <el-icon class="icon-large"><ChatDotRound /></el-icon>
          </div>
          <h3>选择一个聊天</h3>
          <p>开始与同事交流，分享工作进展</p>
        </div>

        <!-- 聊天会话组件 -->
        <ChatSession
            v-else
            :session="activeSession"
            @send-message="handleSendMessage"
            @group-deleted="handleGroupDeleted"
        />
      </el-main>
    </el-container>

    <!-- 创建群组对话框 -->
    <el-dialog
        v-model="showCreateGroup"
        title="创建新群聊"
        width="500px"
    >
      <div class="create-group-form">
        <el-form :model="groupForm" label-width="80px">
          <el-form-item label="群聊名称">
            <el-input v-model="groupForm.groupName" placeholder="请输入群聊名称" />
          </el-form-item>
          <el-form-item label="群聊头像">
            <el-upload
                class="avatar-uploader"
                :show-file-list="false"
                :on-success="handleAvatarSuccess"
                :on-error="handleAvatarError"
                :before-upload="beforeAvatarUpload"
                :headers="uploadHeaders"
                action="/api/file/upload"
                :data="{ status: 0, tags: 'group_avatar' }"
                name="file"
                accept="image/jpeg,image/png"
            >
              <el-avatar :size="80" :src="groupForm.groupAvatar">
                <el-icon><Plus /></el-icon>
              </el-avatar>
            </el-upload>
          </el-form-item>
          <el-form-item label="成员">
            <el-select
                v-model="groupForm.memberIds"
                multiple
                filterable
                remote
                reserve-keyword
                placeholder="请选择群成员"
                :remote-method="searchUsers"
                :loading="searchLoading"
            >
              <el-option
                  v-for="user in searchResults"
                  :key="user.id"
                  :label="user.name"
                  :value="user.id.toString()"
              >
                <div class="user-option">
                  <el-avatar :size="24" :src="user.avatar">{{ user.name.charAt(0) }}</el-avatar>
                  <span>{{ user.name }} ({{ user.dept || '无部门' }})</span>
                </div>
              </el-option>
            </el-select>
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
                <span class="dialog-footer">
                    <el-button @click="showCreateGroup = false">取消</el-button>
                    <el-button type="primary" @click="handleCreateGroup" :loading="creatingGroup">创建</el-button>
                </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/userStore'
import { useChatStore } from '@/stores/chatStore'
import { chatApi } from '@/api/chat'
import webSocketService from '@/utils/websocket'
import ChatSession from './ChatSession.vue'
import { 
  ChatLineRound, Plus, ChatDotRound, UserFilled, Bell, Search, 
  Picture, ChatDotRound as SmileIcon, Paperclip, More
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const router = useRouter()
const userStore = useUserStore()
const chatStore = useChatStore()

// 响应式数据
const activeSession = ref(null) // 当前选中的会话
const showCreateGroup = ref(false)
const creatingGroup = ref(false)
const searchLoading = ref(false)
const searchResults = ref([])

// 获取认证token
const getAuthToken = () => {
  return localStorage.getItem('hr_token') || 
         sessionStorage.getItem('hr_token') || 
         localStorage.getItem('token') || 
         sessionStorage.getItem('token')
}

// 上传请求头
const uploadHeaders = computed(() => {
  const token = getAuthToken()
  return token ? { Authorization: `Bearer ${token}` } : {}
})

// 群组表单
const groupForm = ref({
  groupName: '',
  groupAvatar: '',
  memberIds: []
})

// 待处理邀请
const pendingInvitations = ref([])

// 存储创建的ObjectURL，用于后续清理
const createdObjectURLs = ref([])

// 清理所有ObjectURL的函数
function cleanupObjectURLs() {
  createdObjectURLs.value.forEach(url => {
    try {
      URL.revokeObjectURL(url)
    } catch (error) {
      console.warn('清理ObjectURL失败:', error)
    }
  })
  createdObjectURLs.value = []
}

// 计算属性：当前用户ID
const currentUserId = computed(() => userStore.userInfo?.id)

// 监听对话框关闭，清理ObjectURL
watch(() => showCreateGroup.value, (newValue) => {
  if (!newValue) {
    // 对话框关闭时清理ObjectURL
    cleanupObjectURLs()
  }
})

// 初始化：加载会话列表并连接WebSocket
onMounted(async () => {
  // 加载会话列表
  await chatStore.loadRecentContacts()

  // 加载未读消息数
  await chatStore.loadUnreadCount()

  // 加载待处理邀请
  await loadPendingInvitations()

  // 连接WebSocket
  webSocketService.connect()

  // 监听新消息
  webSocketService.on('chat', handleNewMessage)
  webSocketService.on('group_chat', handleNewMessage)
  webSocketService.on('connection', handleConnection)
})

onUnmounted(() => {
  webSocketService.off('chat', handleNewMessage)
  webSocketService.off('group_chat', handleNewMessage)
  webSocketService.off('connection', handleConnection)
  webSocketService.disconnect()
  
  // 清理创建的ObjectURL，避免内存泄漏
  cleanupObjectURLs()
})

// 处理连接状态
function handleConnection(data) {
  console.log('WebSocket连接状态:', data.connected)
}

// 判断是否为当前活动会话
function isActiveSession(session) {
  if (!activeSession.value) return false
  return activeSession.value.id === session.id &&
      activeSession.value.type === session.type
}

// 选择会话
function selectSession(session) {
  activeSession.value = session
  chatStore.setCurrentSession(session)
  
  // 标记消息为已读
  if (session.unreadCount > 0 && session.type === 'private') {
    chatStore.markAsRead(session.id)
  }
  
  // 加载会话历史
  chatStore.loadSessionHistory(session.id, session.type)
}

// 处理发送消息
function handleSendMessage(content) {
  if (!activeSession.value) return

  const messageData = {
    senderId: currentUserId.value,
    receiverId: activeSession.value.id,
    content: content,
    contentType: 0 // 文本消息
  }

  // 通过WebSocket发送
  const messageType = activeSession.value.type === 'group' ? 'group_chat' : 'chat'
  webSocketService.send(messageType, messageData)
}



// 处理接收新消息
function handleNewMessage(messageData) {
  console.log('收到新消息:', messageData)
  
  // 添加到聊天存储
  chatStore.addMessage({
    ...messageData,
    type: messageData.type === 'group_chat' ? 'group' : 'private'
  })
  
  // 如果消息属于当前活动会话，直接添加到消息列表
  if (activeSession.value && 
      ((messageData.type === 'chat' && 
        (messageData.senderId === activeSession.value.id || messageData.receiverId === activeSession.value.id)) ||
       (messageData.type === 'group_chat' && messageData.receiverId === activeSession.value.id))) {
    // 消息会通过WebSocket传递给ChatSession组件
  }
}

// 搜索用户
async function searchUsers(query) {
  if (!query) {
    searchResults.value = []
    return
  }
  
  searchLoading.value = true
  try {
    // 确保currentUserId有值
    const userId = currentUserId.value || 1 // 默认使用admin的ID
    const response = await chatApi.searchUsers(userId, query)
    searchResults.value = response || []
  } catch (error) {
    console.error('搜索用户失败:', error)
    searchResults.value = []
  } finally {
    searchLoading.value = false
  }
}

// 监听成员选择变化，清空搜索关键词
watch(() => groupForm.value.memberIds, () => {
  // 当成员选择发生变化时，可以在这里添加逻辑
})

// 处理头像上传成功
function handleAvatarSuccess(res, file) {
  // 清理之前可能创建的ObjectURL
  cleanupObjectURLs()

  // 尝试解析返回的数据
  let fileData = null

  // 检查各种可能的数据格式
  if (res && res.id) {
    fileData = res
  } else if (res && res.data) {
    if (res.data.id) {
      fileData = res.data
    }
  }

  if (fileData) {
    // 构建文件预览URL
    groupForm.value.groupAvatar = `/api/file/preview/${fileData.id}`
    ElMessage.success('头像上传成功')
  } else {
    // 失败时使用默认头像，避免使用blob URL
    groupForm.value.groupAvatar = ''
    ElMessage.error('头像上传失败，请重试')
  }
}

// 处理头像上传失败
function handleAvatarError(error, file) {
  console.error('头像上传失败:', error)
  ElMessage.error('头像上传失败: ' + (error.message || '未知错误'))
}

// 头像上传前验证
function beforeAvatarUpload(file) {
  const isJpgOrPng = file.type === 'image/jpeg' || file.type === 'image/png'
  const isLt2M = file.size / 1024 / 1024 < 2

  if (!isJpgOrPng) {
    ElMessage.error('只能上传JPG或PNG图片!')
  }
  if (!isLt2M) {
    ElMessage.error('图片大小不能超过2MB!')
  }
  return isJpgOrPng && isLt2M
}

// 加载待处理邀请
async function loadPendingInvitations() {
  try {
    const invitations = await chatApi.getPendingInvitations(currentUserId.value)
    pendingInvitations.value = invitations || []
  } catch (error) {
    console.error('加载待处理邀请失败:', error)
  }
}

// 处理接受邀请
async function handleAcceptInvitation(invitationId) {
  try {
    const success = await chatApi.acceptGroupInvitation(invitationId, currentUserId.value)
    if (success) {
      ElMessage.success('已接受邀请')
      // 重新加载邀请列表
      await loadPendingInvitations()
      // 重新加载群聊列表
      await chatStore.loadRecentContacts()
    } else {
      ElMessage.error('接受邀请失败')
    }
  } catch (error) {
    console.error('接受邀请失败:', error)
    ElMessage.error('接受邀请失败')
  }
}

// 处理拒绝邀请
async function handleRejectInvitation(invitationId) {
  try {
    const success = await chatApi.rejectGroupInvitation(invitationId, currentUserId.value)
    if (success) {
      ElMessage.success('已拒绝邀请')
      // 重新加载邀请列表
      await loadPendingInvitations()
    } else {
      ElMessage.error('拒绝邀请失败')
    }
  } catch (error) {
    console.error('拒绝邀请失败:', error)
    ElMessage.error('拒绝邀请失败')
  }
}

// 处理创建群组
async function handleCreateGroup() {
  if (!groupForm.value.groupName) {
    ElMessage.warning('请输入群聊名称')
    return
  }
  
  if (groupForm.value.memberIds.length === 0) {
    ElMessage.warning('请至少选择一个群成员')
    return
  }
  
  creatingGroup.value = true
  try {
    const createGroupDTO = {
      groupName: groupForm.value.groupName,
      groupAvatar: groupForm.value.groupAvatar,
      creatorId: currentUserId.value,
      memberIds: groupForm.value.memberIds.map(id => parseInt(id))
    }
    
    const group = await chatStore.createGroup(createGroupDTO)
    
    ElMessage.success('群聊创建成功')
    showCreateGroup.value = false
    
    // 清理创建的ObjectURL，避免内存泄漏
    cleanupObjectURLs()
    
    // 重置表单
    groupForm.value = {
      groupName: '',
      groupAvatar: '',
      memberIds: []
    }
  } catch (error) {
    ElMessage.error('创建群聊失败: ' + error.message)
  } finally {
    creatingGroup.value = false
  }
}

// 获取有效的图片URL，避免blob URL错误
function getValidImageUrl(url) {
  if (!url) return ''
  
  // 检查是否是blob URL，如果是则返回默认图片
  if (url.startsWith('blob:')) {
    return ''
  }
  
  // 检查是否是有效的HTTP URL
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url
  }
  
  // 检查是否是相对路径
  if (url.startsWith('/')) {
    return url
  }
  
  // 默认返回空字符串
  return ''
}

// 处理群聊被删除事件
function handleGroupDeleted(groupId) {
  // 清除当前活跃会话
  activeSession.value = null
  // 重新加载会话列表
  chatStore.loadRecentContacts()
}
</script>

<style scoped>
.chat-container {
  height: calc(100vh - 70px);
  background: linear-gradient(135deg, #f5f7fa 0%, #e4e8ec 100%);
}

.chat-layout {
  height: 100%;
  border-radius: 16px;
  overflow: hidden;
  background: white;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.08);
}

.session-sidebar {
  border-right: 1px solid rgba(0, 0, 0, 0.05);
  background: #ffffff;
  display: flex;
  flex-direction: column;
}

.sidebar-header {
  padding: 20px 20px;
  border-bottom: 1px solid #f0f0f0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.header-title {
  display: flex;
  align-items: center;
  gap: 12px;
}

.title-icon {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
  display: flex;
  align-items: center;
  justify-content: center;
}

.icon-chat {
  font-size: 20px;
  color: white;
}

.sidebar-header h3 {
  margin: 0;
  color: #fff;
  font-size: 18px;
  font-weight: 600;
}

.subtitle {
  margin: 2px 0 0 0;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.8);
}

.create-btn {
  border-radius: 8px;
  font-size: 13px;
  padding: 6px 14px;
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: #fff;
}

.create-btn:hover {
  background: rgba(255, 255, 255, 0.3);
  color: #fff;
}

.session-list {
  flex: 1;
  overflow-y: auto;
}

.session-item {
  padding: 14px 16px;
  display: flex;
  align-items: center;
  cursor: pointer;
  border-bottom: 1px solid #f5f5f5;
  transition: all 0.2s ease;
}

.session-item:hover {
  background-color: #f8fafc;
  padding-left: 18px;
}

.session-item.active {
  background-color: rgba(102, 126, 234, 0.08);
  border-left: 3px solid #667eea;
}

.avatar-wrapper {
  position: relative;
  flex-shrink: 0;
}

.session-avatar {
  border-radius: 12px;
  font-size: 16px;
  font-weight: 600;
}

.avatar-icon {
  font-size: 18px;
}

.session-type-badge {
  position: absolute;
  bottom: -2px;
  right: -2px;
  background: #667eea;
  color: white;
  font-size: 10px;
  padding: 1px 5px;
  border-radius: 10px;
}

.session-info {
  flex: 1;
  margin-left: 14px;
  min-width: 0;
}

.session-name-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.session-name {
  font-weight: 500;
  color: #1f2937;
  font-size: 14px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.session-time {
  font-size: 11px;
  color: #9ca3af;
  flex-shrink: 0;
  margin-left: 8px;
}

.session-preview {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 4px;
  font-size: 13px;
  color: #6b7280;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.preview-icon {
  font-size: 12px;
  color: #9ca3af;
}

.session-meta {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  margin-left: 12px;
}

.unread-badge {
  font-size: 11px;
  padding: 0 6px;
  min-width: 18px;
  height: 18px;
  line-height: 18px;
  background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
}

.session-more-btn {
  font-size: 16px;
  color: #909399;
  margin-left: 8px;
  padding: 0;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 1;
  transition: opacity 0.2s;
}

.session-item:hover .session-more-btn {
  opacity: 1;
}

.session-more-btn:hover {
  color: #667eea;
}

.chat-main {
  padding: 0;
  position: relative;
}

.empty-chat {
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: linear-gradient(180deg, #f8fafc 0%, #f0f2f5 100%);
}

.empty-icon {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  background: linear-gradient(135deg, #e0e7ff 0%, #c7d2fe 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 24px;
  box-shadow: 0 8px 24px rgba(102, 126, 234, 0.2);
}

.icon-large {
  font-size: 56px;
  color: #667eea;
}

.empty-chat h3 {
  margin: 0 0 8px 0;
  font-size: 18px;
  color: #374151;
  font-weight: 500;
}

.empty-chat p {
  margin: 0;
  font-size: 14px;
  color: #9ca3af;
}

.loading-state {
  padding: 20px;
}

.empty-sessions {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  color: #909399;
}

.empty-sessions p {
  margin: 16px 0;
  font-size: 14px;
}

.create-group-form {
  max-height: 400px;
  overflow-y: auto;
}

.user-option {
  display: flex;
  align-items: center;
  gap: 8px;
}

.user-option span {
  font-size: 14px;
}

.avatar-uploader {
  display: flex;
  align-items: center;
}

.avatar-uploader .el-avatar {
  cursor: pointer;
  transition: all 0.3s;
}

.avatar-uploader .el-avatar:hover {
  transform: scale(1.05);
}

.pending-invitations {
  background: #fffbe6;
  border-bottom: 1px solid #e4e7ed;
  padding: 12px 16px;
}

.invitation-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  font-weight: 500;
  color: #303133;
}

.invitation-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.invitation-item {
  background: white;
  border-radius: 8px;
  padding: 12px;
  border: 1px solid #f0f0f0;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.invitation-info {
  margin-bottom: 10px;
}

.invitation-title {
  font-weight: 500;
  color: #303133;
  font-size: 14px;
}

.invitation-subtitle {
  font-size: 12px;
  color: #909399;
  margin-top: 2px;
}

.invitation-actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}

.invitation-actions .el-button {
  border-radius: 6px;
  font-size: 12px;
  padding: 4px 12px;
}

.session-list::-webkit-scrollbar {
  width: 6px;
}

.session-list::-webkit-scrollbar-track {
  background: rgba(0, 0, 0, 0.03);
}

.session-list::-webkit-scrollbar-thumb {
  background: rgba(0, 0, 0, 0.1);
  border-radius: 3px;
}

.session-list::-webkit-scrollbar-thumb:hover {
  background: rgba(0, 0, 0, 0.2);
}
</style>