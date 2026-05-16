import { userApi } from '@/api/user'
import LayoutView from '@/views/LayoutView.vue'

/**
 * 根据后端返回的菜单树生成Vue Router路由配置
 */
export async function generateRoutes() {
    try {
        // 检查是否有token
        const token = localStorage.getItem('hr_token')
        if (!token) {
            console.log('未登录，使用默认路由')
            return getDefaultRoutes()
        }

        const menuTree = await userApi.getMyMenus()
        console.log('获取到的菜单树:', menuTree)

        // 构建路由配置
        const routes = convertMenuToRoutes(menuTree)

        return [
            {
                path: '/main',
                name: 'Main',
                component: LayoutView,
                redirect: '/main/dashboard',
                children: routes
            }
        ]
    } catch (error) {
        console.error('生成动态路由失败:', error)
        // 返回默认路由
        return getDefaultRoutes()
    }
}

/**
 * 将菜单树转换为Vue Router需要的路由配置
 */
function convertMenuToRoutes(menuTree) {
    if (!menuTree || !Array.isArray(menuTree)) {
        return []
    }

    const routes = []

    menuTree.forEach(menu => {
        // 只处理目录(M)和菜单(C)类型，按钮(F)类型不生成路由
        if (menu.menuType !== 'F') {
            const route = {
                path: menu.path,
                name: menu.menuName,
                meta: {
                    title: menu.menuName,
                    icon: menu.icon,
                    requiresAuth: true,
                    menuType: menu.menuType,
                    perms: menu.perms
                }
            }

            // 动态导入组件 - 简化的逻辑
            if (menu.component) {
                // 尝试匹配已有的组件
                route.component = resolveComponent(menu.component)
            } else {
                // 如果没有指定组件，使用空组件
                route.component = () => import('@/components/EmptyRouterView.vue')
            }

            // 递归处理子菜单
            if (menu.children && menu.children.length > 0) {
                route.children = convertMenuToRoutes(menu.children)
            }

            routes.push(route)
        }
    })

    return routes
}

/**
 * 解析组件路径到实际的组件导入
 */
function resolveComponent(componentPath) {
    // 根据你的项目结构定义组件映射
    const componentMap = {
        'system/user/index': () => import('@/views/UserView.vue'),
        'system/role/index': () => import('@/views/RoleView.vue'),
        'system/menu/index': () => import('@/views/MenuView.vue'),
        'system/dept/index': () => import('@/views/DeptView.vue'),
        'dashboard': () => import('@/views/DashboardView.vue'),
        // 添加更多映射...
    }

    // 如果找到映射，返回对应的导入函数
    if (componentMap[componentPath]) {
        return componentMap[componentPath]
    }

    // 否则尝试直接导入
    return () => {
        try {
            return import(`@/views/${componentPath}.vue`)
        } catch (error) {
            console.warn(`组件 ${componentPath} 不存在，使用空组件`)
            return import('@/components/EmptyRouterView.vue')
        }
    }
}

/**
 * 获取默认路由（当动态路由失败时使用）
 */
function getDefaultRoutes() {
    return [
        {
            path: '/main',
            name: 'Main',
            component: LayoutView,
            redirect: '/main/dashboard',
            children: [
                {
                    path: 'dashboard',
                    name: 'Dashboard',
                    component: () => import('@/views/DashboardView.vue'),
                    meta: {
                        title: '数据看板',
                        icon: 'Odometer',
                        requiresAuth: true
                    }
                },
                {
                    path: 'user',
                    name: 'User',
                    component: () => import('@/views/UserView.vue'),
                    meta: {
                        title: '用户管理',
                        icon: 'User',
                        requiresAuth: true
                    }
                },
                {
                    path: 'dept',
                    name: 'Dept',
                    component: () => import('@/views/DeptView.vue'),
                    meta: {
                        title: '部门管理',
                        icon: 'OfficeBuilding',
                        requiresAuth: true
                    }
                }
            ]
        }
    ]
}