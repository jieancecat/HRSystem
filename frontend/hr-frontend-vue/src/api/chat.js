import request from '@/utils/request'

export const chatApi = {
    // 获取最近联系人列表
    getRecentContacts(userId, limit = 20) {
        return request.get('/chat/recent-contacts', {
            params: { userId, limit }
        })
    },

    // 获取单聊历史记录
    getPrivateHistory(userId, contactId, page = 1, pageSize = 50, beforeId = null) {
        return request.get(`/chat/history/${contactId}`, {
            params: { userId, page, pageSize, beforeId }
        })
    },

    // 获取群聊历史记录
    getGroupHistory(groupId, page = 1, pageSize = 50, beforeId = null) {
        return request.get(`/chat/group/${groupId}/history`, {
            params: { page, pageSize, beforeId }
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
        
        return request.delete(`/chat/group/${groupId}`, {
            params: { userId }
        })
    },

    // 添加群成员
    addGroupMember(groupId, userId, memberId) {
        return request.post(`/chat/group/${groupId}/add-member`, null, {
            params: { userId, memberId }
        })
    },

    // 移除群成员
    removeGroupMember(groupId, userId, memberId) {
        return request.delete(`/chat/group/${groupId}/remove-member`, {
            params: { userId, memberId }
        })
    },

    // 撤回消息
    recallMessage(messageId, userId) {
        return request.post(`/chat/message/${messageId}/recall`, null, {
            params: { userId }
        })
    },

    // 邀请群成员
    inviteGroupMember(groupId, inviterId, inviteeId) {
        return request.post(`/chat/group/${groupId}/invite`, null, {
            params: { inviterId, inviteeId }
        })
    },

    // 接受群邀请
    acceptGroupInvitation(invitationId, userId) {
        return request.post(`/chat/invitation/${invitationId}/accept`, null, {
            params: { userId }
        })
    },

    // 拒绝群邀请
    rejectGroupInvitation(invitationId, userId) {
        return request.post(`/chat/invitation/${invitationId}/reject`, null, {
            params: { userId }
        })
    },

    // 获取用户的待处理邀请
    getPendingInvitations(userId) {
        return request.get('/chat/invitations/pending', {
            params: { userId }
        })
    },

    // 获取群聊的待处理邀请
    getGroupPendingInvitations(groupId, userId) {
        return request.get(`/chat/group/${groupId}/invitations`, {
            params: { userId }
        })
    }
}
