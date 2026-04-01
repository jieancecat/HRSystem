import request from '@/utils/request'

export const chatApi = {
    // 获取最近联系人列表
    getRecentContacts(userId, limit = 20) {
        return request.get('/chat/recent-contacts', {
            params: { userId, limit }
        })
    },

    // 获取单聊历史记录
    getPrivateHistory(userId, contactId, limit = 50) {
        return request.get(`/chat/history/${contactId}`, {
            params: { userId, limit }
        })
    },

    // 获取群聊历史记录
    getGroupHistory(groupId, limit = 50) {
        return request.get(`/chat/group/${groupId}/history`, {
            params: { limit }
        })
    },

    // 发送消息
    sendMessage(data) {
        return request.post('/chat/send', data)
    },

    // 获取我的群组列表
    getMyGroups(userId) {
        return request.get('/chat/groups', {
            params: { userId }
        })
    },

    // 获取群组成员
    getGroupMembers(groupId) {
        return request.get(`/chat/group/${groupId}/members`)
    },

    // 创建群组
    createGroup(data) {
        return request.post('/chat/group/create', data)
    },

    // 标记消息已读
    markAsRead(userId, senderId) {
        return request.post('/chat/mark-read', null, {
            params: { userId, senderId }
        })
    },

    // 搜索用户
    searchUsers(userId, keyword) {
        return request.get('/chat/users/search', {
            params: { userId, keyword }
        })
    },

    // 获取未读消息数
    getUnreadCount(userId) {
        return request.get('/chat/unread-count', {
            params: { userId }
        })
    },

    // 删除群聊
    deleteGroup(groupId, userId) {
        console.log('=== chatApi.deleteGroup 被调用 ===')
        console.log('群聊ID:', groupId)
        console.log('用户ID:', userId)
        console.log('请求URL:', `/chat/group/${groupId}`)
        console.log('请求参数:', { params: { userId } })
        console.log('request 对象:', request)
        console.log('request.delete 方法:', request.delete)
        
        const promise = request.delete(`/chat/group/${groupId}`, {
            params: { userId }
        })
        
        console.log('返回的promise:', promise)
        
        promise.then(response => {
            console.log('删除群聊请求成功:', response)
        }).catch(error => {
            console.error('删除群聊请求失败:', error)
        })
        
        return promise
    }
}
