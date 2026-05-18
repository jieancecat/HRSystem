<template>
  <div class="leave-container">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>假期申请</span>
          <el-button v-if="!userStore.isAdmin" @click="showApplyDialog = true" type="primary" icon="el-icon-plus">申请请假</el-button>
        </div>
      </template>

      <div class="leave-stats" v-if="leaveList.length > 0">
        <div class="stat-card">
          <div class="stat-icon pending">
            <el-icon :size="24"><Clock /></el-icon>
          </div>
          <div class="stat-info">
            <span class="stat-value">{{ pendingCount }}</span>
            <span class="stat-label">待审批</span>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon approved">
            <el-icon :size="24"><CircleCheck /></el-icon>
          </div>
          <div class="stat-info">
            <span class="stat-value">{{ approvedCount }}</span>
            <span class="stat-label">已通过</span>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon rejected">
            <el-icon :size="24"><CircleClose /></el-icon>
          </div>
          <div class="stat-info">
            <span class="stat-value">{{ rejectedCount }}</span>
            <span class="stat-label">已拒绝</span>
          </div>
        </div>
      </div>

      <div v-if="leaveList.length === 0" class="empty-state">
        <el-empty description="暂无请假记录" />
      </div>

      <el-table v-else :data="leaveList" border stripe class="mt-4">
        <el-table-column prop="userName" label="申请人" width="100" align="center">
          <template #default="scope">{{ scope.row.userName || '-' }}</template>
        </el-table-column>
        <el-table-column prop="leaveType" label="假期类型" width="100" align="center">
          <template #default="scope">
            <el-tag size="small" :type="getLeaveTypeTag(scope.row.leaveType)">
              {{ getLeaveTypeText(scope.row.leaveType) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="startDate" label="开始日期" width="120" align="center" />
        <el-table-column prop="endDate" label="结束日期" width="120" align="center" />
        <el-table-column prop="days" label="天数" width="80" align="center" />
        <el-table-column prop="reason" label="请假理由" min-width="150" />
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="scope">
            <el-tag :type="getStatusType(scope.row.status)" size="small">
              {{ getStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="approverName" label="审批人" width="100" align="center">
          <template #default="scope">{{ scope.row.approverName || '-' }}</template>
        </el-table-column>
        <el-table-column prop="approveComment" label="审批意见" min-width="150">
          <template #default="scope">{{ scope.row.approveComment || '-' }}</template>
        </el-table-column>
        <el-table-column prop="createTime" label="申请时间" width="180" align="center">
          <template #default="scope">
            {{ formatDate(scope.row.createTime) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" align="center">
          <template #default="scope">
            <el-button v-if="scope.row.status === 0" @click="handleCancel(scope.row.id)" size="small" type="warning">
              撤销
            </el-button>
            <el-button v-if="scope.row.status === 3 || scope.row.status === 1" @click="handleDelete(scope.row.id)" size="small" type="danger">
              删除
            </el-button>
            <span v-if="scope.row.status !== 0 && scope.row.status !== 3 && scope.row.status !== 1" class="text-gray-400">-</span>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog title="申请请假" v-model="showApplyDialog" width="520px" destroy-on-close>
      <el-form :model="applyForm" label-width="100px" class="leave-form">
        <el-form-item label="假期类型" prop="leaveType" required>
          <el-select v-model="applyForm.leaveType" placeholder="请选择假期类型" class="w-full">
            <el-option v-for="type in leaveTypes" :key="type.value" :label="type.label" :value="type.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="请假时间" prop="dateRange" required>
          <el-date-picker
            v-model="applyForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            class="w-full"
            :disabled-date="disabledDate"
          />
        </el-form-item>
        <el-form-item label="审批人" prop="approverId" required>
          <el-select v-model="applyForm.approverId" placeholder="请选择审批人" class="w-full">
            <el-option v-for="approver in approvers" :key="approver.id" :label="`${approver.name} - ${approver.deptName || '无部门'}`" :value="approver.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="紧急程度" prop="urgency">
          <el-select v-model="applyForm.urgency" placeholder="请选择紧急程度" class="w-full">
            <el-option label="普通" :value="1" />
            <el-option label="紧急" :value="2" />
            <el-option label="非常紧急" :value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="请假理由" prop="reason" required>
          <el-input v-model="applyForm.reason" type="textarea" placeholder="请详细描述请假原因" rows="4" />
        </el-form-item>
        <el-form-item label="联系人方式" prop="contact">
          <el-input v-model="applyForm.contact" placeholder="请填写紧急联系方式（选填）" />
        </el-form-item>
        <el-form-item>
          <div class="days-summary">
            <span class="days-label">预计请假天数：</span>
            <span class="days-value">{{ totalDays }} 天</span>
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showApplyDialog = false">取消</el-button>
        <el-button @click="handleApply" type="primary">提交申请</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Clock, CircleCheck, CircleClose } from '@element-plus/icons-vue'
import request from '@/utils/request'
import dayjs from 'dayjs'
import { useUserStore } from '@/stores/userStore'

const userStore = useUserStore()
const leaveList = ref([])
const showApplyDialog = ref(false)
const approvers = ref([])

const applyForm = ref({
  leaveType: 1,
  dateRange: [],
  approverId: '',
  urgency: 1,
  reason: '',
  contact: ''
})

const leaveTypes = [
  { value: 1, label: '年假' },
  { value: 2, label: '事假' },
  { value: 3, label: '病假' },
  { value: 4, label: '婚假' },
  { value: 5, label: '产假' },
  { value: 6, label: '丧假' },
  { value: 7, label: '加班调休' }
]

const pendingCount = computed(() => leaveList.value.filter(item => item.status === 0).length)
const approvedCount = computed(() => leaveList.value.filter(item => item.status === 1).length)
const rejectedCount = computed(() => leaveList.value.filter(item => item.status === 2).length)

const totalDays = computed(() => {
  if (!applyForm.value.dateRange || applyForm.value.dateRange.length !== 2) return 0
  const start = dayjs(applyForm.value.dateRange[0])
  const end = dayjs(applyForm.value.dateRange[1])
  return end.diff(start, 'day') + 1
})

const getLeaveTypeText = (type) => {
  const found = leaveTypes.find(t => t.value === type)
  return found ? found.label : '未知'
}

const formatDate = (dateStr) => {
  if (!dateStr) return '-'
  return dayjs(dateStr).format('YYYY-MM-DD HH:mm:ss')
}

const disabledDate = (time) => {
  return time && time < dayjs().startOf('day')
}

const getLeaveTypeTag = (type) => {
  const types = { 1: 'success', 2: 'warning', 3: 'danger', 4: 'info', 5: '', 6: 'warning', 7: 'success' }
  return types[type] || 'info'
}

const getStatusType = (status) => {
  const types = { 0: 'warning', 1: 'success', 2: 'danger', 3: 'info' }
  return types[status] || 'info'
}

const getStatusText = (status) => {
  const texts = { 0: '待审批', 1: '已通过', 2: '已拒绝', 3: '已撤销' }
  return texts[status] || '未知'
}

const loadLeaveList = async () => {
  try {
    const response = await request.get('/leave/my')
    leaveList.value = response || []
  } catch (error) {
    console.error('获取请假记录失败:', error)
    ElMessage.error('获取请假记录失败')
  }
}

const handleApply = async () => {
  if (!applyForm.value.dateRange || applyForm.value.dateRange.length !== 2) {
    ElMessage.warning('请选择请假时间')
    return
  }
  if (!applyForm.value.approverId) {
    ElMessage.warning('请选择审批人')
    return
  }
  if (!applyForm.value.reason.trim()) {
    ElMessage.warning('请输入请假理由')
    return
  }

  try {
    const data = {
      leaveType: applyForm.value.leaveType,
      startDate: dayjs(applyForm.value.dateRange[0]).format('YYYY-MM-DD'),
      endDate: dayjs(applyForm.value.dateRange[1]).format('YYYY-MM-DD'),
      approverId: applyForm.value.approverId,
      reason: applyForm.value.reason
    }
    const response = await request.post('/leave/apply', data)
    ElMessage.success(response.message || '申请提交成功')
    showApplyDialog.value = false
    applyForm.value = { leaveType: 1, dateRange: [], approverId: '', urgency: 1, reason: '', contact: '' }
    loadLeaveList()
  } catch (error) {
    ElMessage.error('提交失败')
  }
}

const handleCancel = async (id) => {
  try {
    await ElMessageBox.confirm('确定要撤销此请假申请吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    const response = await request.put(`/leave/cancel/${id}`)
    ElMessage.success(response.message || '撤销成功')
    loadLeaveList()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('操作失败')
    }
  }
}

const handleDelete = async (id) => {
  try {
    await ElMessageBox.confirm('确定要删除此请假记录吗？删除后无法恢复。', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'danger'
    })
    const response = await request.delete(`/leave/${id}`)
    ElMessage.success(response.message || '删除成功')
    loadLeaveList()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('操作失败')
    }
  }
}

const loadApprovers = async () => {
  try {
    const response = await request.get('/leave/approvers')
    approvers.value = response || []
  } catch (error) {
    console.error('获取审批人失败:', error)
  }
}

onMounted(() => {
  loadLeaveList()
  loadApprovers()
})
</script>

<style scoped>
.leave-container {
  padding: 20px;
  background: #f5f7fa;
  min-height: calc(100vh - 60px);
}

.box-card {
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.leave-stats {
  display: flex;
  gap: 16px;
  padding: 16px;
  background: #f5f7fa;
  border-radius: 8px;
  margin-bottom: 16px;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 20px;
  background: white;
  border-radius: 8px;
  flex: 1;
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.stat-icon.pending {
  background: #fdf6ec;
  color: #e6a23c;
}

.stat-icon.approved {
  background: #f0f9eb;
  color: #67c23a;
}

.stat-icon.rejected {
  background: #fef0f0;
  color: #f56c6c;
}

.stat-info {
  display: flex;
  flex-direction: column;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
}

.stat-label {
  font-size: 12px;
  color: #909399;
}

.leave-form {
  padding: 20px 10px 0;
}

.w-full {
  width: 100%;
}

.days-summary {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #606266;
}

.days-label {
  font-size: 14px;
}

.days-value {
  font-size: 18px;
  font-weight: bold;
  color: #409eff;
}

.empty-state {
  display: flex;
  justify-content: center;
  padding: 40px;
}

.mt-4 {
  margin-top: 16px;
}

.text-gray-400 {
  color: #c0c4cc;
}
</style>
