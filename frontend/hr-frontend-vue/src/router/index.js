import { createRouter, createWebHistory } from 'vue-router'
import LoginView from '@/views/LoginView.vue'
import LayoutView from '@/views/LayoutView.vue'
import DashboardView from '@/views/DashboardView.vue'
import NoPermissionView from '@/views/NoPermissionView.vue'

// 静态路由配置
const routes = [
    {
        path: '/',
        redirect: '/login'
    },
    {
        path: '/login',
        name: 'Login',
        component: LoginView,
        meta: { title: '登录' }
    },
    {
        path: '/main',
        name: 'Main',
        component: LayoutView,
        children: [
            // 数据看板
            {
                path: 'dashboard',
                name: 'Dashboard',
                component: DashboardView,
                meta: {
                    title: '数据看板',
                    requiresAuth: true,
                    requiredPermissions: ['dashboard:view'],
                    hiddenForRoles: ['employee']
                }
            },
            {
                path: 'dashboard-enhanced',
                name: 'DashboardEnhanced',
                component: () => import('@/views/EnhancedDashboard.vue'),
                meta: {
                    title: '数据看板(增强版)',
                    requiresAuth: true,
                    requiredPermissions: ['dashboard:view', 'dashboard:analysis']
                }
            },

            // 系统管理
            {
                path: 'user',
                name: 'User',
                component: () => import('@/views/UserView.vue'),
                meta: {
                    title: '用户管理',
                    requiresAuth: true,
                    requiredPermissions: ['user:view'],
                    hiddenForRoles: ['employee']
                }
            },
            {
                path: 'dept',
                name: 'Dept',
                component: () => import('@/views/DeptView.vue'),
                meta: {
                    title: '部门管理',
                    requiresAuth: true,
                    requiredPermissions: ['dept:view'],
                    hiddenForRoles: ['employee']
                }
            },
            {
                path: 'role',
                name: 'Role',
                component: () => import('@/views/RoleView.vue'),
                meta: {
                    title: '角色管理',
                    requiresAuth: true,
                    requiredPermissions: ['role:view'],
                    hiddenForRoles: ['employee']
                }
            },
            {
                path: 'menu',
                name: 'Menu',
                component: () => import('@/views/MenuView.vue'),
                meta: {
                    title: '菜单管理',
                    requiresAuth: true,
                    requiredPermissions: ['menu:view'],
                    hiddenForRoles: ['employee']
                }
            },
            {
                path: 'role-permission',
                name: 'RolePermission',
                component: () => import('@/views/RolePermissionView.vue'),
                meta: {
                    title: '角色权限管理',
                    requiresAuth: true,
                    requiredPermissions: ['role:edit']
                }
            },
            {
                path: 'user-role',
                name: 'UserRole',
                component: () => import('@/views/UserRoleView.vue'),
                meta: {
                    title: '用户角色分配',
                    requiresAuth: true,
                    requiredPermissions: ['user:edit']
                }
            },

            // 内部沟通
            {
                path: 'chat',
                name: 'Chat',
                component: () => import('@/views/chat/ChatView.vue'),
                meta: {
                    title: '内部沟通',
                    requiresAuth: true,
                    requiredPermissions: ['chat:view']
                }
            },

            // 流程审批
            {
                path: 'process',
                name: 'Process',
                component: () => import('@/views/ProcessView.vue'),
                meta: {
                    title: '流程审批',
                    requiresAuth: true,
                    requiredPermissions: ['process:view'],
                    hiddenForRoles: ['employee']
                }
            },

            // 文件共享
            {
                path: 'file',
                name: 'File',
                component: () => import('@/views/FileView.vue')
                    .then(module => module.default || module)
                    .catch(error => {
                        console.error('加载 FileView 失败:', error)
                        return {
                            name: 'FileViewError',
                            template: `<div>文件管理模块加载失败</div>`,
                            methods: {
                                reloadPage() {
                                    window.location.reload()
                                }
                            }
                        }
                    }),
                meta: {
                    title: '文件共享中心',
                    requiresAuth: true,
                    requiredPermissions: ['file:view']
                }
            },

            // 个人中心
            {
                path: 'profile',
                name: 'Profile',
                component: () => import('@/views/ProfileView.vue'),
                meta: {
                    title: '个人中心',
                    requiresAuth: true,
                    requiredPermissions: ['profile:view']
                }
            }
        ]
    },
    {
        path: '/no-permission',
        name: 'NoPermission',
        component: NoPermissionView,
        meta: {
            title: '无权限访问',
            requiresAuth: false
        }
    },
    {
        path: '/:pathMatch(.*)*',
        name: 'NotFound',
        component: () => import('@/views/NotFoundView.vue'),
        meta: { title: '404' }
    }
]

const router = createRouter({
    history: createWebHistory(),
    routes
})

// 路由守卫
router.beforeEach((to, from, next) => {
    // 设置页面标题
    if (to.meta.title) {
        document.title = `${to.meta.title} - HR系统`
    }

    // 检查是否需要登录
    if (to.meta.requiresAuth) {
        const token = localStorage.getItem('hr_token')
        if (!token) {
            next('/login')
            return
        }

        // 检查是否需要特定权限
        if (to.meta.requiredPermissions && to.meta.requiredPermissions.length > 0) {
            const userInfoStr = localStorage.getItem('user_info')
            const permsStr = localStorage.getItem('user_perms')

            if (userInfoStr && permsStr) {
                try {
                    const userInfo = JSON.parse(userInfoStr)
                    const permissions = JSON.parse(permsStr)

                    // 超级管理员拥有所有权限
                    if (userInfo.id === 1) {
                        next()
                        return
                    }

                    // 检查权限
                    const requiredPerms = Array.isArray(to.meta.requiredPermissions)
                        ? to.meta.requiredPermissions
                        : [to.meta.requiredPermissions]

                    const hasPermission = requiredPerms.every(permission =>
                        permissions.includes(permission)
                    )

                    if (!hasPermission) {
                        next({
                            path: '/no-permission',
                            query: {
                                from: to.fullPath,
                                requiredPermissions: requiredPerms.join(',')
                            }
                        })
                        return
                    }
                } catch (error) {
                    next('/login')
                    return
                }
            } else {
                next('/login')
                return
            }
        }
    }

    // 处理默认重定向
    if (to.path === '/main') {
        const userInfoStr = localStorage.getItem('user_info')
        const permsStr = localStorage.getItem('user_perms')
        const rolesStr = localStorage.getItem('user_roles')

        if (userInfoStr && permsStr && rolesStr) {
            try {
                const userInfo = JSON.parse(userInfoStr)
                const permissions = JSON.parse(permsStr)
                const roles = JSON.parse(rolesStr)

                const hasDashboardPerm = permissions.includes('dashboard:view')
                const isEmployee = roles.some(role =>
                    role.roleKey === 'employee' ||
                    role.role_name === '普通员工' ||
                    role.roleName === '普通员工'
                )

                // 普通员工无dashboard权限，重定向到个人中心
                if (isEmployee && !hasDashboardPerm) {
                    next('/main/profile')
                    return
                }
            } catch (error) {
                next('/main/dashboard')
                return
            }
        }
    }

    next()
})

// 路由错误处理
router.onError((error) => {
    console.error('路由错误:', error)
    if (error.message.includes('Failed to fetch dynamically imported module')) {
        console.error('组件加载失败，尝试重新加载页面')
    }
})

export default router