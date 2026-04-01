<!-- RolePermissionView.vue -->
<template>
  <div class="role-permission-page">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>角色权限管理</span>
        </div>
      </template>

      <el-row :gutter="20">
        <!-- 左侧角色列表 -->
        <el-col :span="8">
          <div class="role-list">
            <div class="list-header">
              <h3>角色列表</h3>
              <el-button type="primary" size="small" @click="showAddRoleDialog">新增角色</el-button>
            </div>
            <el-table :data="roles" highlight-current-row @current-change="handleRoleSelect">
              <el-table-column prop="roleName" label="角色名称" />
              <el-table-column prop="roleKey" label="角色标识" />
              <el-table-column label="状态">
                <template #default="{ row }">
                  <el-tag :type="row.status === 0 ? 'success' : 'danger'">
                    {{ row.status === 0 ? '启用' : '禁用' }}
                  </el-tag>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-col>

        <!-- 右侧权限分配 -->
        <el-col :span="16">
          <div class="permission-assign" v-if="selectedRole">
            <div class="assign-header">
              <h3>权限分配 - {{ selectedRole.roleName }}</h3>
              <el-button type="primary" :loading="saving" @click="savePermissions">保存权限</el-button>
            </div>

            <el-tree
                ref="treeRef"
                :data="menuTree"
                show-checkbox
                node-key="id"
                :props="treeProps"
                :default-checked-keys="checkedKeys"
            />
          </div>
          <div v-else class="empty-tip">
            <el-empty description="请选择左侧的角色" />
          </div>
        </el-col>
      </el-row>
    </el-card>

    <!-- 新增角色对话框 -->
    <el-dialog v-model="addRoleDialogVisible" title="新增角色" width="500px">
      <el-form :model="newRoleForm" :rules="roleRules" ref="roleFormRef">
        <el-form-item label="角色名称" prop="roleName">
          <el-input v-model="newRoleForm.roleName" />
        </el-form-item>
        <el-form-item label="角色标识" prop="roleKey">
          <el-input v-model="newRoleForm.roleKey" />
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input v-model="newRoleForm.description" type="textarea" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="addRoleDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="addRole">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, nextTick } from 'vue' // 添加 nextTick
import { ElMessage } from 'element-plus'
import { roleApi, menuApi } from '@/api'

const treeRef = ref()
const roleFormRef = ref()

// 数据
const roles = ref([])
const menuTree = ref([])
const selectedRole = ref(null)
const checkedKeys = ref([])

// 对话框
const addRoleDialogVisible = ref(false)
const saving = ref(false)

// 表单
const newRoleForm = reactive({
  roleName: '',
  roleKey: '',
  description: ''
})

const roleRules = {
  roleName: [{ required: true, message: '请输入角色名称', trigger: 'blur' }],
  roleKey: [{ required: true, message: '请输入角色标识', trigger: 'blur' }]
}

const treeProps = {
  children: 'children',
  label: 'menuName'
}

// 加载角色列表
const loadRoles = async () => {
  try {
    const response = await roleApi.getList()
    roles.value = response
  } catch (error) {
    ElMessage.error('加载角色列表失败')
    console.error('加载角色列表失败:', error)
  }
}

// 加载菜单树
const loadMenuTree = async () => {
  try {
    const response = await menuApi.getTree()
    menuTree.value = response
  } catch (error) {
    ElMessage.error('加载菜单树失败')
    console.error('加载菜单树失败:', error)
  }
}

// 选择角色
const handleRoleSelect = async (role) => {
  if (!role) return

  selectedRole.value = role
  checkedKeys.value = [] // 先清空已选中的key

  // 加载该角色已分配的权限
  try {
    const response = await roleApi.getRoleMenus(role.id)
    checkedKeys.value = response || []

    // 等待DOM更新后设置选中状态
    await nextTick()
    if (treeRef.value) {
      treeRef.value.setCheckedKeys(checkedKeys.value)
    }
  } catch (error) {
    ElMessage.error('加载角色权限失败')
    console.error('加载角色权限失败:', error)
  }
}

// 保存权限
const savePermissions = async () => {
  if (!selectedRole.value) {
    ElMessage.warning('请先选择角色')
    return
  }

  // 获取已勾选的节点（包含半选中的父节点）
  const checkedKeys = treeRef.value.getCheckedKeys()
  // 获取半选中的节点
  const halfCheckedKeys = treeRef.value.getHalfCheckedKeys()
  // 合并所有选中的菜单ID
  const menuIds = [...checkedKeys, ...halfCheckedKeys]

  saving.value = true
  try {
    await roleApi.assignMenus(selectedRole.value.id, menuIds)
    ElMessage.success('权限保存成功')
  } catch (error) {
    ElMessage.error('保存权限失败')
    console.error('保存权限失败:', error)
  } finally {
    saving.value = false
  }
}

// 显示新增角色对话框
const showAddRoleDialog = () => {
  addRoleDialogVisible.value = true
}

// 新增角色
const addRole = async () => {
  try {
    await roleFormRef.value.validate()

    await roleApi.add(newRoleForm)
    ElMessage.success('角色添加成功')
    addRoleDialogVisible.value = false

    // 重置表单
    Object.assign(newRoleForm, {
      roleName: '',
      roleKey: '',
      description: ''
    })

    // 重新加载角色列表
    await loadRoles()
  } catch (error) {
    if (error.response?.data) {
      ElMessage.error(error.response.data)
    } else {
      ElMessage.error('角色添加失败')
    }
    console.error('角色添加失败:', error)
  }
}

// 初始化
onMounted(() => {
  loadRoles()
  loadMenuTree()
})
</script>

<style scoped>
.role-permission-page {
  padding: 20px;
}

.card-header {
  font-weight: bold;
  font-size: 16px;
}

.role-list {
  border-right: 1px solid #e4e7ed;
  padding-right: 20px;
  height: 600px;
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.list-header h3 {
  margin: 0;
}

.permission-assign {
  padding-left: 20px;
  height: 600px;
  display: flex;
  flex-direction: column;
}

.assign-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.assign-header h3 {
  margin: 0;
}

/* 添加树形组件样式 */
:deep(.el-tree) {
  flex: 1;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  padding: 10px;
  overflow-y: auto;
}

/* 设置树形组件滚动区域 */
:deep(.el-tree__empty-block) {
  min-height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* 树节点样式 */
:deep(.el-tree-node__content) {
  height: 36px;
  line-height: 36px;
}

/* 复选框样式 */
:deep(.el-checkbox) {
  margin-right: 8px;
}

.empty-tip {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 300px;
}
</style>