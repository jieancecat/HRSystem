// @/utils/errorHandler.js
export const setupErrorHandlers = () => {
    // 处理未捕获的 Promise 错误
    window.addEventListener('unhandledrejection', (event) => {
        // 不调用 preventDefault()，避免干扰正常错误处理
        const error = event.reason

        // 创建错误信息的副本，避免修改原始错误对象
        const errorInfo = {
            message: error?.message || String(error),
            stack: error?.stack,
            name: error?.name,
            // 复制响应数据但不修改原始对象
            response: error?.response ? {
                status: error.response.status,
                statusText: error.response.statusText,
                data: error.response.data
            } : undefined
        }

        console.error('未处理的 Promise 拒绝:', errorInfo)

        // 安全提取错误消息
        let errorMessage = '发生未知错误'

        if (typeof error === 'string') {
            errorMessage = error
        } else if (error && error.message) {
            errorMessage = error.message
        }

        console.error('错误消息:', errorMessage)

        // 只在开发环境显示详细错误
        if (import.meta.env.DEV) {
            // 避免在事件循环中抛出新错误
            setTimeout(() => {
                // 这里可以添加错误通知，但不要直接修改 DOM
                const errorDisplay = document.createElement('div')
                errorDisplay.style.cssText = `
                    position: fixed;
                    top: 10px;
                    right: 10px;
                    background: #f56c6c;
                    color: white;
                    padding: 10px;
                    border-radius: 4px;
                    z-index: 9999;
                    max-width: 300px;
                    display: none;
                `
                errorDisplay.textContent = `错误: ${errorMessage.substring(0, 50)}${errorMessage.length > 50 ? '...' : ''}`
                document.body.appendChild(errorDisplay)

                // 显示 3 秒后移除
                setTimeout(() => {
                    if (errorDisplay.parentNode) {
                        errorDisplay.parentNode.removeChild(errorDisplay)
                    }
                }, 3000)
            }, 0)
        }
    })

    // Vue 错误处理器
    return (error, vm, info) => {
        console.error('Vue 错误:', {
            message: error?.message,
            component: vm?.$options?.name,
            info: info,
            // 不直接记录整个 vm 对象
            vmType: vm?.constructor?.name
        })
    }
}