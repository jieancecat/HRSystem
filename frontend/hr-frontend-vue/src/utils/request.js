import axios from 'axios'
import { ElMessage } from 'element-plus'
import router from '@/router'

// 创建axios实例
const service = axios.create({
    baseURL: '/api',
    timeout: 30000,
    withCredentials: true
})

// 请求拦截器
service.interceptors.request.use(
    config => {
        // 检查是否是登录接口，登录接口不需要token
        const isLoginUrl = config.url && (config.url.includes('/auth/login') || config.url.includes('/auth/register'))
        
        if (!isLoginUrl) {
            const token = localStorage.getItem('hr_token') ||
                sessionStorage.getItem('hr_token') ||
                localStorage.getItem('token') ||
                sessionStorage.getItem('token')

            if (token) {
                config.headers['Authorization'] = `Bearer ${token}`
            }
        }

        return config
    },
    error => {
        return Promise.reject(error)
    }
)

// 响应拦截器
service.interceptors.response.use(
    response => {
        if (response.config.responseType === 'blob') {
            return response
        }

        const res = response.data

        if (res && typeof res === 'object') {
            if (res.code !== undefined) {
                const codeNum = parseInt(res.code)
                if (codeNum === 200 || codeNum === 0) {
                    return res.data !== undefined ? res.data : res
                } else if (codeNum === 401 || codeNum === 403) {
                    ElMessage.error(res.message || '登录已过期，请重新登录')
                    localStorage.removeItem('hr_token')
                    localStorage.removeItem('userInfo')
                    router.push('/login')
                    return Promise.reject(new Error(res.message || '未授权'))
                } else {
                    if (!response.config.noErrorMsg) {
                        ElMessage.error(res.message || '请求失败')
                    }
                    return Promise.reject(new Error(res.message || 'Error'))
                }
            } else {
                return res
            }
        } else if (res === null || res === undefined) {
            return response
        } else {
            return res
        }
    },
    error => {
        if (error.response) {
            const status = error.response.status
            const message = error.response.data?.message || '请求失败'

            if (!error.config || !error.config.noErrorMsg) {
                switch (status) {
                    case 401:
                        ElMessage.error('登录已过期，请重新登录')
                        localStorage.removeItem('hr_token')
                        localStorage.removeItem('userInfo')
                        router.push('/login')
                        break
                    case 403:
                        ElMessage.error('没有权限访问')
                        break
                    case 404:
                        ElMessage.error('请求的资源不存在')
                        break
                    case 500:
                        ElMessage.error('服务器内部错误：' + message)
                        break
                    default:
                        ElMessage.error(`请求失败 (${status}): ${message}`)
                }
            }

            if (status === 401) {
                return Promise.reject({
                    code: 401,
                    message: '登录已过期',
                    needLogin: true
                })
            }
        } else if (error.request) {
            if (!error.config || !error.config.noErrorMsg) {
                ElMessage.error('网络连接失败，请检查网络')
            }
        } else {
            if (!error.config || !error.config.noErrorMsg) {
                ElMessage.error('请求配置错误: ' + error.message)
            }
        }

        return Promise.reject(error)
    }
)

// 请求方法封装
export const get = (url, params = {}, config = {}) => {
    return service.get(url, { params, ...config })
}

export const post = (url, data = {}, config = {}) => {
    return service.post(url, data, config)
}

export const put = (url, data = {}, config = {}) => {
    return service.put(url, data, config)
}

export const del = (url, config = {}) => {
    return service.delete(url, config)
}

// 上传文件方法
export const uploadFile = (url, formData, onProgress, config = {}) => {
    return service.post(url, formData, {
        headers: {
            'Content-Type': 'multipart/form-data'
        },
        onUploadProgress: onProgress,
        ...config
    })
}

export default service