// api/process.js - 正确的写法
import request from '@/utils/request'

export const processApi = {
    // 获取流程列表
    getMyApply(params) {
        return request({
            url: '/process/myApply',
            method: 'GET',
            params,
            noErrorMsg: true // 禁用错误提示
        })
    },

    getMyApprove(params) {
        return request({
            url: '/process/myApprove',
            method: 'GET',
            params,
            noErrorMsg: true // 禁用错误提示
        })
    },

    getProcessed(params) {
        return request({
            url: '/process/processed',
            method: 'GET',
            params,
            noErrorMsg: true // 禁用错误提示
        })
    },

    getAll(params) {
        return request({
            url: '/process/all',
            method: 'GET',
            params,
            noErrorMsg: true // 禁用错误提示
        })
    },

    // 获取流程详情
    getDetail(id) {
        return request({
            url: `/process/detail/${id}`,
            method: 'GET',
            noErrorMsg: true // 禁用错误提示
        })
    },

    // 发起流程
    create(data) {
        return request({
            url: '/process/create',
            method: 'POST',
            data
        })
    },

    // 审批操作
    approve(data) {
        return request({
            url: '/process/approve',
            method: 'POST',
            data: {
                processId: data.processId,
                result: data.result,
                comment: data.comment || ''
            }
        })
    },

    // 撤销流程
    cancel(processId) {
        return request({
            url: '/process/cancel',
            method: 'POST',
            data: { processId }
        })
    },

    // 归档流程
    archive(processId) {
        return request({
            url: '/process/archive',
            method: 'POST',
            data: { processId }
        })
    },

    // 获取审批人列表
    getApprovers() {
        return request({
            url: '/process/approvers',
            method: 'GET',
            noErrorMsg: true // 禁用错误提示
        })
    },

    // 获取用户列表（用于抄送）
    getUsers() {
        return request({
            url: '/process/users',
            method: 'GET',
            noErrorMsg: true // 禁用错误提示
        })
    },

    // 获取流程类型
    getTypes() {
        return request({
            url: '/process/types',
            method: 'GET',
            noErrorMsg: true // 禁用错误提示
        })
    },

    // 获取流程统计
    getStats() {
        return request({
            url: '/process/stats',
            method: 'GET',
            noErrorMsg: true // 禁用错误提示
        })
    },

    // 上传附件
    uploadAttachment(file) {
        const formData = new FormData()
        formData.append('file', file)

        return request({
            url: '/process/upload',
            method: 'POST',
            data: formData,
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        })
    },

    // 删除流程
    delete(id) {
        return request({
            url: `/process/delete/${id}`,
            method: 'DELETE'
        })
    }
}
