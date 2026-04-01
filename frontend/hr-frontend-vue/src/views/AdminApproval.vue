<template>
  <div class="approval-container">
    <el-card class="approval-card">
      <template #header>
        <div class="card-header">
          <h2><i class="el-icon-s-check"></i> 待我审批的申请</h2>
          <div class="header-actions">
            <el-button type="primary" @click="refreshList">
              <i class="el-icon-refresh"></i> 刷新
            </el-button>
          </div>
        </div>
      </template>

      <!-- 筛选条件 -->
      <div class="filter-bar">
        <el-select v-model="filter.type" placeholder="申请类型" clearable>
          <el-option label="请假申请" :value="1" />
          <el-option label="费用报销" :value="2" />
          <el-option label="物品采购" :value="3" />
          <el-option label="通用申请" :value="4" />
        </el-select>
        <el-select v-model="filter.urgency" placeholder="紧急程度" clearable>
          <el-option label="普通" :value="1" />
          <el-option label="加急" :value="2" />
          <el-option label="特急" :value="3" />
        </el-select>
        <el-date-picker
            v-model="filter.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="申请开始日期"
            end-placeholder="申请结束日期"
        />
      </div>

      <!-- 申请列表 -->
      <el-table
          :data="applicationList"
          v-loading="loading"
          style="width: 100%"
          @row-click="handleRowClick"
      >
        <el-table-column prop="applicationNo" label="申请单号" width="160" fixed />
        <el-table-column label="申请类型" width="120">
          <template #default="{ row }">
            <el-tag :type="getTypeTag(row.type)">
              {{ getTypeText(row.type) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="title" label="申请标题" min-width="200" />
        <el-table-column prop="applicantName" label="申请人" width="120" />
        <el-table-column prop="deptName" label="所在部门" width="150" />
        <el-table-column prop="createTime" label="申请时间" width="180">
          <template #default="{ row }">
            {{ formatDateTime(row.createTime) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button-group>
              <el-button
                  type="success"
                  size="small"
                  @click.stop="handleApprove(row, 'approve')"
                  :loading="row.approving === 'approve'"
              >
                通过
              </el-button>
              <el-button
                  type="danger"
                  size="small"
                  @click.stop="handleApprove(row, 'reject')"
                  :loading="row.approving === 'reject'"
              >
                拒绝
              </el-button>
              <el-button
                  type="warning"
                  size="small"
                  @click.stop="handleApprove(row, 'return')"
                  :loading="row.approving === 'return'"
              >
                退回
              </el-button>
            </el-button-group>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination">
        <el-pagination
            v-model:current-page="pagination.current"
            v-model:page-size="pagination.size"
            :total="pagination.total"
            :page-sizes="[10, 20, 50, 100]"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 审批对话框 -->
    <el-dialog
        v-model="approvalDialog.visible"
        :title="`审批申请 - ${approvalDialog.title}`"
        width="600px"
    >
      <el-form :model="approvalForm" label-width="100px">
        <el-form-item label="审批意见" required>
          <el-input
              v-model="approvalForm.opinion"
              type="textarea"
              :rows="4"
              placeholder="请输入审批意见或说明..."
              maxlength="500"
              show-word-limit
          />
        </el-form-item>
        <el-form-item label="审批操作">
          <el-radio-group v-model="approvalForm.action">
            <el-radio-button label="approve">通过</el-radio-button>
            <el-radio-button label="reject">拒绝</el-radio-button>
            <el-radio-button label="return">退回修改</el-radio-button>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="approvalDialog.visible = false">取消</el-button>
          <el-button
              type="primary"
              @click="confirmApproval"
              :loading="approvalDialog.loading"
          >
            确认提交
          </el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 申请详情对话框 -->
    <el-drawer
        v-model="detailDialog.visible"
        title="申请详情"
        size="50%"
        :with-header="false"
    >
      <ApplicationDetail :application-id="detailDialog.id" />
    </el-drawer>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import ApplicationDetail from './components/ApplicationDetail.vue'
import request from '@/utils/request'
import { formatDateTime } from '@/utils/date'

// 数据
const loading = ref(false)
const applicationList = ref([])
const filter = reactive({
  type: '',
  urgency: '',
  dateRange: ''
})
const pagination = reactive({
  current: 1,
  size: 10,
  total: 0
})

// 对话框
const approvalDialog = reactive({
  visible: false,
  title: '',
  loading: false,
  currentId: null
})
const detailDialog = reactive({
  visible: false,
  id: null
})

const approvalForm = reactive({
  action: 'approve',
  opinion: ''
})

// 方法
const getTypeTag = (type) => {
  const map = { 1: 'success', 2: 'warning', 3: 'danger', 4: 'info' }
  return map[type] || 'info'
}

const getTypeText = (type) => {
  const map = { 1: '请假', 2: '报销', 3: '采购', 4: '通用' }
  return map[type] || '未知'
}

// 加载待审批列表
const loadTodoList = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.current,
      size: pagination.size,
      ...filter
    }
    const data = await request.get('/application/todo-list', { params })
    applicationList.value = data.records || []
    pagination.total = data.total || 0
  } catch (error) {
    console.error('加载待审批列表失败:', error)
  } finally {
    loading.value = false
  }
}

// 处理审批
const handleApprove = (row, action) => {
  approvalDialog.currentId = row.id
  approvalDialog.title = row.title
  approvalForm.action = action
  approvalForm.opinion = ''
  approvalDialog.visible = true
}

const confirmApproval = async () => {
  if (!approvalForm.opinion.trim()) {
    ElMessage.warning('请填写审批意见')
    return
  }

  approvalDialog.loading = true
  try {
    await request.put(`/application/approve/${approvalDialog.currentId}`, {
      action: approvalForm.action,
      opinion: approvalForm.opinion
    })

    ElMessage.success('审批操作已提交')
    approvalDialog.visible = false
    loadTodoList() // 刷新列表
  } catch (error) {
    console.error('审批提交失败:', error)
  } finally {
    approvalDialog.loading = false
  }
}

// 查看详情
const handleRowClick = (row) => {
  detailDialog.id = row.id
  detailDialog.visible = true
}

// 分页和筛选变化
const handleSizeChange = (size) => {
  pagination.size = size
  pagination.current = 1
  loadTodoList()
}

const handleCurrentChange = (page) => {
  pagination.current = page
  loadTodoList()
}

const refreshList = () => {
  loadTodoList()
}

// 监听筛选条件变化
watch(filter, () => {
  pagination.current = 1
  loadTodoList()
}, { deep: true })

// 生命周期
onMounted(() => {
  loadTodoList()
})
</script>

<style scoped>
.approval-container {
  padding: 20px;
}
.approval-card {
  margin-bottom: 20px;
}
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.filter-bar {
  margin-bottom: 20px;
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}
.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}
:deep(.el-table__row) {
  cursor: pointer;
}
:deep(.el-table__row:hover) {
  background-color: #f5f7fa;
}
</style>