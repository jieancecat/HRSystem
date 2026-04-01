<template>
  <div class="dept-management">
    <h2>部门管理</h2>

    <!-- 操作栏 -->
    <el-card style="margin-bottom: 20px;">
      <el-button type="primary" @click="handleAdd(null)">新增部门</el-button>
      <el-button @click="refreshDeptTree">刷新</el-button>
    </el-card>

    <!-- 部门树形表格 -->
    <el-card>
      <el-table
          :data="deptTree"
          row-key="id"
          border
          default-expand-all
          :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
          v-loading="loading"
      >
        <el-table-column prop="deptName" label="部门名称" width="300">
          <template #default="{ row }">
            <span style="margin-left: 10px;">{{ row.deptName }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="leader" label="负责人" width="120" />
        <el-table-column prop="phone" label="联系电话" width="150" />
        <el-table-column prop="email" label="邮箱" width="180" />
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
            <el-button type="primary" size="small" @click="handleAdd(row)">添加子部门</el-button>
            <el-button type="warning" size="small" @click="handleEdit(row)">编辑</el-button>
            <el-button type="danger" size="small" @click="handleDelete(row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 新增/编辑部门对话框 -->
    <el-dialog
        v-model="dialog.visible"
        :title="dialog.title"
        width="600px"
        @close="resetForm"
        class="dept-dialog"
    >
      <el-form :model="form" ref="formRef" :rules="rules" label-width="100px">
        <el-form-item label="部门名称" prop="deptName">
          <el-input v-model="form.deptName" placeholder="请输入部门名称" />
        </el-form-item>
        <el-form-item label="上级部门">
          <!-- 树形选择器，用于选择父部门 -->
          <el-tree-select
              v-model="form.parentId"
              :data="deptTreeForSelect"
              :props="{ label: 'deptName', children: 'children' }"
              check-strictly
              :render-after-expand="false"
              placeholder="请选择上级部门（不选则为顶级部门）"
              style="width: 100%;"
              popper-class="dept-tree-select-popper"
          />
        </el-form-item>
        <el-form-item label="负责人">
          <el-input v-model="form.leader" placeholder="请输入负责人姓名" />
        </el-form-item>
        <el-form-item label="联系电话">
          <el-input v-model="form.phone" placeholder="请输入联系电话" />
        </el-form-item>
        <el-form-item label="邮箱">
          <el-input v-model="form.email" type="email" placeholder="请输入邮箱" />
        </el-form-item>
        <el-form-item label="排序号">
          <el-input-number v-model="form.orderNum" :min="0" controls-position="right" />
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
// 1. 导入我们封装的部门API
import { deptApi } from '@/api/dept'

// 2. 定义响应式状态
const loading = ref(false)
const deptTree = ref([])
const deptTreeForSelect = ref([])
const formRef = ref()

// 对话框状态
const dialog = reactive({
  visible: false,
  title: '新增部门',
  currentParentId: null
})

// 表单数据
const form = reactive({
  id: null,
  deptName: '',
  parentId: null,
  leader: '',
  phone: '',
  email: '',
  orderNum: 0,
  status: 0
})

// 表单验证规则
const rules = {
  deptName: [
    { required: true, message: '请输入部门名称', trigger: 'blur' },
    { min: 2, max: 20, message: '长度在 2 到 20 个字符', trigger: 'blur' }
  ]
}

// 3. 定义方法
// 加载部门树数据
const loadDeptTree = async () => {
  loading.value = true
  try {
    console.log('开始请求部门数据...')

    // 使用 deptApi.getTree() 方法
    const data = await deptApi.getTree()
    console.log('deptApi.getTree() 返回:', data)

    deptTree.value = data || []
    // 为树形选择器准备数据
    deptTreeForSelect.value = [{ id: 0, deptName: '顶级部门', children: data }]
  } catch (error) {
    console.error('加载部门树失败:', error)
    ElMessage.error('加载部门数据失败: ' + error.message)

    // 如果失败，使用模拟数据
    const mockData = [
      { id: 1, deptName: '总公司', parentId: 0, orderNum: 1, status: 0, children: [] },
      { id: 2, deptName: '技术部', parentId: 1, orderNum: 1, status: 0, children: [] },
      { id: 3, deptName: '人事部', parentId: 1, orderNum: 2, status: 0, children: [] },
      { id: 4, deptName: '财务部', parentId: 1, orderNum: 3, status: 0, children: [] }
    ]
    deptTree.value = mockData
    deptTreeForSelect.value = [{ id: 0, deptName: '顶级部门', children: mockData }]

    ElMessage.warning('使用模拟数据，请检查后端接口')
  } finally {
    loading.value = false
  }
}

// 刷新
const refreshDeptTree = () => {
  loadDeptTree()
}

// 处理新增
const handleAdd = (row) => {
  dialog.title = row ? `在【${row.deptName}】下新增子部门` : '新增部门'
  dialog.currentParentId = row ? row.id : null

  Object.assign(form, {
    id: null,
    deptName: '',
    parentId: dialog.currentParentId,
    leader: '',
    phone: '',
    email: '',
    orderNum: 0,
    status: 0
  })

  dialog.visible = true
}

// 处理编辑
const handleEdit = (row) => {
  dialog.title = '编辑部门'
  Object.assign(form, { ...row })
  dialog.visible = true
}

// 处理删除
const handleDelete = async (id) => {
  try {
    await ElMessageBox.confirm('确定删除该部门吗？删除后可能影响其下的子部门和用户。', '警告', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    await deptApi.delete(id)
    ElMessage.success('删除成功')
    loadDeptTree()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除失败:', error)
      ElMessage.error('删除失败: ' + (error.message || '未知错误'))
    }
  }
}

// 提交表单
const submitForm = async () => {
  if (!formRef.value) return
  const valid = await formRef.value.validate()
  if (!valid) return

  try {
    if (form.id) {
      // 编辑
      await deptApi.update(form)
      ElMessage.success('更新成功')
    } else {
      // 新增
      await deptApi.add(form)
      ElMessage.success('添加成功')
    }

    dialog.visible = false
    resetForm()
    loadDeptTree()

  } catch (error) {
    console.error('提交部门数据失败:', error)
    ElMessage.error('提交失败: ' + (error.message || '未知错误'))
  }
}

// 重置表单
const resetForm = () => {
  if (formRef.value) {
    formRef.value.resetFields()
  }
  Object.assign(form, {
    id: null,
    deptName: '',
    parentId: null,
    leader: '',
    phone: '',
    email: '',
    orderNum: 0,
    status: 0
  })
}

// 4. 生命周期钩子
onMounted(() => {
  loadDeptTree()
})
</script>

<style scoped>
.dept-management h2 {
  margin-bottom: 20px;
  color: #333;
}

/* 可以添加一些自定义样式，例如调整树形表格的缩进 */
.el-table :deep(.el-table__row) .el-table__cell .cell {
  display: flex;
  align-items: center;
}

/* 调整对话框样式 */
:deep(.dept-dialog .el-dialog__body) {
  padding: 20px;
  max-height: 70vh;  /* 限制最大高度 */
  overflow-y: auto;  /* 添加滚动条 */
}

/* 针对树形选择器的特殊样式 */
:deep(.dept-tree-select-popper) {
  max-height: 300px;  /* 限制下拉框最大高度 */
  overflow-y: auto;   /* 添加滚动条 */
}

:deep(.dept-tree-select-popper .el-tree) {
  max-height: 280px;
  overflow-y: auto;
}

/* 确保树形选择器的节点文字不换行 */
:deep(.dept-tree-select-popper .el-tree-node__label) {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* 调整表单布局 */
:deep(.dept-dialog .el-form-item) {
  margin-bottom: 18px;
}

:deep(.dept-dialog .el-input),
:deep(.dept-dialog .el-tree-select) {
  width: 100%;
}

/* 调整单选按钮组间距 */
:deep(.dept-dialog .el-radio-group) {
  display: flex;
  gap: 20px;
}
</style>