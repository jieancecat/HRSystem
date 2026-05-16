import { defineStore } from 'pinia'
import { userApi } from '@/api/user'

export const useUserStore = defineStore('user', {
    state: () => ({
        token: localStorage.getItem('hr_token') || '',
        userInfo: JSON.parse(localStorage.getItem('user_info') || '{}'),
        permissions: JSON.parse(localStorage.getItem('user_perms') || '[]'),
        roles: JSON.parse(localStorage.getItem('user_roles') || '[]'),
        menuTree: []
    }),

    getters: {
        isLoggedIn: (state) => !!state.token,
        userName: (state) => state.userInfo.nickName || state.userInfo.username || '用户',
        userAvatar: (state) => state.userInfo.avatar,

        // 检查是否有某个角色
        hasRole: (state) => (roleKey) => {
            return state.roles.some(role => role.roleKey === roleKey)
        },

        // 检查是否是特定角色
        //isAdmin: (state) => state.roles.some(role => role.roleKey === 'admin'),
        isAdmin: (state) => {
            if (!state.roles || state.roles.length === 0) {
                return false;
            }

            return state.roles.some(role => {
                // 支持字符串格式和对象格式的角色
                const roleKey = typeof role === 'string' ? role : (role.roleKey || role.role_key || role.roleName || role.role_name);
                return roleKey === 'admin' ||
                    roleKey === '超级管理员';
            });
        },
        //isManager: (state) => state.roles.some(role => role.roleKey === 'manager'),
        isManager: (state) => {
            if (!state.roles || state.roles.length === 0) {
                return false;
            }

            return state.roles.some(role => {
                // 支持字符串格式和对象格式的角色
                const roleKey = typeof role === 'string' ? role : (role.roleKey || role.role_key || role.roleName || role.role_name);
                return roleKey === 'manager' ||
                    roleKey === '部门经理';
            });
        },
        //isEmployee: (state) => state.roles.some(role => role.roleKey === 'employee'),
        isEmployee: (state) => {
            // 如果用户没有角色信息，默认为普通员工
            if (!state.roles || state.roles.length === 0) {
                return true;
            }

            // 根据roleKey判断
            return state.roles.some(role => {
                return role.roleKey === 'employee' ||
                    role.role_name === '普通员工' ||
                    role.roleName === '普通员工';
            });
        },

        hasPermission: (state) => (permission) => {
            if (!permission) return true

            // 修复：如果从 state 获取不到，尝试从 localStorage 获取
            let finalUserId = state.userInfo?.id
            if (!finalUserId) {
                try {
                    const userInfoStr = localStorage.getItem('user_info')
                    if (userInfoStr) {
                        const localUserInfo = JSON.parse(userInfoStr)
                        finalUserId = localUserInfo.id
                    }
                } catch (error) {
                    console.error('从localStorage解析用户信息失败:', error)
                }
            }

            // 超级管理员（ID为1）拥有所有权限
            if (finalUserId === 1) {
                return true
            }

            // 获取权限列表
            let permissions = state.permissions

            // 修复：如果 state 中没有权限，从 localStorage 获取
            if (!permissions || permissions.length === 0) {
                try {
                    const permsStr = localStorage.getItem('user_perms')
                    if (permsStr) {
                        permissions = JSON.parse(permsStr)
                    }
                } catch (error) {
                    console.error('从localStorage解析权限失败:', error)
                    permissions = []
                }
            }

            // 管理员角色拥有所有权限
            if (state.roles.some(role => role.roleKey === 'admin')) {
                return true
            }

            // 修复：如果permissions仍然是数组但为空，检查是否是部门经理
            if ((!permissions || permissions.length === 0) && state.roles.some(role => role.roleKey === 'manager')) {
                // 部门经理默认权限 - 保持 dashboard:view
                permissions = [
                    'user:view', 'dept:view', 'dashboard:view',
                    'process:view', 'file:view', 'profile:view'
                ]
            }

            if (Array.isArray(permission)) {
                if (permission.length === 0) return true
                return permission.some(perm => {
                    // 支持通配符权限，如 user:* 匹配 user:view, user:add 等
                    if (perm.includes(':*')) {
                        const prefix = perm.replace(':*', '')
                        return permissions.some(p => p.startsWith(prefix + ':'))
                    }
                    return permissions.includes(perm)
                })
            }
            // 如果是单个权限字符串，支持通配符
            if (permission.includes(':*')) {
                const prefix = permission.replace(':*', '')
                return permissions.some(p => p.startsWith(prefix + ':'))
            }

            return permissions.includes(permission)
        }
    },

    actions: {
        async login(loginData) {
            try {
                const response = await userApi.login(loginData)
                this.token = response.token
                this.userInfo = response.userInfo
                this.permissions = response.permissions || []
                this.roles = response.roles || []

                // 存储到localStorage
                localStorage.setItem('hr_token', this.token)
                localStorage.setItem('user_info', JSON.stringify(this.userInfo))
                localStorage.setItem('user_perms', JSON.stringify(this.permissions))
                localStorage.setItem('user_roles', JSON.stringify(this.roles))

                return response
            } catch (error) {
                throw error
            }
        },

        async logout() {
            // try {
            //     await userApi.logout()
            // } catch (error) {
            //     console.error('退出登录失败:', error)
            // } finally {
            //     this.clearUserData()
            // }
            this.clearUserData()
        },

        clearUserData() {
            this.token = ''
            this.userInfo = {}
            this.permissions = []
            this.roles = []
            this.menuTree = []

            localStorage.removeItem('hr_token')
            localStorage.removeItem('user_info')
            localStorage.removeItem('user_perms')
            localStorage.removeItem('user_roles')
        },

        async loadUserMenus() {
            try {
                const menus = await userApi.getMyMenus()
                this.menuTree = menus
                return menus
            } catch (error) {
                console.error('加载用户菜单失败:', error)
                return []
            }
        },

        async updateUserInfo(userInfo) {
            this.userInfo = { ...this.userInfo, ...userInfo }
            localStorage.setItem('user_info', JSON.stringify(this.userInfo))
        },

        async refreshToken() {
            // TODO: 实现token刷新逻辑
            console.log('刷新token')
        },

        // 检查是否有任意一个权限
        hasAnyPermission(permissions) {
            if (!permissions || permissions.length === 0) return true
            return permissions.some(permission => this.hasPermission(permission))
        },

        // 检查是否有所有权限
        hasAllPermissions(permissions) {
            if (!permissions || permissions.length === 0) return true
            return permissions.every(permission => this.hasPermission(permission))
        },

        async loadUserDetail() {
            try {
                const response = await userApi.getMyDetail()
                // 更新用户信息
                this.userInfo = { ...this.userInfo, ...response }
                localStorage.setItem('user_info', JSON.stringify(this.userInfo))
                return response
            } catch (error) {
                console.error('加载用户详情失败:', error)
                throw error
            }
        },

        // 修复：新增方法 - 设置权限
        setPermissions(permissions) {
            this.permissions = permissions
            localStorage.setItem('user_perms', JSON.stringify(permissions))
            console.log('权限已设置到userStore:', permissions)
        },

        // 修复：新增方法 - 设置角色
        setRoles(roles) {
            this.roles = roles
            localStorage.setItem('user_roles', JSON.stringify(roles))
            console.log('角色已设置到userStore:', roles)
        }
    },

    firstAvailableMenuPath: (state) => {
        // 这里可以根据实际需求定义菜单顺序
        const menuPriority = [
            '/main/dashboard',
            '/main/user',
            '/main/dept',
            '/main/file',
            '/main/process',
            '/main/profile'
        ]

        // 检查用户对每个菜单的权限
        for (const path of menuPriority) {
            // 这里需要根据实际路由配置检查权限
            // 简化处理：检查是否有对应的基本权限
            if (path === '/main/dashboard' && state.hasPermission('dashboard:view')) {
                return path
            } else if (path === '/main/user' && state.hasPermission('user:view')) {
                return path
            } else if (path === '/main/dept' && state.hasPermission('dept:view')) {
                return path
            } else if (path === '/main/file' && state.hasPermission('file:view')) {
                return path
            } else if (path === '/main/process' && state.hasPermission('process:view')) {
                return path
            } else if (path === '/main/profile' && state.hasPermission('profile:view')) {
                return path
            }
        }

        // 默认返回个人中心
        return '/main/profile'
    }

})