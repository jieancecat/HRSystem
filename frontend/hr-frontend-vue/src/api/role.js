import request from '@/utils/request'

export const roleApi = {
    // 获取角色列表
    getList(params) {
        return request.get('/system/role/list', { params })
    },
    // 获取角色分页列表
    getPage(params) {
        return request.get('/system/role/page', { params })
    },

    // 获取所有角色（下拉选择用）
    getSelectList() {
        return request.get('/system/role/select')
    },

    // 获取角色详情
    getDetail(id) {
        return request.get(`/system/role/${id}`)
    },

    // 新增角色
    add(data) {
        return request.post('/system/role', data)
    },

    // 更新角色
    update(data) {
        return request.put('/system/role', data)
    },

    // 删除角色
    delete(id) {
        return request.delete(`/system/role/${id}`)
    },

    // 批量删除角色
    batchDelete(ids) {
        return request.delete('/system/role/batch', { data: ids })
    },

    // 获取角色菜单权限
    getRoleMenus(roleId) {
        return request.get(`/system/role/${roleId}/menus`)
    },

    // 分配菜单权限给角色
    assignMenus(roleId, menuIds) {
        return request.post(`/system/role/${roleId}/menus`, menuIds)
    },

    // 修改角色状态
    updateStatus(data) {
        return request.put('/system/role/status', data)
    },

    // 检查角色名称是否唯一
    checkRoleNameUnique(data) {
        return request.post('/system/role/check/name', data)
    },

    // 检查角色编码是否唯一
    checkRoleKeyUnique(data) {
        return request.post('/system/role/check/key', data)
    },
    // 获取角色用户列表
    getRoleUsers(roleId) {
        return request.get(`/system/role/${roleId}/users`)
    }
}
