<template>
  <div class="ai-assistant">
    <!-- 头部 -->
    <div class="ai-header">
      <div class="ai-title">
        <div class="ai-logo">
          <div class="logo-icon">
            <i class="el-icon-chat-dot-round"></i>
          </div>
          <div class="logo-text">
            <h3>HR智能助手</h3>
            <p class="ai-subtitle">Enterprise AI Assistant</p>
          </div>
        </div>
      </div>
      <el-button 
        type="text" 
        icon="Close" 
        @click="$emit('close')" 
        class="close-btn"
      />
    </div>
    
    <!-- 聊天内容区 -->
    <div class="ai-body" ref="chatBody">
      <div class="message-list">
        <!-- 欢迎消息 -->
        <div v-if="messages.length === 1 && !messages[0].isUser" class="welcome-message">
          <div class="welcome-content">
            <div class="welcome-icon">
              <i class="el-icon-data-analysis"></i>
            </div>
            <div class="welcome-text">
              <h4>您好，欢迎使用HR智能助手</h4>
              <p>我是您的企业级智能助手，可以帮助您处理以下任务：</p>
              <ul>
                <li>查询用户信息和部门数据</li>
                <li>获取文件共享和聊天记录</li>
                <li>提供系统操作指导和帮助</li>
              </ul>
              <p>请选择查询类型并输入您的问题。</p>
            </div>
          </div>
        </div>
        
        <!-- 普通消息 -->
        <div 
          v-for="(message, index) in messages" 
          :key="index"
          v-show="!(messages.length === 1 && !messages[0].isUser)"
          :class="['message-item', message.isUser ? 'user-message' : 'ai-message']"
        >
          <div class="message-avatar">
            <div class="avatar" :class="message.isUser ? 'user-avatar' : 'ai-avatar'">
              <i :class="message.isUser ? 'el-icon-user' : 'el-icon-chat-dot-round'"></i>
            </div>
          </div>
          <div class="message-content">
            <div class="message-bubble">
              <div class="message-text">{{ message.content }}</div>
              <div class="message-meta">
                <span class="message-time">{{ message.time }}</span>
                <span v-if="message.isUser" class="message-status">
                  <i class="el-icon-check"></i>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 输入区 -->
    <div class="ai-footer">
      <div class="query-type-container">
        <el-select v-model="queryType" class="query-type-select">
          <el-option label="通用查询" value="general" />
          <el-option label="用户查询" value="user" />
          <el-option label="部门查询" value="dept" />
          <el-option label="文件查询" value="file" />
          <el-option label="聊天查询" value="chat" />
        </el-select>
      </div>
      <div class="input-container">
        <el-input
          v-model="inputMessage"
          placeholder="请输入您的问题..."
          @keyup.enter="sendMessage"
          class="message-input"
          :disabled="loading"
        >
          <template #prefix>
            <div class="input-prefix">
              <i class="el-icon-chat-line-round"></i>
            </div>
          </template>
          <template #append>
            <el-button 
              type="primary" 
              @click="sendMessage" 
              :loading="loading"
              :disabled="!inputMessage.trim()"
              class="send-button"
            >
              <i class="el-icon-send"></i>
            </el-button>
          </template>
        </el-input>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick, watch } from 'vue'
import aiApi from '@/api/ai'

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['close'])

const messages = ref([])
const inputMessage = ref('')
const queryType = ref('general')
const loading = ref(false)
const chatBody = ref(null)

// 滚动到底部
function scrollToBottom() {
  nextTick(() => {
    if (chatBody.value) {
      chatBody.value.scrollTop = chatBody.value.scrollHeight
    }
  })
}

// 发送消息
async function sendMessage() {
  if (!inputMessage.value.trim() || loading.value) return
  
  const message = inputMessage.value.trim()
  inputMessage.value = ''
  
  // 添加用户消息
  messages.value.push({
    content: message,
    isUser: true,
    time: new Date().toLocaleTimeString()
  })
  
  scrollToBottom()
  
  loading.value = true
  try {
    // 发送查询请求
    console.log('发送AI查询:', { query: message, queryType: queryType.value })
    const response = await aiApi.sendQuery({
      query: message,
      queryType: queryType.value
    })
    
    console.log('AI查询响应:', response)
    console.log('响应类型:', typeof response)
    
    if (response) {
      // 检查响应结构
      if (response.data) {
        console.log('响应包含data字段:', response.data)
        // 添加AI回复
        messages.value.push({
          content: response.data.answer || response.answer || '抱歉，AI助手暂时无法回答您的问题，请稍后再试。',
          isUser: false,
          time: new Date().toLocaleTimeString()
        })
      } else {
        console.log('响应不包含data字段')
        // 添加AI回复
        messages.value.push({
          content: response.answer || '抱歉，AI助手暂时无法回答您的问题，请稍后再试。',
          isUser: false,
          time: new Date().toLocaleTimeString()
        })
      }
    } else {
      // 添加错误消息
      messages.value.push({
        content: '抱歉，AI助手暂时无法回答您的问题，请稍后再试。',
        isUser: false,
        time: new Date().toLocaleTimeString()
      })
    }
  } catch (error) {
    console.error('AI查询失败:', error)
    console.error('错误详情:', error.message)
    // 添加错误消息
    messages.value.push({
      content: '抱歉，AI助手暂时无法回答您的问题，请稍后再试。',
      isUser: false,
      time: new Date().toLocaleTimeString()
    })
  } finally {
    loading.value = false
    scrollToBottom()
  }
}

// 初始化
onMounted(() => {
  if (props.visible) {
    // 添加欢迎消息
    messages.value = [{
      content: '你好！我是HR系统的AI助手，有什么可以帮您的吗？',
      isUser: false,
      time: new Date().toLocaleTimeString()
    }]
  }
})

// 监听visible变化
watch(() => props.visible, (newValue) => {
  if (newValue) {
    // 添加欢迎消息
    messages.value = [{
      content: '你好！我是HR系统的AI助手，有什么可以帮您的吗？',
      isUser: false,
      time: new Date().toLocaleTimeString()
    }]
  }
})
</script>

<style scoped>
.ai-assistant {
  width: 450px;
  height: 550px;
  background: #ffffff;
  border-radius: 16px;
  box-shadow: 0 12px 48px rgba(0, 0, 0, 0.15);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  animation: slideIn 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  border: 1px solid #e8e8e8;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.ai-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px 28px;
  border-bottom: 1px solid #f0f0f0;
  background: linear-gradient(135deg, #1a365d 0%, #2c5282 100%);
  color: white;
}

.ai-logo {
  display: flex;
  align-items: center;
  gap: 16px;
}

.logo-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.15);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  transition: all 0.3s ease;
}

.logo-icon:hover {
  background: rgba(255, 255, 255, 0.25);
  transform: scale(1.05);
}

.logo-text h3 {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

.ai-subtitle {
  margin: 4px 0 0 0;
  font-size: 12px;
  opacity: 0.8;
  font-weight: 400;
  letter-spacing: 0.5px;
}

.close-btn {
  color: rgba(255, 255, 255, 0.8);
  transition: all 0.3s ease;
  padding: 8px;
  border-radius: 8px;
}

.close-btn:hover {
  color: white;
  background: rgba(255, 255, 255, 0.1);
  transform: rotate(90deg);
}

.ai-body {
  flex: 1;
  padding: 28px;
  overflow-y: auto;
  background: #fafafa;
}

.message-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* 欢迎消息 */
.welcome-message {
  margin-bottom: 24px;
}

.welcome-content {
  display: flex;
  gap: 16px;
  background: white;
  padding: 24px;
  border-radius: 16px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  animation: fadeIn 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  border: 1px solid #e8e8e8;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(15px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.welcome-icon {
  width: 56px;
  height: 56px;
  border-radius: 16px;
  background: linear-gradient(135deg, #3182ce 0%, #4299e1 100%);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  flex-shrink: 0;
  box-shadow: 0 4px 12px rgba(49, 130, 206, 0.3);
}

.welcome-text h4 {
  margin: 0 0 12px 0;
  color: #1a202c;
  font-size: 18px;
  font-weight: 600;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

.welcome-text p {
  margin: 8px 0;
  color: #4a5568;
  font-size: 14px;
  line-height: 1.5;
}

.welcome-text ul {
  margin: 12px 0;
  padding-left: 20px;
  color: #4a5568;
  font-size: 14px;
  line-height: 1.6;
}

.welcome-text li {
  margin: 4px 0;
}

/* 普通消息 */
.message-item {
  display: flex;
  gap: 16px;
  max-width: 85%;
  animation: messageSlideIn 0.4s ease-out;
}

@keyframes messageSlideIn {
  from {
    opacity: 0;
    transform: translateX(-15px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

.user-message {
  align-self: flex-end;
  flex-direction: row-reverse;
  animation: messageSlideIn 0.4s ease-out;
}

.user-message {
  animation-delay: 0.1s;
}

.ai-message {
  align-self: flex-start;
}

.message-avatar {
  flex-shrink: 0;
}

.avatar {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  transition: all 0.3s ease;
}

.user-avatar {
  background: #2c5282;
  color: white;
  box-shadow: 0 2px 8px rgba(44, 82, 130, 0.3);
}

.ai-avatar {
  background: #3182ce;
  color: white;
  box-shadow: 0 2px 8px rgba(49, 130, 206, 0.3);
}

.message-content {
  flex: 1;
}

.message-bubble {
  padding: 16px 20px;
  border-radius: 18px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  position: relative;
  transition: all 0.3s ease;
}

.message-bubble:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
}

.ai-message .message-bubble {
  background: white;
  border-bottom-left-radius: 6px;
  border: 1px solid #e8e8e8;
}

.user-message .message-bubble {
  background: #2c5282;
  color: white;
  border-bottom-right-radius: 6px;
}

.message-text {
  font-size: 15px;
  line-height: 1.6;
  margin-bottom: 8px;
  word-wrap: break-word;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

.message-meta {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
}

.message-time {
  font-size: 12px;
  color: #718096;
}

.user-message .message-time {
  color: rgba(255, 255, 255, 0.7);
}

.message-status {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.7);
}

.ai-footer {
  padding: 24px 28px;
  border-top: 1px solid #f0f0f0;
  background: white;
}

.query-type-container {
  margin-bottom: 16px;
}

.query-type-select {
  width: 100%;
  border-radius: 10px;
  border: 1px solid #e2e8f0;
  transition: all 0.3s ease;
}

.query-type-select:hover {
  border-color: #cbd5e0;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.input-container {
  position: relative;
}

.message-input {
  width: 100%;
  border-radius: 28px;
  border: 1px solid #e2e8f0;
  padding: 12px 20px;
  transition: all 0.3s ease;
  font-size: 14px;
}

.message-input:hover {
  border-color: #cbd5e0;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.message-input:focus {
  border-color: #3182ce;
  box-shadow: 0 0 0 3px rgba(49, 130, 206, 0.1);
}

.input-prefix {
  color: #718096;
  margin-right: 8px;
}

.send-button {
  border-radius: 50%;
  width: 40px;
  height: 40px;
  min-width: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  background: #2c5282;
  border: none;
}

.send-button:hover {
  background: #1a365d;
  transform: scale(1.05);
  box-shadow: 0 4px 12px rgba(44, 82, 130, 0.4);
}

.send-button:disabled {
  background: #a0aec0;
  box-shadow: none;
  transform: none;
}

/* 滚动条样式 */
.ai-body::-webkit-scrollbar {
  width: 8px;
}

.ai-body::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 4px;
}

.ai-body::-webkit-scrollbar-thumb {
  background: #cbd5e0;
  border-radius: 4px;
  transition: background 0.3s ease;
}

.ai-body::-webkit-scrollbar-thumb:hover {
  background: #a0aec0;
}

/* 响应式设计 */
@media (max-width: 576px) {
  .ai-assistant {
    width: 95vw;
    height: 85vh;
  }
  
  .ai-header {
    padding: 20px 24px;
  }
  
  .ai-body {
    padding: 20px;
  }
  
  .ai-footer {
    padding: 20px 24px;
  }
  
  .message-item {
    max-width: 90%;
  }
  
  .welcome-content {
    padding: 20px;
  }
}
</style>
