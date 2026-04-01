import request from '@/utils/request'

export const menuApi = {
    // 获取菜单树
    getTree() {
        return request.get('/system/menu/tree')
    },

    // 获取菜单列表
    getList(params) {
        return request.get('/system/menu/list', { params })
    },

    // 获取当前用户菜单树
    getMyMenus() {
        return request.get('/system/menu/my')
    },

    // 获取当前用户权限标识
    getMyPermissions() {
        return request.get('/system/menu/perms')
    },

    // 新增菜单
    add(data) {
        return request.post('/system/menu/add', data)
    },

    // 更新菜单
    update(data) {
        return request.put('/system/menu/update', data)
    },

    // 删除菜单
    delete(id) {
        return request.delete(`/system/menu/delete/${id}`)
    },

    // 获取菜单详情
    getDetail(id) {
        return request.get(`/system/menu/${id}`)
    },

    // 获取菜单类型字典
    getMenuTypes() {
        return [
            { value: 'M', label: '目录' },
            { value: 'C', label: '菜单' },
            { value: 'F', label: '按钮' }
        ]
    },

    // 获取菜单状态字典
    getMenuStatus() {
        return [
            { value: 0, label: '正常' },
            { value: 1, label: '停用' }
        ]
    }
}
