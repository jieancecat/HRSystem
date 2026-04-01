import { defineStore } from 'pinia'
import { chatApi } from '@/api/chat'
import { useUserStore } from './userStore'

export const useChatStore = defineStore('chat', {
    state: () => ({
        // 聊天状态
        currentSession: null,
        sessions: [],
        messages: {},
        unreadCount: 0,

        // 用户状态
        onlineUsers: new Set(),

        // 加载状态
        loading: false
    }),

    getters: {
        // 获取会话的消息列表
        getSessionMessages: (state) => (sessionId, type) => {
            const sessionKey = `${type}-${sessionId}`
            return state.messages[sessionKey] || []
        },

        // 获取会话的未读消息数
        getSessionUnreadCount: (state) => (sessionId, type) => {
            const session = state.sessions.find(s => s.id === sessionId && s.type === type)
            return session?.unreadCount || 0
        },

        // 获取当前用户ID
        currentUserId: () => {
            const userStore = useUserStore()
            return userStore.userInfo?.id
        }
    },

    actions: {
        // 设置当前会话
        setCurrentSession(session) {
            this.currentSession = session
        },

        // 获取会话键
        getSessionKey(message) {
            if (message.type === 'group') {
                return `group-${message.receiverId}`
            } else {
                const otherId = message.senderId === this.currentUserId ? message.receiverId : message.senderId
                return `private-${otherId}`
            }
        },

        // 添加消息
        addMessage(message) {
            const sessionKey = this.getSessionKey(message)
            if (!this.messages[sessionKey]) {
                this.messages[sessionKey] = []
            }
            this.messages[sessionKey].push(message)

            // 更新会话列表
            this.updateSessionList(message)
        },

        // 更新会话列表
        updateSessionList(message) {
            const isGroup = message.type === 'group'
            const sessionId = isGroup ? message.receiverId : (message.senderId === this.currentUserId ? message.receiverId : message.senderId)
            const sessionType = isGroup ? 'group' : 'private'

            // 查找会话
            const existingSessionIndex = this.sessions.findIndex(s => s.id === sessionId && s.type === sessionType)

            // 构建会话对象
            const session = {
                id: sessionId,
                type: sessionType,
                name: message.senderName || '未知用户',
                avatar: message.avatar || '',
                lastMessage: message.content,
                time: new Date(message.createTime || Date.now()).toLocaleTimeString(),
                unreadCount: 0
            }

            // 如果是新消息且不是当前会话，增加未读数
            if (this.currentSession?.id !== sessionId || this.currentSession?.type !== sessionType) {
                session.unreadCount = 1
            }

            // 更新或添加会话
            if (existingSessionIndex >= 0) {
                // 更新现有会话
                const existingSession = this.sessions[existingSessionIndex]
                existingSession.lastMessage = message.content
                existingSession.time = session.time
                existingSession.unreadCount += session.unreadCount
                
                // 移到列表顶部
                this.sessions.splice(existingSessionIndex, 1)
                this.sessions.unshift(existingSession)
            } else {
                // 添加新会话
                this.sessions.unshift(session)
            }
        },

        // 标记消息为已读
        async markAsRead(senderId) {
            try {
                await chatApi.markAsRead(this.currentUserId, senderId)
                
                // 更新本地未读数
                const session = this.sessions.find(s => s.id === senderId && s.type === 'private')
                if (session) {
                    session.unreadCount = 0
                }
            } catch (error) {
                console.error('标记已读失败:', error)
            }
        },

        // 获取会话历史
        async loadSessionHistory(sessionId, type) {
            try {
                this.loading = true
                const sessionKey = `${type}-${sessionId}`
                
                if (type === 'group') {
                    const response = await chatApi.getGroupHistory(sessionId, 50)
                    this.messages[sessionKey] = response || []
                } else {
                    const response = await chatApi.getPrivateHistory(this.currentUserId, sessionId, 50)
                    this.messages[sessionKey] = response || []
                }
            } catch (error) {
                console.error('加载会话历史失败:', error)
            } finally {
                this.loading = false
            }
        },

        // 加载最近联系人
        async loadRecentContacts() {
            try {
                this.loading = true
                const response = await chatApi.getRecentContacts(this.currentUserId, 20)
                this.sessions = response || []
                
                // 加载群组列表并合并到会话列表
                await this.loadAndMergeGroups()
            } catch (error) {
                console.error('加载最近联系人失败:', error)
            } finally {
                this.loading = false
            }
        },

        // 加载并合并群组到会话列表
        async loadAndMergeGroups() {
            try {
                const groups = await this.loadMyGroups()
                
                // 合并群组到会话列表
                groups.forEach(group => {
                    // 检查是否已存在
                    const existingSessionIndex = this.sessions.findIndex(s => s.id === group.id && s.type === 'group')
                    
                    if (existingSessionIndex < 0) {
                        // 添加新群聊会话
                        this.sessions.push({
                            id: group.id,
                            type: 'group',
                            name: group.groupName,
                            avatar: group.groupAvatar,
                            lastMessage: '群聊创建成功',
                            time: new Date(group.createTime || Date.now()).toLocaleTimeString(),
                            unreadCount: 0,
                            creatorId: group.creatorId
                        })
                    }
                })
            } catch (error) {
                console.error('加载群组失败:', error)
            }
        },

        // 加载我的群组
        async loadMyGroups() {
            try {
                const response = await chatApi.getMyGroups(this.currentUserId)
                return response || []
            } catch (error) {
                console.error('加载群组失败:', error)
                return []
            }
        },

        // 创建群组
        async createGroup(groupData) {
            try {
                const response = await chatApi.createGroup(groupData)
                
                // 添加到会话列表
                this.sessions.unshift({
                    id: response.id,
                    type: 'group',
                    name: response.groupName,
                    avatar: response.groupAvatar,
                    lastMessage: '群聊创建成功',
                    time: new Date().toLocaleTimeString(),
                    unreadCount: 0,
                    creatorId: response.creatorId
                })
                
                return response
            } catch (error) {
                console.error('创建群组失败:', error)
                throw error
            }
        },

        // 获取未读消息数
        async loadUnreadCount() {
            try {
                const response = await chatApi.getUnreadCount(this.currentUserId)
                this.unreadCount = response.total || 0
            } catch (error) {
                console.error('获取未读消息数失败:', error)
            }
        },

        // 更新用户在线状态
        updateUserOnlineStatus(userId, isOnline) {
            if (isOnline) {
                this.onlineUsers.add(userId)
            } else {
                this.onlineUsers.delete(userId)
            }
        },

        // 检查用户是否在线
        isUserOnline(userId) {
            return this.onlineUsers.has(userId)
        },

        // 删除群聊
        async deleteGroup(groupId) {
            const userStore = useUserStore()
            const currentUserId = userStore.userInfo?.id
            
            if (!currentUserId) {
                console.error('当前用户ID不存在')
                return false
            }
            
            try {
                const success = await chatApi.deleteGroup(groupId, currentUserId)
                if (success) {
                    // 从会话列表中移除群聊
                    this.sessions = this.sessions.filter(session => 
                        !(session.id === groupId && session.type === 'group')
                    )
                    // 如果当前会话是被删除的群聊，清除当前会话
                    if (this.currentSession?.id === groupId && this.currentSession?.type === 'group') {
                        this.currentSession = null
                    }
                    // 重新加载最近联系人，确保数据同步
                    await this.loadRecentContacts()
                }
                return success
            } catch (error) {
                console.error('删除群聊失败:', error)
                return false
            }
        }
    }
})