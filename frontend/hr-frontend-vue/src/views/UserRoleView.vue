<!-- UserRoleView.vue -->
<template>
  <div class="user-role-page">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>用户角色分配</span>
        </div>
      </template>

      <!-- 搜索栏 -->
      <div class="search-bar">
        <el-input
            v-model="searchParams.username"
            placeholder="请输入用户名"
            style="width: 200px; margin-right: 10px;"
            @keyup.enter="searchUsers"
        />
        <el-button type="primary" @click="searchUsers">搜索</el-button>
      </div>

      <!-- 用户列表 -->
      <el-table :data="userList" style="width: 100%; margin-top: 20px;">
        <el-table-column prop="username" label="用户名" />
        <el-table-column prop="nickName" label="昵称" />
        <el-table-column prop="deptName" label="部门" />
        <el-table-column label="当前角色">
          <template #default="{ row }">
            <!-- 注意：row 现在是 Map 对象 -->
            <el-tag v-for="roleName in row.roles" :key="roleName" style="margin-right: 5px;">
              {{ roleName }}
            </el-tag>
            <span v-if="!row.roles || row.roles.length === 0">未分配角色</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="280">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="showAssignDialog(row)">分配角色</el-button>
            <el-button type="danger" size="small" @click="deleteUser(row)" style="margin-left: 8px;">删除用户</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination" v-if="total > 0">
        <el-pagination
            v-model:current-page="searchParams.page"
            v-model:page-size="searchParams.size"
            :total="total"
            :page-sizes="[10, 20, 50, 100]"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="searchUsers"
            @current-change="searchUsers"
        />
      </div>
    </el-card>

    <!-- 分配角色对话框 -->
    <el-dialog v-model="assignDialogVisible" :title="`为用户【${selectedUser?.username}】分配角色`" width="500px">
      <el-transfer
          v-model="assignedRoleIds"
          :data="roleOptions"
          :titles="['可用角色', '已分配角色']"
          :props="{ key: 'id', label: 'roleName' }"
      />
      <template #footer>
        <el-button @click="assignDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="assigning" @click="assignRoles">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { userApi, roleApi } from '@/api'
import request from '@/utils/request'

// 数据
const userList = ref([])
const roleOptions = ref([])
const selectedUser = ref(null)
const assignedRoleIds = ref([])

// 对话框控制
const assignDialogVisible = ref(false)
const assigning = ref(false)

// 分页参数
const searchParams = reactive({
  username: '',
  page: 1,
  size: 10
})

const total = ref(0)

// 搜索用户
const searchUsers = async () => {
  try {
    // 直接使用request调用用户分页接口
    const response = await request.get('/user/page', {
      params: {
        page: searchParams.page,
        size: searchParams.size,
        username: searchParams.username
      }
    })
    userList.value = response.records || []
    total.value = response.total || 0
  } catch (error) {
    console.error('搜索用户失败:', error)
    ElMessage.error('搜索用户失败')
  }
}

// 加载角色选项
const loadRoleOptions = async () => {
  try {
    const response = await roleApi.getList()
    roleOptions.value = response.map(role => ({
      id: role.id,
      roleName: role.roleName
    }))
  } catch (error) {
    ElMessage.error('加载角色列表失败')
  }
}

// 显示分配对话框
const showAssignDialog = async (user) => {
  selectedUser.value = user

  // 加载用户当前角色
  try {
    const response = await userApi.getUserRoles(user.id)
    assignedRoleIds.value = response.map(role => role.id)
    assignDialogVisible.value = true
  } catch (error) {
    ElMessage.error('加载用户角色失败')
    ElMessage.error('加载用户角色失败')
  }
}

// 分配角色
const assignRoles = async () => {
  if (!selectedUser.value) return

  assigning.value = true
  try {
    await userApi.assignRoles(selectedUser.value.id, assignedRoleIds.value)
    ElMessage.success('角色分配成功')
    assignDialogVisible.value = false

    // 重新加载用户列表
    await searchUsers()
  } catch (error) {
    ElMessage.error('角色分配失败')
  } finally {
    assigning.value = false
  }
}

// 删除用户
const deleteUser = async (user) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除用户【${user.username}】吗？删除后将无法恢复！`,
      '确认删除',
      {
        confirmButtonText: '确定删除',
        cancelButtonText: '取消',
        type: 'warning',
        dangerMode: true
      }
    )

    await request.delete(`/user/delete/${user.id}`)
    ElMessage.success('用户删除成功')
    await searchUsers()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败: ' + (error.message || '未知错误'))
    }
  }
}

// 初始化
onMounted(() => {
  searchUsers()
  loadRoleOptions()
})
</script>

<style scoped>
.user-role-page {
  padding: 20px;
}

.card-header {
  font-weight: bold;
  font-size: 16px;
}

.search-bar {
  margin-bottom: 20px;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}
</style>