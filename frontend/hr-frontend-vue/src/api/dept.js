import request from '@/utils/request'

export const deptApi = {
    // 获取部门树
    getTree() {
        return request.get('/dept/tree')
    },
    // 获取部门列表（扁平）
    getList() {
        return request.get('/dept/list')
    },
    // 新增部门
    add(data) {
        return request.post('/dept/add', data)
    },
    // 更新部门
    update(data) {
        return request.put('/dept/update', data)
    },
    // 删除部门
    delete(id) {
        return request.delete(`/dept/delete/${id}`)
    }
}
