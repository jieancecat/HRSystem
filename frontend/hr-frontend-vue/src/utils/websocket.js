import { ElNotification } from 'element-plus'
import { useUserStore } from '@/stores/userStore'

class WebSocketService {
    constructor() {
        this.ws = null
        this.reconnectAttempts = 0
        this.maxReconnectAttempts = 5
        this.reconnectDelay = 3000
        this.messageHandlers = new Map()
        this.userStore = useUserStore()
    }

    // 连接WebSocket
    connect() {
        if (this.ws && this.ws.readyState === WebSocket.OPEN) {
            console.log('WebSocket 已连接')
            return
        }

        const token = this.userStore.token
        if (!token) {
            console.error('无法连接 WebSocket: 用户未登录')
            return
        }

        const wsUrl = `ws://localhost:8080/api/ws/chat?token=${encodeURIComponent(token)}`
        console.log('尝试连接 WebSocket:', wsUrl)

        this.ws = new WebSocket(wsUrl)

        this.ws.onopen = () => {
            console.log('WebSocket 连接成功')
            this.reconnectAttempts = 0
            this.notifyHandlers('connection', { connected: true })
        }

        this.ws.onmessage = (event) => {
            try {
                const message = JSON.parse(event.data)
                this.notifyHandlers(message.type, message)
            } catch (error) {
                console.error('解析 WebSocket 消息失败:', error)
            }
        }

        this.ws.onclose = (event) => {
            console.log(`WebSocket 连接关闭，代码: ${event.code}`)
            this.notifyHandlers('connection', { connected: false })
            this.attemptReconnect()
        }

        this.ws.onerror = (error) => {
            console.error('WebSocket 错误:', error)
            ElNotification({
                title: '连接错误',
                message: '实时通信连接出现异常',
                type: 'error'
            })
        }
    }

    // 发送消息
    send(messageType, data) {
        if (this.ws && this.ws.readyState === WebSocket.OPEN) {
            const message = {
                type: messageType,
                ...data,
                timestamp: Date.now()
            }
            this.ws.send(JSON.stringify(message))
            return true
        } else {
            console.warn('WebSocket 未连接，消息发送失败')
            return false
        }
    }

    // 断开连接
    disconnect() {
        if (this.ws) {
            this.ws.close()
            this.ws = null
        }
        this.messageHandlers.clear()
    }

    // 注册消息处理器
    on(messageType, handler) {
        if (!this.messageHandlers.has(messageType)) {
            this.messageHandlers.set(messageType, [])
        }
        this.messageHandlers.get(messageType).push(handler)
    }

    // 移除消息处理器
    off(messageType, handler) {
        const handlers = this.messageHandlers.get(messageType)
        if (handlers) {
            const index = handlers.indexOf(handler)
            if (index > -1) {
                handlers.splice(index, 1)
            }
        }
    }

    // 通知所有处理器
    notifyHandlers(messageType, data) {
        const handlers = this.messageHandlers.get(messageType)
        if (handlers) {
            handlers.forEach(handler => handler(data))
        }
    }

    // 尝试重连
    attemptReconnect() {
        if (this.reconnectAttempts >= this.maxReconnectAttempts) {
            console.log('达到最大重连次数，停止重连')
            return
        }

        this.reconnectAttempts++
        const delay = this.reconnectDelay * Math.pow(1.5, this.reconnectAttempts - 1)

        console.log(`将在 ${delay}ms 后尝试第 ${this.reconnectAttempts} 次重连`)
        setTimeout(() => {
            if (!this.ws || this.ws.readyState === WebSocket.CLOSED) {
                this.connect()
            }
        }, delay)
    }
}

// 创建单例实例
const webSocketService = new WebSocketService()

// 导出单例
export default webSocketService