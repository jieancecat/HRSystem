<template>
  <div class="user-management">
    <h2>用户管理</h2>

    <!-- 搜索区域 -->
    <el-card style="margin-bottom: 20px;">
      <el-form :inline="true" :model="searchForm">
        <el-form-item label="用户名">
          <el-input v-model="searchForm.username" placeholder="请输入用户名" clearable style="width: 180px;"/>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable style="width: 120px;">
            <el-option label="正常" value="0" />
            <el-option label="禁用" value="1" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="loadUserData">查询</el-button>
          <el-button @click="resetSearch">重置</el-button>
          <el-button type="success" @click="handleAdd">新增用户</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 用户表格 -->
    <el-card>
      <el-table :data="userList" v-loading="loading" border stripe style="width: 100%">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="username" label="用户名" />
        <el-table-column prop="nickName" label="昵称" />
        <el-table-column prop="email" label="邮箱" />
        <el-table-column prop="deptName" label="部门" />
        <el-table-column prop="createTime" label="创建时间" />
        <el-table-column label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === 0 ? 'success' : 'danger'">
              {{ row.status === 0 ? '正常' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="handleEdit(row)">编辑</el-button>
            <el-button type="danger" size="small" @click="handleDelete(row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div style="margin-top: 20px; display: flex; justify-content: center;">
        <el-pagination
            v-model:current-page="currentPage"
            v-model:page-size="pageSize"
            :page-sizes="smartPageSizes"
            :total="total"
            :pager-count="5"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 新增/编辑对话框 -->
    <el-dialog
        v-model="dialogVisible"
        :title="isEdit ? '编辑用户' : '新增用户'"
        width="500px"
        @close="resetForm"
    >
      <el-form :model="userForm" ref="userFormRef" label-width="80px">
        <el-form-item label="用户名" prop="username" required>
          <el-input v-model="userForm.username" />
        </el-form-item>
        <el-form-item label="密码" prop="password" required v-if="!isEdit">
          <el-input v-model="userForm.password" type="password" />
        </el-form-item>
        <el-form-item label="昵称" prop="nickName">
          <el-input v-model="userForm.nickName" />
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="userForm.email" type="email" />
        </el-form-item>
        <el-form-item label="部门" prop="deptId">
          <el-select v-model="userForm.deptId" placeholder="请选择部门" style="width: 100%;">
            <el-option v-for="dept in deptOptions" :key="dept.id" :label="dept.deptName" :value="dept.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="userForm.status">
            <el-radio :label="0">正常</el-radio>
            <el-radio :label="1">禁用</el-radio>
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
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
// 注意：这里使用的是我们封装的 request 工具
import request from '@/utils/request'


// 状态定义
const loading = ref(false)
const userList = ref([])
const deptOptions = ref([])
const dialogVisible = ref(false)
const isEdit = ref(false)
const userFormRef = ref()

// 搜索表单
const searchForm = reactive({
  username: '',
  status: ''
})

// 用户表单
const userForm = reactive({
  id: null,
  username: '',
  password: '',
  nickName: '',
  email: '',
  deptId: '',
  status: 0
})

// 分页
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

// 加载用户数据
const loadUserData = async () => {
  loading.value = true
  try {
    // 确保页码从1开始，如果后端从0开始需要转换
    const params = {
      page: currentPage.value,  // 页码（从1开始）
      size: pageSize.value,
      username: searchForm.username,
      status: searchForm.status
    }

    const data = await request.get('/user/page', { params })
    userList.value = data.records || []
    total.value = data.total || 0

    // 如果请求的页码大于总页数，自动跳转到最后一页
    const totalPages = Math.ceil(total.value / pageSize.value)
    if (currentPage.value > totalPages && totalPages > 0) {
      currentPage.value = totalPages
      await loadUserData() // 重新加载最后一页的数据
    }
  } catch (error) {
    console.error('加载用户数据失败:', error)
    ElMessage.error('加载用户数据失败')
  } finally {
    loading.value = false
  }
}

// 加载部门选项（用于下拉选择）
const loadDeptOptions = async () => {
  try {
    const data = await request.get('/dept/list')
    deptOptions.value = data || []
  } catch (error) {
    console.error('加载部门选项失败:', error)
    deptOptions.value = [
      { id: 1, deptName: '技术部' },
      { id: 2, deptName: '市场部' },
      { id: 3, deptName: '人力资源部' }
    ]
  }
}

const smartPageSizes = computed(() => {
  const totalRecords = total.value

  // 如果还没有数据或数据很少，返回默认选项
  if (!totalRecords || totalRecords <= 0) {
    return [10, 20, 30, 50]
  }

  // 创建选项集合（使用Set避免重复）
  const options = new Set()

  // 始终添加10
  options.add(10)

  // 根据数据量智能添加其他选项
  if (totalRecords > 10) {
    options.add(20)
  }

  if (totalRecords > 20) {
    options.add(30)
  }

  if (totalRecords > 30) {
    options.add(50)
  }

  // 如果总数据量在50-100之间，添加总数据量作为选项
  if (totalRecords > 50 && totalRecords <= 100) {
    options.add(totalRecords)
  }

  // 如果数据量很大，添加100作为选项
  if (totalRecords > 100) {
    options.add(100)
  }

  // 转换为数组并排序
  return Array.from(options).sort((a, b) => a - b)
})

// 处理每页大小改变
const handleSizeChange = (size) => {
  pageSize.value = size
  currentPage.value = 1 // 重置到第一页
  loadUserData()
}

// 处理当前页改变
const handleCurrentChange = (page) => {
  currentPage.value = page
  loadUserData()
}

// 新增用户
const handleAdd = () => {
  isEdit.value = false
  dialogVisible.value = true
}

// 编辑用户
const handleEdit = (row) => {
  isEdit.value = true
  Object.assign(userForm, row)
  dialogVisible.value = true
}

// 删除用户
const handleDelete = async (id) => {
  try {
    await ElMessageBox.confirm('确定删除该用户吗？', '警告', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await request.delete(`/user/delete/${id}`)
    ElMessage.success('删除成功')
    loadUserData()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除失败:', error)
      ElMessage.error('删除失败')
    }
  }
}

// 提交表单（新增或编辑）
const submitForm = async () => {
  if (!userFormRef.value) return

  try {
    // 验证表单
    await userFormRef.value.validate()

    if (isEdit.value) {
      // 编辑用户
      await request.put('/user/update', userForm)
      ElMessage.success('更新成功')
    } else {
      // 新增用户
      await request.post('/user/add', userForm)
      ElMessage.success('添加成功')
    }

    dialogVisible.value = false
    resetForm()
    loadUserData()

  } catch (error) {
    console.error('提交表单失败:', error)
    // 错误信息已经在 request 拦截器中处理，这里可以不再显示
  }
}

// 重置搜索表单
const resetSearch = () => {
  Object.keys(searchForm).forEach(key => {
    searchForm[key] = ''
  })
  currentPage.value = 1
  loadUserData()
}

// 重置用户表单
const resetForm = () => {
  if (userFormRef.value) {
    userFormRef.value.resetFields()
  }
  Object.keys(userForm).forEach(key => {
    userForm[key] = ''
  })
  userForm.id = null
  userForm.status = 0
  isEdit.value = false
}

// 页面加载时初始化
onMounted(() => {
  loadUserData()
  loadDeptOptions()
})
</script>

<style scoped>
.user-management h2 {
  margin-bottom: 20px;
  color: #333;
}
</style>