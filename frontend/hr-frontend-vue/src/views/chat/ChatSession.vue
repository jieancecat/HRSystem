<template>
  <div class="chat-session-container">
    <!-- 聊天头部 -->
    <div class="chat-header">
      <div class="header-left">
        <el-avatar :size="40" :src="getValidImageUrl(sessionAvatar)" class="session-avatar">
          {{ sessionName.charAt(0) }}
        </el-avatar>
        <div class="session-info">
          <h3 class="session-title">{{ sessionName }}</h3>
          <p class="session-status" v-if="isGroup">
            {{ groupMemberCount }} 名成员
            <span v-if="onlineCount > 0" class="online-dot">· {{ onlineCount }} 人在线</span>
          </p>
          <p class="session-status" v-else>
            {{ contactStatus }}
          </p>
        </div>
      </div>
      <div class="header-right">
        <el-button type="text" icon="el-icon-phone" title="语音通话" v-if="!isGroup" />
        <el-button type="text" icon="el-icon-video-camera" title="视频通话" v-if="!isGroup" />
        <el-dropdown trigger="click" @command="handleHeaderCommand">
          <el-button type="text" icon="el-icon-more" />
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="search">查找聊天记录</el-dropdown-item>
              <el-dropdown-item command="members" v-if="isGroup">查看群成员</el-dropdown-item>
              <el-dropdown-item command="info">聊天信息</el-dropdown-item>
              <el-dropdown-item divided command="clear">清空聊天记录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </div>

    <!-- 聊天主体区域 -->
    <div class="chat-main">
      <!-- 左侧：消息区 -->
      <div class="message-area" ref="messageAreaRef">
        <!-- 加载更多提示 -->
        <div class="load-more" v-if="hasMoreHistory" @click="loadMoreHistory">
          <el-button type="text" :loading="loadingHistory">加载更多历史消息</el-button>
        </div>

        <!-- 消息列表 -->
        <div class="message-list">
          <div v-for="(messageGroup, index) in groupedMessages" :key="index" class="message-group">
            <!-- 时间分隔 -->
            <div class="time-divider" v-if="messageGroup.showDate">
              <span>{{ formatMessageDate(messageGroup.date) }}</span>
            </div>

            <!-- 单条消息 -->
            <div
                v-for="message in messageGroup.messages"
                :key="message.id"
                class="message-item"
                :class="{
                'is-mine': message.senderId === currentUserId,
                'is-others': message.senderId !== currentUserId,
                'has-reply': message.replyTo
              }"
            >
              <!-- 对方消息显示头像 -->
              <div class="message-avatar" v-if="message.senderId !== currentUserId">
                <el-avatar :size="36" :src="getValidImageUrl(getUserAvatar(message.senderId))" />
              </div>

              <div class="message-content-wrapper">
                <!-- 回复引用 -->
                <div class="message-reply" v-if="message.replyTo">
                  <div class="reply-content">
                    <span class="reply-name">{{ getReplySenderName(message.replyTo) }}</span>
                    <span class="reply-text">{{ getReplyContent(message.replyTo) }}</span>
                  </div>
                </div>

                <!-- 消息主体 -->
                <div class="message-bubble">
                  <!-- 发送者名字（群聊中显示） -->
                  <div class="sender-name" v-if="isGroup && message.senderId !== currentUserId">
                    {{ getUserName(message.senderId) }}
                  </div>

                  <!-- 消息内容 -->
                  <div class="message-text" v-if="message.contentType === 0">
                    <!-- 处理 @ 提及 -->
                    <span
                        v-for="(part, idx) in parseMentions(message.content)"
                        :key="idx"
                        :class="{
                        'mention-text': part.type === 'mention',
                        'me-mention': part.type === 'mention' && part.userId === currentUserId
                      }"
                        @click="part.type === 'mention' && handleMentionClick(part.userId)"
                    >
                      {{ part.text }}
                    </span>
                  </div>

                  <!-- 图片消息 -->
                  <div class="message-image" v-else-if="message.contentType === 1">
                    <el-image
                        :src="getValidImageUrl(message.content)"
                        :preview-src-list="[getValidImageUrl(message.content)]"
                        fit="cover"
                        class="chat-image"
                    />
                  </div>

                  <!-- 文件消息 -->
                  <div class="message-file" v-else-if="message.contentType === 2">
                    <div class="file-item">
                      <el-icon class="file-icon"><Document /></el-icon>
                      <div class="file-info">
                        <div class="file-name">{{ getFileName(message.content) }}</div>
                        <div class="file-size">{{ getFileSize(message.content) }}</div>
                      </div>
                      <el-button type="text" icon="el-icon-download" @click="downloadFile(message.content)" />
                    </div>
                  </div>

                  <!-- 消息操作菜单 -->
                  <div class="message-actions" v-show="hoverMessageId === message.id">
                    <el-button-group size="small">
                      <el-button
                          type="text"
                          icon="el-icon-chat-dot-round"
                          @click="replyToMessage(message)"
                          title="回复"
                      />
                      <el-button
                          type="text"
                          icon="el-icon-star-off"
                          @click="likeMessage(message)"
                          title="点赞"
                      />
                      <el-button
                          type="text"
                          icon="el-icon-more"
                          @click="showMessageMenu(message)"
                      />
                    </el-button-group>
                  </div>

                  <!-- 消息状态和时间 -->
                  <div class="message-meta">
                    <span class="message-time">{{ formatMessageTime(message.createTime) }}</span>
                    <el-icon
                        v-if="message.senderId === currentUserId"
                        class="message-status"
                        :class="{ 'read-status': message.status === 1 }"
                    >
                      <Check v-if="message.status === 0" />
                      <CircleCheck v-else />
                    </el-icon>
                  </div>
                </div>
              </div>

              <!-- 我的消息显示已读状态 -->
              <div class="message-status-indicator" v-if="message.senderId === currentUserId && message.status === 1">
                <el-tooltip content="已读" placement="left">
                  <el-icon><CircleCheck /></el-icon>
                </el-tooltip>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 右侧：成员/信息面板 -->
      <div class="side-panel" :class="{ collapsed: !showSidePanel }">
        <div class="panel-header">
          <h4 v-if="isGroup">群成员 ({{ groupMemberCount }})</h4>
          <h4 v-else>聊天信息</h4>
          <el-button type="text" icon="el-icon-close" @click="showSidePanel = false" />
        </div>

        <div class="panel-content" v-if="isGroup">
          <div class="panel-actions" v-if="isGroupCreator">
            <el-button type="danger" size="small" @click="handleDeleteGroup">
              <el-icon><Delete /></el-icon>
              删除群聊
            </el-button>
          </div>
          <div class="member-list">
            <div
                v-for="member in groupMembers"
                :key="member.id"
                class="member-item"
                @click="showMemberInfo(member)"
            >
              <el-avatar :size="40" :src="getValidImageUrl(member.avatar)" class="member-avatar">
                {{ member.name?.charAt(0) }}
              </el-avatar>
              <div class="member-info">
                <div class="member-name">{{ member.name }}</div>
                <div class="member-dept">{{ member.deptName || '未设置部门' }}</div>
              </div>
              <el-tag v-if="member.id === session.creatorId" size="small" type="info">群主</el-tag>
              <el-tag v-else-if="isOnline(member.id)" size="small" type="success">在线</el-tag>
            </div>
          </div>
        </div>

        <div class="panel-content" v-else>
          <!-- 单聊信息面板 -->
          <div class="contact-info">
            <el-avatar :size="80" :src="getValidImageUrl(sessionAvatar)" class="contact-avatar" />
            <h3>{{ sessionName }}</h3>
            <p class="contact-dept">{{ contactDept || '未设置部门' }}</p>

            <div class="contact-actions">
              <el-button type="primary" icon="el-icon-phone" @click="startVoiceCall">语音通话</el-button>
              <el-button type="success" icon="el-icon-video-camera" @click="startVideoCall">视频通话</el-button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 聊天输入区 -->
    <div class="chat-input-area">
      <!-- 回复引用显示 -->
      <div class="reply-preview" v-if="replyingTo">
        <div class="reply-preview-content">
          <span class="reply-label">回复 {{ getUserName(replyingTo.senderId) }}：</span>
          <span class="reply-text">{{ truncateText(replyingTo.content, 50) }}</span>
        </div>
        <el-button type="text" icon="el-icon-close" @click="cancelReply" />
      </div>

      <!-- 输入工具栏 -->
      <div class="input-toolbar">
        <el-button-group>
          <el-button type="text" icon="el-icon-picture" @click="showEmojiPicker = !showEmojiPicker" />
          <el-button type="text" icon="el-icon-folder-add" @click="triggerFileUpload" />
          <el-button type="text" icon="el-icon-user" @click="showMentionList" v-if="isGroup" />
          <el-button type="text" icon="el-icon-s-grid" @click="toggleSidePanel" />
        </el-button-group>
      </div>

      <!-- 文本输入框 -->
      <div class="text-input-wrapper">
        <el-input
            ref="messageInputRef"
            v-model="inputMessage"
            type="textarea"
            :rows="3"
            :maxlength="1000"
            placeholder="输入消息..."
            @keydown.enter.exact.prevent="handleInputEnter"
            @keydown.enter.shift.exact="inputMessage += '\n'"
            @paste="handlePaste"
        />

        <!-- Emoji选择器 -->
        <div class="emoji-picker" v-show="showEmojiPicker">
          <div
              v-for="emoji in commonEmojis"
              :key="emoji"
              class="emoji-item"
              @click="insertEmoji(emoji)"
          >
            {{ emoji }}
          </div>
        </div>
      </div>

      <!-- 发送按钮 -->
      <div class="send-button-wrapper">
        <el-button
            type="primary"
            :disabled="!canSendMessage"
            @click="sendMessage"
            :loading="sending"
        >
          {{ sending ? '发送中...' : '发送' }}
        </el-button>
      </div>
    </div>

    <!-- 文件上传输入 -->
    <input
        type="file"
        ref="fileInputRef"
        style="display: none"
        @change="handleFileUpload"
        multiple
    />
  </div>
</template>

<script setup>
import { ref, computed, nextTick, onMounted, onUnmounted, watch } from 'vue'
import { useUserStore } from '@/stores/userStore'
import { useChatStore } from '@/stores/chatStore'
import { chatApi } from '@/api/chat'
import { userApi } from '@/api/user'
import webSocketService from '@/utils/websocket'
import {
  Document,
  Check,
  CircleCheck,
  Picture,
  VideoCamera,
  Phone,
  User,
  More,
  Close,
  Delete
} from '@element-plus/icons-vue'
import { ElMessageBox, ElMessage } from 'element-plus'

const props = defineProps({
  session: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['send-message', 'group-deleted'])

// Store 和用户信息
const userStore = useUserStore()
const currentUserId = computed(() => userStore.userInfo?.id)
const currentUserName = computed(() => userStore.userInfo?.nickName || userStore.userInfo?.username)

// 响应式状态
const messages = ref([])
const inputMessage = ref('')
const sending = ref(false)
const showSidePanel = ref(true)
const showEmojiPicker = ref(false)
const replyingTo = ref(null)
const hoverMessageId = ref(null)
const loadingHistory = ref(false)
const hasMoreHistory = ref(true)

// Refs
const messageAreaRef = ref(null)
const messageInputRef = ref(null)
const fileInputRef = ref(null)

// 计算属性
const isGroup = computed(() => props.session.type === 'group')
const sessionName = computed(() => props.session.name || '未知会话')
const sessionAvatar = computed(() => props.session.avatar || '')
const isGroupCreator = computed(() => {
  console.log('isGroupCreator 计算属性被调用')
  console.log('session:', props.session)
  console.log('session.creatorId:', props.session.creatorId)
  console.log('currentUserId.value:', currentUserId.value)
  const result = isGroup.value && Number(props.session.creatorId) === currentUserId.value
  console.log('isGroupCreator 结果:', result)
  return result
})

// 群组相关
const groupMembers = ref([])
const groupMemberCount = computed(() => groupMembers.value.length)
const onlineCount = computed(() => groupMembers.value.filter(m => isOnline(m.id)).length)

// 用户信息缓存
const userInfoCache = ref(new Map())

// 加载用户信息
async function loadUserInfo(userId) {
  if (userInfoCache.value.has(userId)) {
    return userInfoCache.value.get(userId)
  }
  
  try {
    const userInfo = await userApi.getDetail(userId)
    userInfoCache.value.set(userId, userInfo)
    return userInfo
  } catch (error) {
    console.error('加载用户信息失败:', error)
    return null
  }
}

// 预加载群成员信息
async function preloadGroupMembersInfo() {
  if (isGroup.value) {
    for (const member of groupMembers.value) {
      await loadUserInfo(member.id)
    }
  }
}

// 消息分组（按日期）
const groupedMessages = computed(() => {
  const groups = []
  let currentGroup = null
  let lastDate = null

  messages.value.forEach((message, index) => {
    const messageDate = new Date(message.createTime).toDateString()

    // 如果是第一条消息或日期变化，创建新分组
    if (!lastDate || messageDate !== lastDate) {
      currentGroup = {
        date: messageDate,
        showDate: true,
        messages: []
      }
      groups.push(currentGroup)
      lastDate = messageDate
    } else {
      // 同一天的消息，但可以检查是否需要显示时间分隔（如果间隔较大）
      const prevMessage = messages.value[index - 1]
      if (prevMessage) {
        const timeDiff = new Date(message.createTime) - new Date(prevMessage.createTime)
        // 如果消息间隔超过30分钟，显示时间
        if (timeDiff > 30 * 60 * 1000) {
          currentGroup.showDate = true
        }
      }
    }

    currentGroup.messages.push(message)
  })

  return groups
})

const canSendMessage = computed(() => {
  return inputMessage.value.trim().length > 0 && !sending.value
})

// 常用表情
const commonEmojis = ref(['😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣', '😊', '😇', '🙂', '🙃', '😉', '😌', '😍', '🥰', '😘', '😗', '😙', '😚', '😋', '😛', '😝', '😜', '🤪', '🤨', '🧐', '🤓', '😎', '🥳'])

// 生命周期
onMounted(async () => {
  await loadInitialData()
  setupWebSocketListeners()
  scrollToBottom()

  // 聚焦输入框
  nextTick(() => {
    messageInputRef.value?.focus()
  })
})

onUnmounted(() => {
  // 清理WebSocket监听
  webSocketService.off('chat', handleIncomingMessage)
  webSocketService.off('group_chat', handleIncomingMessage)
})

// 初始化加载
async function loadInitialData() {
  try {
    if (isGroup.value) {
      // 加载群成员
      const membersResponse = await chatApi.getGroupMembers(props.session.id)
      groupMembers.value = membersResponse || []

      // 预加载群成员信息
      await preloadGroupMembersInfo()

      // 加载群聊历史
      const historyResponse = await chatApi.getGroupHistory(props.session.id, 50)
      messages.value = historyResponse || []
    } else {
      // 加载单聊历史
      const historyResponse = await chatApi.getPrivateHistory(
          currentUserId.value,
          props.session.id,
          50
      )
      messages.value = historyResponse || []
      
      // 加载对方用户信息
      await loadUserInfo(props.session.id)
    }
  } catch (error) {
    console.error('加载聊天数据失败:', error)
  }
}

// 设置WebSocket监听
function setupWebSocketListeners() {
  webSocketService.on('chat', handleIncomingMessage)
  webSocketService.on('group_chat', handleIncomingMessage)
  webSocketService.on('ack', handleMessageAck)
}

// 处理收到的消息
function handleIncomingMessage(messageData) {
  // 检查消息是否属于当前会话
  const isCurrentSession = isGroup.value
      ? messageData.receiverId === props.session.id
      : (messageData.senderId === props.session.id || messageData.receiverId === props.session.id)

  if (isCurrentSession) {
    // 添加到消息列表
    messages.value.push({
      id: messageData.messageId || Date.now(),
      senderId: messageData.senderId,
      receiverId: messageData.receiverId,
      content: messageData.content,
      contentType: messageData.contentType || 0,
      createTime: new Date(messageData.timestamp || Date.now()),
      status: messageData.senderId === currentUserId.value ? 1 : 0
    })

    // 滚动到底部
    nextTick(() => {
      scrollToBottom()
    })

    // 如果是对方的消息，标记为已读
    if (messageData.senderId !== currentUserId.value) {
      markMessagesAsRead(messageData.senderId)
    }
  }
}

// 发送消息
async function sendMessage() {
  if (!canSendMessage.value) return

  const content = inputMessage.value.trim()
  if (!content) return

  sending.value = true

  try {
    const messageData = {
      senderId: currentUserId.value,
      receiverId: props.session.id,
      content: content,
      contentType: 0, // 文本消息
      replyTo: replyingTo.value ? replyingTo.value.id : null
    }

    // 通过WebSocket发送
    const messageType = isGroup.value ? 'group_chat' : 'chat'
    const sent = webSocketService.send(messageType, messageData)

    if (sent) {
      // 本地立即显示（乐观更新）
      const tempMessage = {
        id: `temp_${Date.now()}`,
        senderId: currentUserId.value,
        receiverId: props.session.id,
        content: content,
        contentType: 0,
        createTime: new Date(),
        status: 0, // 发送中
        replyTo: replyingTo.value
      }

      messages.value.push(tempMessage)
      inputMessage.value = ''
      replyingTo.value = null
      showEmojiPicker.value = false

      // 滚动到底部
      nextTick(() => {
        scrollToBottom()
        messageInputRef.value?.focus()
      })
    }
  } catch (error) {
    console.error('发送消息失败:', error)
  } finally {
    sending.value = false
  }
}

// 处理输入框回车
function handleInputEnter() {
  if (!sending.value && inputMessage.value.trim()) {
    sendMessage()
  }
}

// 处理消息确认
function handleMessageAck(ackData) {
  // 更新本地消息状态
  const messageIndex = messages.value.findIndex(m =>
      m.id === ackData.messageId || m.id.toString().includes('temp_')
  )

  if (messageIndex !== -1) {
    messages.value[messageIndex].status = 1 // 已发送
    if (ackData.messageId) {
      messages.value[messageIndex].id = ackData.messageId
    }
  }
}

// 标记消息为已读
async function markMessagesAsRead(senderId) {
  try {
    await chatApi.markAsRead(currentUserId.value, senderId)
  } catch (error) {
    console.error('标记已读失败:', error)
  }
}

// 插入表情
function insertEmoji(emoji) {
  const textarea = messageInputRef.value?.textarea
  if (textarea) {
    const start = textarea.selectionStart
    const end = textarea.selectionEnd
    inputMessage.value =
        inputMessage.value.substring(0, start) +
        emoji +
        inputMessage.value.substring(end)

    // 移动光标
    nextTick(() => {
      textarea.selectionStart = textarea.selectionEnd = start + emoji.length
      textarea.focus()
    })
  }
}

// 回复消息
function replyToMessage(message) {
  replyingTo.value = message
  messageInputRef.value?.focus()
}

// 取消回复
function cancelReply() {
  replyingTo.value = null
}

// 触发文件上传
function triggerFileUpload() {
  fileInputRef.value?.click()
}

// 处理文件上传
async function handleFileUpload(event) {
  const files = event.target.files
  if (!files.length) return

  // 这里可以实现文件上传逻辑
  for (const file of files) {
    // 创建文件消息
    const messageData = {
      senderId: currentUserId.value,
      receiverId: props.session.id,
      content: file.name,
      contentType: 2, // 文件消息
      // 注意：不要直接发送file对象，因为WebSocket无法发送二进制数据
      // 应该先上传文件，然后发送文件URL
    }

    // 发送文件消息
    const messageType = isGroup.value ? 'group_chat' : 'chat'
    webSocketService.send(messageType, messageData)
  }

  // 清空文件输入
  event.target.value = ''
}

// 滚动到底部
function scrollToBottom() {
  if (messageAreaRef.value) {
    messageAreaRef.value.scrollTop = messageAreaRef.value.scrollHeight
  }
}

// 加载更多历史消息
async function loadMoreHistory() {
  if (loadingHistory.value) return

  loadingHistory.value = true
  try {
    const oldestMessage = messages.value[0]
    if (!oldestMessage) {
      hasMoreHistory.value = false
      return
    }

    // 这里可以根据你的API设计加载更早的消息
    // 示例：加载比 oldestMessage.createTime 更早的消息
    console.log('加载更多历史消息...')

    // 模拟加载
    await new Promise(resolve => setTimeout(resolve, 500))

    // 实际项目中应该调用API并合并结果
    // const response = await chatApi.getHistory(...)
    // messages.value = [...response.data, ...messages.value]

  } catch (error) {
    console.error('加载历史消息失败:', error)
  } finally {
    loadingHistory.value = false
  }
}

// 切换侧边栏
function toggleSidePanel() {
  showSidePanel.value = !showSidePanel.value
}

// 格式化时间
function formatMessageTime(time) {
  const date = new Date(time)
  return date.toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit'
  })
}

function formatMessageDate(dateStr) {
  const date = new Date(dateStr)
  const today = new Date()
  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)

  if (date.toDateString() === today.toDateString()) {
    return '今天'
  } else if (date.toDateString() === yesterday.toDateString()) {
    return '昨天'
  } else {
    return date.toLocaleDateString('zh-CN', {
      month: 'long',
      day: 'numeric'
    })
  }
}

// 处理 @ 提及
function parseMentions(text) {
  const parts = []
  const mentionRegex = /@(\w+)/g
  let lastIndex = 0
  let match

  while ((match = mentionRegex.exec(text)) !== null) {
    // 添加普通文本
    if (match.index > lastIndex) {
      parts.push({
        type: 'text',
        text: text.substring(lastIndex, match.index)
      })
    }

    // 添加提及
    const username = match[1]
    parts.push({
      type: 'mention',
      text: match[0],
      userId: getUserIdByUsername(username) // 需要实现这个函数
    })

    lastIndex = match.index + match[0].length
  }

  // 添加剩余文本
  if (lastIndex < text.length) {
    parts.push({
      type: 'text',
      text: text.substring(lastIndex)
    })
  }

  return parts
}

// 工具函数
function truncateText(text, maxLength) {
  if (text.length <= maxLength) return text
  return text.substring(0, maxLength) + '...'
}

function getFileName(filePath) {
  return filePath.split('/').pop() || '未知文件'
}

function getFileSize(filePath) {
  // 这里应该从文件信息中获取大小
  return '1.5MB'
}

function downloadFile(filePath) {
  // 实现文件下载
  console.log('下载文件:', filePath)
}

function isOnline(userId) {
  const chatStore = useChatStore()
  return chatStore.isUserOnline(userId)
}

function getUserAvatar(userId) {
  const userInfo = userInfoCache.value.get(userId)
  return userInfo?.avatar || ''
}

function getUserName(userId) {
  if (userId === currentUserId.value) return '我'
  const userInfo = userInfoCache.value.get(userId)
  return userInfo?.nickName || userInfo?.username || '用户' + userId
}

async function getUserIdByUsername(username) {
  try {
    // 通过搜索用户API获取用户ID
    const users = await chatApi.searchUsers(currentUserId.value, username)
    const user = users.find(u => u.name.includes(username))
    return user?.id || null
  } catch (error) {
    console.error('根据用户名获取用户ID失败:', error)
    return null
  }
}

function getReplySenderName(replyTo) {
  if (!replyTo) return ''
  return replyTo.senderId === currentUserId.value ? '我' : getUserName(replyTo.senderId)
}

function getReplyContent(replyTo) {
  if (!replyTo) return ''
  return replyTo.content || ''
}

// 事件处理
function handleHeaderCommand(command) {
  switch (command) {
    case 'search':
      console.log('查找聊天记录')
      break
    case 'members':
      console.log('查看群成员')
      break
    case 'info':
      console.log('聊天信息')
      break
    case 'clear':
      if (confirm('确定要清空聊天记录吗？')) {
        messages.value = []
      }
      break
  }
}

function handleMentionClick(userId) {
  console.log('点击提及用户:', userId)
}

function likeMessage(message) {
  console.log('点赞消息:', message.id)
}

function showMessageMenu(message) {
  console.log('显示消息菜单:', message.id)
}

function startVoiceCall() {
  console.log('开始语音通话')
}

function startVideoCall() {
  console.log('开始视频通话')
}

function showMemberInfo(member) {
  console.log('显示成员信息:', member)
}

function handlePaste(event) {
  // 处理粘贴事件，可以检查粘贴的内容
  console.log('粘贴内容:', event.clipboardData.getData('text'))
}

// 处理删除群聊
async function handleDeleteGroup() {
  console.log('=== 开始删除群聊流程 ===')
  console.log('删除群聊按钮点击')
  console.log('当前会话:', props.session)
  console.log('当前用户ID:', currentUserId.value)
  console.log('是否是群主:', isGroupCreator.value)
  
  try {
    console.log('显示确认对话框')
    await ElMessageBox.confirm(
      '确定要删除这个群聊吗？删除后将无法恢复。',
      '删除群聊',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    // 用户点击了确定
    console.log('用户确认删除群聊:', props.session.id)
    const chatStore = useChatStore()
    console.log('获取 chatStore 实例:', chatStore)
    console.log('调用 chatStore.deleteGroup 方法')
    const success = await chatStore.deleteGroup(props.session.id)
    console.log('删除群聊结果:', success)
    if (success) {
      console.log('删除群聊成功，触发父组件更新')
      ElMessage.success('群聊删除成功')
      // 触发父组件更新
      emit('group-deleted', props.session.id)
    } else {
      console.log('删除群聊失败')
      ElMessage.error('删除群聊失败，请重试')
    }
  } catch (error) {
    // 用户取消删除
    if (error === 'cancel') {
      console.log('用户取消删除操作')
    } else {
      console.error('删除群聊失败:', error)
      ElMessage.error('删除群聊失败，请重试')
    }
  }
  console.log('=== 删除群聊流程结束 ===')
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
</script>

<style scoped>
.chat-session-container {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #f0f2f5;
}

.chat-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 20px;
  background: white;
  border-bottom: 1px solid #e4e7ed;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.session-info {
  display: flex;
  flex-direction: column;
}

.session-title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.session-status {
  margin: 2px 0 0 0;
  font-size: 12px;
  color: #909399;
}

.online-dot {
  color: #67c23a;
}

.header-right {
  display: flex;
  gap: 8px;
}

.chat-main {
  display: flex;
  flex: 1;
  overflow: hidden;
}

.message-area {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
  background: #f0f2f5;
}

.load-more {
  text-align: center;
  padding: 10px;
  margin-bottom: 10px;
}

.message-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.time-divider {
  text-align: center;
  margin: 20px 0;
  position: relative;
}

.time-divider span {
  background: #e0e0e0;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  color: #909399;
}

.message-item {
  display: flex;
  margin-bottom: 16px;
  position: relative;
}

.message-item.is-mine {
  flex-direction: row-reverse;
}

.message-avatar {
  margin: 0 12px;
  flex-shrink: 0;
}

.message-content-wrapper {
  max-width: 60%;
}

.is-mine .message-content-wrapper {
  align-items: flex-end;
}

.message-reply {
  background: #f5f5f5;
  border-left: 3px solid #409eff;
  padding: 6px 10px;
  margin-bottom: 6px;
  border-radius: 4px;
  font-size: 12px;
  color: #606266;
}

.reply-content {
  display: flex;
  gap: 4px;
}

.reply-name {
  font-weight: 500;
  color: #409eff;
}

.reply-text {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.message-bubble {
  position: relative;
  padding: 10px 14px;
  border-radius: 12px;
  background: white;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
  max-width: 100%;
}

.is-mine .message-bubble {
  background: #95ec69;
  border-bottom-right-radius: 4px;
}

.is-others .message-bubble {
  border-bottom-left-radius: 4px;
}

.sender-name {
  font-size: 12px;
  color: #606266;
  margin-bottom: 4px;
  font-weight: 500;
}

.message-text {
  font-size: 14px;
  line-height: 1.5;
  color: #303133;
  word-wrap: break-word;
  white-space: pre-wrap;
}

.mention-text {
  color: #409eff;
  font-weight: 500;
  cursor: pointer;
}

.mention-text.me-mention {
  color: #ff6b6b;
  background: rgba(255, 107, 107, 0.1);
  padding: 0 2px;
  border-radius: 2px;
}

.message-image {
  max-width: 300px;
}

.chat-image {
  width: 100%;
  height: auto;
  border-radius: 8px;
  cursor: pointer;
}

.message-file {
  background: white;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  padding: 12px;
}

.file-item {
  display: flex;
  align-items: center;
  gap: 12px;
}

.file-icon {
  font-size: 24px;
  color: #409eff;
}

.file-info {
  flex: 1;
}

.file-name {
  font-weight: 500;
  margin-bottom: 4px;
}

.file-size {
  font-size: 12px;
  color: #909399;
}

.message-actions {
  position: absolute;
  right: -40px;
  top: 50%;
  transform: translateY(-50%);
  opacity: 0;
  transition: opacity 0.2s;
}

.message-item:hover .message-actions {
  opacity: 1;
}

.message-meta {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 4px;
  margin-top: 4px;
}

.message-time {
  font-size: 11px;
  color: #909399;
}

.message-status {
  font-size: 12px;
  color: #c0c4cc;
}

.message-status.read-status {
  color: #409eff;
}

.message-status-indicator {
  margin-left: 8px;
  display: flex;
  align-items: center;
  color: #409eff;
}

.side-panel {
  width: 280px;
  background: white;
  border-left: 1px solid #e4e7ed;
  display: flex;
  flex-direction: column;
  transition: width 0.3s;
}

.side-panel.collapsed {
  width: 0;
  overflow: hidden;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border-bottom: 1px solid #e4e7ed;
}

.panel-header h4 {
  margin: 0;
  color: #303133;
}

.panel-content {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
}

.panel-actions {
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid #e4e7ed;
}

.panel-actions .el-button {
  width: 100%;
}

.member-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.member-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px;
  border-radius: 8px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.member-item:hover {
  background-color: #f5f7fa;
}

.member-info {
  flex: 1;
}

.member-name {
  font-weight: 500;
  margin-bottom: 2px;
}

.member-dept {
  font-size: 12px;
  color: #909399;
}

.contact-info {
  text-align: center;
}

.contact-avatar {
  margin-bottom: 16px;
}

.contact-dept {
  color: #909399;
  margin-bottom: 20px;
}

.contact-actions {
  display: flex;
  gap: 8px;
  justify-content: center;
}

.chat-input-area {
  background: white;
  border-top: 1px solid #e4e7ed;
  padding: 16px;
}

.reply-preview {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #f5f7fa;
  padding: 8px 12px;
  border-radius: 6px;
  margin-bottom: 12px;
  border-left: 3px solid #409eff;
}

.reply-preview-content {
  flex: 1;
  overflow: hidden;
}

.reply-label {
  font-size: 12px;
  color: #409eff;
  font-weight: 500;
}

.reply-text {
  font-size: 12px;
  color: #606266;
  margin-left: 4px;
}

.input-toolbar {
  margin-bottom: 12px;
}

.text-input-wrapper {
  position: relative;
}

.emoji-picker {
  position: absolute;
  bottom: 100%;
  left: 0;
  background: white;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  padding: 8px;
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 4px;
  max-width: 240px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  z-index: 1000;
  margin-bottom: 8px;
}

.emoji-item {
  padding: 4px;
  text-align: center;
  cursor: pointer;
  border-radius: 4px;
  font-size: 18px;
  transition: background-color 0.2s;
}

.emoji-item:hover {
  background-color: #f5f7fa;
}

.send-button-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 12px;
}

/* 滚动条样式 */
.message-area::-webkit-scrollbar,
.panel-content::-webkit-scrollbar {
  width: 6px;
}

.message-area::-webkit-scrollbar-track,
.panel-content::-webkit-scrollbar-track {
  background: #f1f1f1;
}

.message-area::-webkit-scrollbar-thumb,
.panel-content::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

.message-area::-webkit-scrollbar-thumb:hover,
.panel-content::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}
</style>