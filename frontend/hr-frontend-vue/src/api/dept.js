import request from '@/utils/request'

export const deptApi = {
    getTree() {
        return request.get('/dept/tree')
    },
    getList() {
        return request.get('/dept/list')
    },
    add(data) {
        return request.post('/dept/add', data)
    },
    update(data) {
        return request.put('/dept/update', data)
    },
    delete(id) {
        return request.delete(`/dept/delete/${id}`)
    },
    getStatistics() {
        return request.get('/dept/statistics')
    },
    getEmployeeDistribution() {
        return request.get('/dept/employee-distribution')
    },
    getLeaveStats() {
        return request.get('/dept/leave-stats')
    },
    getAttendanceStats() {
        return request.get('/dept/attendance-stats')
    },
    getOvertimeStats() {
        return request.get('/dept/overtime-stats')
    },
    getOverview(deptId) {
        return request.get(`/dept/overview/${deptId}`)
    },
    getDashboard() {
        return request.get('/dept/dashboard')
    }
}
