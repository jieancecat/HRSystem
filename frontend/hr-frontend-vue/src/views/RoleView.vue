<template>
  <div class="role-management">
    <h2>角色管理</h2>

    <!-- 搜索区域 -->
    <el-card style="margin-bottom: 20px;">
      <el-form :inline="true" :model="searchForm">
        <el-form-item label="角色名称">
          <el-input v-model="searchForm.roleName" placeholder="请输入角色名称" clearable />
        </el-form-item>
        <el-form-item label="角色标识">
          <el-input v-model="searchForm.roleKey" placeholder="请输入角色标识" clearable />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable>
            <el-option label="正常" value="0" />
            <el-option label="停用" value="1" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="loadRoleData">查询</el-button>
          <el-button @click="resetSearch">重置</el-button>
          <el-button type="success" @click="handleAdd">新增角色</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 角色表格 -->
    <el-card>
      <el-table :data="roleList" v-loading="loading" border stripe style="width: 100%">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="roleName" label="角色名称" />
        <el-table-column prop="roleKey" label="角色标识" />
        <el-table-column prop="description" label="描述" />
        <el-table-column prop="createTime" label="创建时间" />
        <el-table-column label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === 0 ? 'success' : 'danger'">
              {{ row.status === 0 ? '正常' : '停用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="250">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="handleEdit(row)">编辑</el-button>
            <el-button type="warning" size="small" @click="handleAssignMenu(row)">分配权限</el-button>
            <el-button type="danger" size="small" @click="handleDelete(row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div style="margin-top: 20px; display: flex; justify-content: center;">
        <el-pagination
            v-model:current-page="currentPage"
            v-model:page-size="pageSize"
            :page-sizes="[10, 20, 30, 50]"
            :total="total"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="loadRoleData"
            @current-change="loadRoleData"
        />
      </div>
    </el-card>

    <!-- 新增/编辑对话框 -->
    <el-dialog
        v-model="dialogVisible"
        :title="isEdit ? '编辑角色' : '新增角色'"
        width="500px"
        @close="resetForm"
    >
      <el-form :model="roleForm" ref="roleFormRef" label-width="100px">
        <el-form-item label="角色名称" prop="roleName" required>
          <el-input v-model="roleForm.roleName" placeholder="请输入角色名称" />
        </el-form-item>
        <el-form-item label="角色标识" prop="roleKey" required>
          <el-input v-model="roleForm.roleKey" placeholder="请输入角色标识" />
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input v-model="roleForm.description" type="textarea" :rows="3" placeholder="请输入角色描述" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="roleForm.status">
            <el-radio :label="0">正常</el-radio>
            <el-radio :label="1">停用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitForm">确定</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 分配菜单权限对话框 -->
    <el-dialog
        v-model="assignDialogVisible"
        title="分配菜单权限"
        width="600px"
    >
      <el-tree
          ref="menuTreeRef"
          :data="menuTreeData"
          show-checkbox
          node-key="id"
          :props="{ label: 'menuName', children: 'children' }"
          :default-checked-keys="checkedMenuKeys"
      />
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="assignDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitAssignMenu">确定分配</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import request from '@/utils/request'

// 状态定义
const loading = ref(false)
const roleList = ref([])
const dialogVisible = ref(false)
const assignDialogVisible = ref(false)
const isEdit = ref(false)
const roleFormRef = ref()
const menuTreeRef = ref()

// 搜索表单
const searchForm = reactive({
  roleName: '',
  roleKey: '',
  status: ''
})

// 角色表单
const roleForm = reactive({
  id: null,
  roleName: '',
  roleKey: '',
  description: '',
  status: 0
})

// 菜单树数据
const menuTreeData = ref([])
const checkedMenuKeys = ref([])
const currentRoleId = ref(null)

// 分页
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

// 加载角色数据
const loadRoleData = async () => {
  loading.value = true
  try {
    const params = {
      page: currentPage.value,
      size: pageSize.value,
      roleName: searchForm.roleName,
      roleKey: searchForm.roleKey,
      status: searchForm.status
    }
    const data = await request.get('/system/role/page', { params })
    roleList.value = data.records || []
    total.value = data.total || 0
  } catch (error) {
    console.error('加载角色数据失败:', error)
    ElMessage.error('加载角色数据失败')
    // 使用模拟数据用于测试
    roleList.value = [
      { id: 1, roleName: '超级管理员', roleKey: 'admin', description: '拥有所有权限', status: 0, createTime: '2024-01-01' },
      { id: 2, roleName: '部门经理', roleKey: 'manager', description: '部门管理权限', status: 0, createTime: '2024-01-01' },
      { id: 3, roleName: '普通员工', roleKey: 'employee', description: '普通员工权限', status: 0, createTime: '2024-01-01' }
    ]
    total.value = roleList.value.length
  } finally {
    loading.value = false
  }
}

// 加载菜单树
const loadMenuTree = async () => {
  try {
    const data = await request.get('/system/menu/tree')
    menuTreeData.value = data || []
  } catch (error) {
    console.error('加载菜单树失败:', error)
    // 使用模拟数据
    menuTreeData.value = [
      {
        id: 1,
        menuName: '系统管理',
        children: [
          { id: 2, menuName: '用户管理' },
          { id: 3, menuName: '角色管理' },
          { id: 4, menuName: '菜单管理' },
          { id: 5, menuName: '部门管理' }
        ]
      }
    ]
  }
}

// 加载角色已有菜单权限
const loadRoleMenus = async (roleId) => {
  try {
    const data = await request.get(`/system/role/${roleId}/menus`)
    checkedMenuKeys.value = data || []
  } catch (error) {
    console.error('加载角色菜单权限失败:', error)
    checkedMenuKeys.value = []
  }
}

// 新增角色
const handleAdd = () => {
  isEdit.value = false
  dialogVisible.value = true
}

// 编辑角色
const handleEdit = (row) => {
  isEdit.value = true
  Object.assign(roleForm, row)
  dialogVisible.value = true
}

// 分配权限
const handleAssignMenu = async (row) => {
  currentRoleId.value = row.id
  await loadMenuTree()
  await loadRoleMenus(row.id)
  assignDialogVisible.value = true
}

// 删除角色
const handleDelete = async (id) => {
  try {
    await ElMessageBox.confirm('确定删除该角色吗？', '警告', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await request.delete(`/system/role/${id}`)
    ElMessage.success('删除成功')
    loadRoleData()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除失败:', error)
      ElMessage.error('删除失败')
    }
  }
}

// 提交表单
const submitForm = async () => {
  if (!roleFormRef.value) return

  try {
    if (isEdit.value) {
      await request.put('/system/role', roleForm)
      ElMessage.success('更新成功')
    } else {
      await request.post('/system/role', roleForm)
      ElMessage.success('添加成功')
    }

    dialogVisible.value = false
    resetForm()
    loadRoleData()
  } catch (error) {
    console.error('提交表单失败:', error)
  }
}

// 提交菜单分配
const submitAssignMenu = async () => {
  try {
    const checkedKeys = menuTreeRef.value.getCheckedKeys()
    const halfCheckedKeys = menuTreeRef.value.getHalfCheckedKeys()
    const allCheckedKeys = [...checkedKeys, ...halfCheckedKeys]

    await request.post(`/system/role/${currentRoleId.value}/menus`, allCheckedKeys)
    ElMessage.success('权限分配成功')
    assignDialogVisible.value = false
  } catch (error) {
    console.error('分配菜单权限失败:', error)
    ElMessage.error('分配菜单权限失败')
  }
}

// 重置搜索
const resetSearch = () => {
  Object.keys(searchForm).forEach(key => {
    searchForm[key] = ''
  })
  currentPage.value = 1
  loadRoleData()
}

// 重置表单
const resetForm = () => {
  if (roleFormRef.value) {
    roleFormRef.value.resetFields()
  }
  Object.keys(roleForm).forEach(key => {
    roleForm[key] = ''
  })
  roleForm.id = null
  roleForm.status = 0
  isEdit.value = false
}

// 页面加载时初始化
onMounted(() => {
  loadRoleData()
  loadMenuTree()
})
</script>

<style scoped>
.role-management h2 {
  margin-bottom: 20px;
  color: #333;
}
</style>