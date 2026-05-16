import { userApi } from '@/api/user'
import { useUserStore } from '@/stores/userStore'

// 权限缓存
let permissionCache = null

/**
 * 检查当前用户是否拥有某个权限
 * @param {string|Array} value - 权限标识字符串或数组
 * @returns {boolean}
 */
export function checkPermission(value, logical = 'and') {
    if (!value) return true

    // 从缓存获取权限
    const allPerms = getCachedPermissions()

    if (Array.isArray(value)) {
        if (logical === 'or') {
            // 检查是否拥有数组中任意一个权限
            return value.some(perm => allPerms.includes(perm))
        } else {
            // 检查是否拥有数组中所有权限（默认）
            return value.every(perm => allPerms.includes(perm))
        }
    } else {
        // 检查是否拥有特定权限
        return allPerms.includes(value)
    }
}

/**
 * 从缓存获取权限列表
 */
function getCachedPermissions() {
    if (permissionCache) {
        return permissionCache
    }

    try {
        const permsStr = localStorage.getItem('user_perms')
        permissionCache = permsStr ? JSON.parse(permsStr) : []
    } catch (error) {
        console.error('解析权限缓存失败:', error)
        permissionCache = []
    }

    return permissionCache
}

/**
 * 初始化用户权限信息（在登录后调用）
 */
export async function initUserPermissions() {
    try {
        // 检查是否有token
        const token = localStorage.getItem('hr_token')
        if (!token) {
            console.log('未登录，使用默认权限')
            // 使用默认权限
            const defaultPerms = ['file:view', 'profile:view']
            const userStore = useUserStore()
            userStore.setPermissions(defaultPerms)
            localStorage.setItem('user_perms', JSON.stringify(defaultPerms))
            permissionCache = defaultPerms
            return defaultPerms
        }

        // 调用后端接口获取当前用户的权限列表
        const perms = await userApi.getMyPermissions()

        // 修复：更新userStore中的权限
        const userStore = useUserStore()
        userStore.setPermissions(perms || [])

        // 存储到localStorage
        localStorage.setItem('user_perms', JSON.stringify(perms || []))
        permissionCache = perms || [] // 更新缓存

        console.log('用户权限初始化成功:', perms)
        if (!perms || perms.length === 0) {
            console.log('权限为空，使用默认权限')
            // 使用默认权限
            const defaultPerms = ['file:view', 'profile:view']
            userStore.setPermissions(defaultPerms)
            permissionCache = defaultPerms
            console.log('设置默认权限:', defaultPerms)
            return defaultPerms
        }

        return perms
    } catch (error) {
        console.error('初始化用户权限失败:', error)
        // 设置默认权限
        const defaultPerms = ['file:view', 'profile:view']
        localStorage.setItem('user_perms', JSON.stringify(defaultPerms))
        permissionCache = defaultPerms

        // 修复：更新userStore中的权限
        const userStore = useUserStore()
        userStore.setPermissions(defaultPerms)

        return defaultPerms
    }
}

/**
 * 清除权限缓存（退出登录时调用）
 */
export function clearPermissionCache() {
    localStorage.removeItem('user_perms')
    permissionCache = null
}

/**
 * 自定义指令：v-permission
 */
export const permission = {
    mounted(el, binding) {
        const userStore = useUserStore()
        const { value } = binding

        if (value) {
            const hasPermission = userStore.hasPermission(value)

            if (!hasPermission) {
                // 如果没有权限，移除元素
                el.parentNode?.removeChild(el)
            }
        }
    }
}