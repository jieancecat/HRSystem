import request from '@/utils/request'

export const userApi = {
    async login(data) {
        const response = await request.post('/auth/login', data)

        if (response && response.token) {
            const userInfo = response.userInfo || response.user || {}
            let roles = response.roles || userInfo.roles || []
            
            if (roles.length > 0 && typeof roles[0] === 'string') {
                roles = roles.map(roleKey => {
                    let roleName = roleKey
                    let role_name = roleKey
                    if (roleKey === 'admin') {
                        roleName = '超级管理员'
                        role_name = '超级管理员'
                    } else if (roleKey === 'manager') {
                        roleName = '部门经理'
                        role_name = '部门经理'
                    } else if (roleKey === 'employee') {
                        roleName = '普通员工'
                        role_name = '普通员工'
                    }
                    return { roleKey, roleName, role_name }
                })
            }
            
            return {
                token: response.token,
                userInfo: userInfo,
                permissions: response.permissions || userInfo.permissions || [],
                roles: roles
            }
        } else {
            throw new Error('接口返回数据格式不正确')
        }
    },

    getStats() {
        return request.get('/user/stats')
    },

    getPage(params) {
        return request.get('/user/page', { params })
    },

    getDetail(id) {
        return request.get(`/user/${id}`)
    },

    add(data) {
        return request.post('/user/add', data)
    },

    update(data) {
        return request.put('/user/update', data)
    },

    delete(id) {
        return request.delete(`/user/delete/${id}`)
    },

    batchDelete(ids) {
        return request.delete('/user/batch', { data: ids })
    },

    updateStatus(data) {
        return request.put('/user/status', data)
    },

    changePassword(data) {
        return request.put('/user/password', data)
    },

    getMyMenus() {
        return request.get('/system/menu/my')
    },

    getMyPermissions() {
        return request.get('/system/menu/perms')
    },

    getDeptList() {
        return request.get('/dept/list')
    },

    getRoleList() {
        return request.get('/system/role/select')
    },

    updateUserRoles(userId, roleIds) {
        return request.put(`/user/${userId}/roles`, { roleIds })
    },

    logout() {
        return request.post('/user/logout')
    },

    async getMyDetail() {
        try {
            const response = await request.get('/user/my/detail')
            return response
        } catch (error) {
            throw error
        }
    },

    getMyApplications(params) {
        return request.get('/process/my/apply', { params })
    },

    updateMyInfo(data) {
        return request.put('/user/my/update', data)
    },

    getMyRecentApplications(params = {}) {
        return request.get('/process/my/recent', {
            params: {
                page: 1,
                size: 5,
                ...params
            }
        })
    },

    getUserRoles(userId) {
        return request.get(`/user/${userId}/roles`)
    },

    assignRoles(userId, roleIds) {
        return request.put(`/user/${userId}/roles`, { roleIds })
    }
}