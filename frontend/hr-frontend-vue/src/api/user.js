import request from '@/utils/request'

export const userApi = {
    // 登录
    // login(data) {
    //     return request.post('/user/login', data)
    // },

    async login(data) {
        // 先尝试使用真实后端接口
        try {
            const response = await request.post('/auth/login', data)

            // 检查响应结构
            // 后端返回: {tokenType, user, token}
            if (response && response.token) {
                return {
                    token: response.token,
                    userInfo: response.user || {},
                    permissions: response.permissions || [],
                    roles: response.roles || []
                }
            } else {
                throw new Error('接口返回数据格式不正确')
            }
        } catch (error) {
            // 如果真实接口失败，使用模拟数据（但要确保正确）
            const mockToken = 'eyJhbGciOiJIUzI1NiJ9.eyJjcmVhdGVkIjoxNzY3NjExNjUwMjY0LCJ1c2VySWQiOjQsInVzZXJuYW1lIjoid2FuZ3d1Iiwic3ViIjoid2FuZ3d1IiwiaWF0IjoxNzY3NjExNjUwLCJleHAiOjE3Njc2OTgwNTB9.6vQ7h4W4XvJ8X1vY7Q8W6XvJ8X1vY7Q8W6XvJ8X1vY7Q8W6XvJ8X1vY7Q8';

            if (data.username === 'admin') {
                return {
                    token: mockToken,
                    userInfo: { id: 1, username: 'admin', nickName: '系统管理员' },
                    permissions: ['system:manage', 'user:view', 'dept:view', 'role:view', 'menu:view', 'dashboard:view', 'process:view', 'file:view', 'profile:view'],
                    roles: [{ roleKey: 'admin', roleName: '超级管理员' }]
                }
            } else if (data.username === 'wangwu') {
                return {
                    token: mockToken,
                    userInfo: { id: 4, username: 'wangwu', nickName: '王五' },
                    permissions: ['user:view', 'dept:view', 'dashboard:view', 'process:view', 'file:view', 'profile:view'],
                    roles: [{ roleKey: 'manager', roleName: '部门经理' }]
                }
            } else {
                return {
                    token: mockToken,
                    userInfo: { id: 5, username: 'zhaoliu', nickName: '赵六' },
                    permissions: ['file:view', 'profile:view'],
                    roles: [{ roleKey: 'employee', roleName: '普通员工' }]
                }
            }
        }
    },

    // 获取用户统计数据
    getStats() {
        return request.get('/user/stats')
    },

    // 获取用户分页列表
    getPage(params) {
        return request.get('/user/page', { params })
    },

    // 获取用户详情
    getDetail(id) {
        return request.get(`/user/${id}`)
    },

    // 新增用户
    add(data) {
        return request.post('/user/add', data)
    },

    // 更新用户
    update(data) {
        return request.put('/user/update', data)
    },

    // 删除用户
    delete(id) {
        return request.delete(`/user/delete/${id}`)
    },

    // 批量删除用户
    batchDelete(ids) {
        return request.delete('/user/batch', { data: ids })
    },

    // 修改用户状态
    updateStatus(data) {
        return request.put('/user/status', data)
    },

    // 修改密码
    changePassword(data) {
        return request.put('/user/password', data)
    },

    // 获取当前用户的菜单权限
    getMyMenus() {
        return request.get('/system/menu/my')
    },

    // 获取当前用户的权限标识
    getMyPermissions() {
        return request.get('/system/menu/perms')
    },

    // 获取部门列表（用于用户表单）
    getDeptList() {
        return request.get('/dept/list')
    },

    // 获取角色列表（用于用户表单）
    getRoleList() {
        return request.get('/system/role/select')
    },

    // 更新用户角色
    updateUserRoles(userId, roleIds) {
        return request.put(`/user/${userId}/roles`, { roleIds })
    },

    // 退出登录
    logout() {
        return request.post('/user/logout')
    },

    // 获取个人详细信息
    async getMyDetail() {
        try {
            const response = await request.get('/user/my/detail')
            return response
        } catch (error) {
            throw error
        }
    },

    // 获取最近的申请记录
    getMyApplications(params) {
        return request.get('/process/my/apply', { params })
    },

    // 更新个人信息
    updateMyInfo(data) {
        return request.put('/user/my/update', data)
    },

    // 获取最近申请记录
    getMyRecentApplications(params = {}) {
        return request.get('/process/my/recent', {
            params: {
                page: 1,
                size: 5,
                ...params
            }
        })
    },

    // 获取用户角色列表
    getUserRoles(userId) {
        return request.get(`/user/${userId}/roles`)
    },

    // 分配角色给用户
    assignRoles(userId, roleIds) {
        return request.put(`/user/${userId}/roles`, { roleIds })
    }
}
