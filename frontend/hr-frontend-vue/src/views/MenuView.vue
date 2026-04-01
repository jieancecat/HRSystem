<template>
  <div class="menu-management">
    <h2>菜单管理</h2>

    <!-- 操作栏 -->
    <el-card style="margin-bottom: 20px;">
      <el-button type="primary" @click="handleAdd(null)">新增菜单</el-button>
      <el-button @click="refreshMenuTree">刷新</el-button>
    </el-card>

    <!-- 菜单树形表格 -->
    <el-card>
      <el-table
          :data="menuTree"
          row-key="id"
          border
          default-expand-all
          :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
          v-loading="loading"
      >
        <el-table-column prop="menuName" label="菜单名称" width="200">
          <template #default="{ row }">
            <span style="margin-left: 10px;">
              <el-icon v-if="row.icon" style="margin-right: 5px;">
                <component :is="row.icon" />
              </el-icon>
              {{ row.menuName }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="menuType" label="类型" width="80">
          <template #default="{ row }">
            <el-tag :type="getMenuTypeTag(row.menuType)" size="small">
              {{ getMenuTypeText(row.menuType) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="path" label="路由路径" width="150" />
        <el-table-column prop="component" label="组件路径" width="180" />
        <el-table-column prop="perms" label="权限标识" width="150" />
        <el-table-column prop="orderNum" label="排序" width="80" align="center" />
        <el-table-column label="状态" width="80" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 0 ? 'success' : 'danger'" size="small">
              {{ row.status === 0 ? '正常' : '停用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="handleAdd(row)">添加子菜单</el-button>
            <el-button type="warning" size="small" @click="handleEdit(row)">编辑</el-button>
            <el-button type="danger" size="small" @click="handleDelete(row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 新增/编辑菜单对话框 -->
    <el-dialog
        v-model="dialog.visible"
        :title="dialog.title"
        width="500px"
        @close="resetForm"
    >
      <el-form :model="form" ref="formRef" label-width="100px">
        <el-form-item label="菜单类型" prop="menuType">
          <el-radio-group v-model="form.menuType" @change="handleMenuTypeChange">
            <el-radio label="M">目录</el-radio>
            <el-radio label="C">菜单</el-radio>
            <el-radio label="F">按钮</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="菜单名称" prop="menuName" required>
          <el-input v-model="form.menuName" placeholder="请输入菜单名称" />
        </el-form-item>
        <el-form-item label="上级菜单">
          <el-tree-select
              v-model="form.parentId"
              :data="menuTreeForSelect"
              :props="{ label: 'menuName', children: 'children' }"
              check-strictly
              :render-after-expand="false"
              placeholder="请选择上级菜单（不选则为顶级菜单）"
              style="width: 100%;"
          />
        </el-form-item>
        <el-form-item label="排序号">
          <el-input-number v-model="form.orderNum" :min="0" controls-position="right" />
        </el-form-item>
        <el-form-item label="路由地址" prop="path" v-if="form.menuType !== 'F'">
          <el-input v-model="form.path" placeholder="请输入路由地址" />
        </el-form-item>
        <el-form-item label="组件路径" prop="component" v-if="form.menuType === 'C'">
          <el-input v-model="form.component" placeholder="请输入组件路径，如：system/user/index" />
        </el-form-item>
        <el-form-item label="权限标识" prop="perms" v-if="form.menuType === 'F'">
          <el-input v-model="form.perms" placeholder="请输入权限标识，如：system:user:add" />
        </el-form-item>
        <el-form-item label="图标" prop="icon" v-if="form.menuType !== 'F'">
          <el-input v-model="form.icon" placeholder="请输入Element Plus图标名称" />
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="form.status">
            <el-radio :label="0">正常</el-radio>
            <el-radio :label="1">停用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialog.visible = false">取消</el-button>
          <el-button type="primary" @click="submitForm">确定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { menuApi } from '@/api'  // 添加这行

// 状态定义
const loading = ref(false)
const menuTree = ref([])
const menuTreeForSelect = ref([])
const formRef = ref()

// 对话框状态
const dialog = reactive({
  visible: false,
  title: '新增菜单',
  currentParentId: null
})

// 表单数据
const form = reactive({
  id: null,
  menuName: '',
  parentId: null,
  orderNum: 0,
  path: '',
  component: '',
  menuType: 'C',
  perms: '',
  icon: '',
  status: 0
})

// 菜单类型映射
const menuTypeMap = {
  'M': { text: '目录', type: 'primary' },
  'C': { text: '菜单', type: 'success' },
  'F': { text: '按钮', type: 'info' }
}

// 获取菜单类型文本
const getMenuTypeText = (type) => {
  return menuTypeMap[type]?.text || type
}

// 获取菜单类型标签样式
const getMenuTypeTag = (type) => {
  return menuTypeMap[type]?.type || 'default'
}

// 菜单类型变化处理
const handleMenuTypeChange = (type) => {
  // 根据类型重置相关字段
  if (type === 'F') {
    form.path = ''
    form.component = ''
    form.icon = ''
  }
}

// 加载菜单树数据
const loadMenuTree = async () => {
  loading.value = true
  try {
    const response = await menuApi.getTree()
    menuTree.value = response || []

    // 为树形选择器准备数据
    menuTreeForSelect.value = [{
      id: 0,
      menuName: '顶级菜单',
      children: menuTree.value
    }]

    console.log('加载的菜单树:', menuTree.value)
  } catch (error) {
    console.error('加载菜单树失败:', error)
    ElMessage.error('加载菜单数据失败')

    // 不使用模拟数据，只留空
    menuTree.value = []
    menuTreeForSelect.value = [{ id: 0, menuName: '顶级菜单', children: [] }]
  } finally {
    loading.value = false
  }
}

// 刷新
const refreshMenuTree = () => {
  loadMenuTree()
}

// 处理新增
const handleAdd = (row) => {
  dialog.title = row ? `在【${row.menuName}】下新增子菜单` : '新增菜单'
  dialog.currentParentId = row ? row.id : null

  // 重置表单
  Object.assign(form, {
    id: null,
    menuName: '',
    parentId: dialog.currentParentId,
    orderNum: 0,
    path: '',
    component: '',
    menuType: 'C',
    perms: '',
    icon: '',
    status: 0
  })

  dialog.visible = true
}

// 处理编辑
const handleEdit = async (row) => {
  dialog.title = '编辑菜单'

  try {
    // 先获取菜单详情
    const result = await menuApi.getDetail(row.id)
    if (result && result.id) {
      // 复制数据到表单
      Object.assign(form, { ...result })

      // 确保 parentId 是数字（如果为0或null，设置为null）
      form.parentId = form.parentId === 0 || form.parentId === '0' ? null : form.parentId

      dialog.visible = true
    } else {
      ElMessage.error('获取菜单详情失败')
    }
  } catch (error) {
    console.error('获取菜单详情失败:', error)
    ElMessage.error('获取菜单详情失败')
  }
}

// 处理删除
const handleDelete = async (id) => {
  try {
    await ElMessageBox.confirm('确定删除该菜单吗？删除后可能影响其下的子菜单和角色权限。', '警告', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    // 使用正确的API方法
    const result = await menuApi.delete(id)

    if (result && result.code === 200) {
      ElMessage.success('删除成功')
      // 重新加载菜单树
      await loadMenuTree()
    } else {
      ElMessage.error(result?.msg || '删除失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除失败:', error)
      ElMessage.error(error?.response?.data?.msg || '删除失败')
    }
  }
}

// 提交表单
const submitForm = async () => {
  if (!formRef.value) return

  try {
    // 验证必填字段
    if (!form.menuName || form.menuName.trim() === '') {
      ElMessage.error('请输入菜单名称')
      return
    }

    // 根据菜单类型验证不同字段
    if (form.menuType !== 'F') {
      if (!form.path || form.path.trim() === '') {
        ElMessage.error('请输入路由地址')
        return
      }
    }

    if (form.menuType === 'C' && (!form.component || form.component.trim() === '')) {
      ElMessage.error('请输入组件路径')
      return
    }

    if (form.menuType === 'F' && (!form.perms || form.perms.trim() === '')) {
      ElMessage.error('请输入权限标识')
      return
    }

    // 处理 parentId（如果是0或null，设置为0）
    const menuData = {
      ...form,
      parentId: form.parentId || 0
    }

    // 判断是新增还是编辑
    if (menuData.id) {
      // 编辑
      const result = await menuApi.update(menuData)
      if (result && result.code === 200) {
        ElMessage.success('更新成功')
      } else {
        ElMessage.error(result?.msg || '更新失败')
        return
      }
    } else {
      // 新增
      const result = await menuApi.add(menuData)
      if (result && result.code === 200) {
        ElMessage.success('添加成功')
      } else {
        ElMessage.error(result?.msg || '添加失败')
        return
      }
    }

    dialog.visible = false
    resetForm()
    // 重新加载菜单树
    await loadMenuTree()

  } catch (error) {
    console.error('提交菜单数据失败:', error)
    ElMessage.error(error?.response?.data?.msg || '操作失败')
  }
}

// 重置表单
const resetForm = () => {
  if (formRef.value) {
    formRef.value.resetFields()
  }
  Object.assign(form, {
    id: null,
    menuName: '',
    parentId: null,
    orderNum: 0,
    path: '',
    component: '',
    menuType: 'C',
    perms: '',
    icon: '',
    status: 0
  })
}

// 页面加载时初始化
onMounted(() => {
  loadMenuTree()
})
</script>

<style scoped>
.menu-management h2 {
  margin-bottom: 20px;
  color: #333;
}
</style>