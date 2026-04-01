// @/utils/iconValidator.js
import * as ElementPlusIconsVue from '@element-plus/icons-vue'

const validIcons = Object.keys(ElementPlusIconsVue)

export function validateIcon(iconName) {
    if (!validIcons.includes(iconName)) {
        console.warn(`图标 "${iconName}" 不存在，请检查拼写。可用图标:`, validIcons)
        // 返回一个默认图标
        return 'Document'
    }
    return iconName
}