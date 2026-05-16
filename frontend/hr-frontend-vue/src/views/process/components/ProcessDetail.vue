<template>
  <div class="process-detail">
    <!-- 加载状态 -->
    <div v-if="loading" class="loading-container">
      <el-skeleton :rows="10" animated />
    </div>

    <!-- 流程基本信息 -->
    <el-card class="detail-card" shadow="never" v-if="!loading && process">
      <template #header>
        <div class="card-header">
          <span class="card-title">基本信息</span>
          <div class="card-actions">
            <!-- 审批中的流程显示审批按钮 -->
            <template v-if="process.status === 1 && isCurrentApprover">
              <el-button type="success" size="small" @click="handleApprove">通过</el-button>
              <el-button type="danger" size="small" @click="handleReject">拒绝</el-button>
            </template>
            <!-- 申请人可以撤回待提交或审批中的流程 -->
            <el-button
                v-if="isMyApply && (process.status === 0 || process.status === 1)"
                type="warning"
                size="small"
                @click="handleCancel"
            >
              撤回
            </el-button>
            <!-- 已完成的流程可以归档 -->
            <el-button
                v-if="process.status === 2"
                type="primary"
                size="small"
                @click="handleArchive"
            >
              归档
            </el-button>
          </div>
        </div>
      </template>

      <el-descriptions :column="2" border size="small">
        <el-descriptions-item label="流程编号">{{ process.processNo || '--' }}</el-descriptions-item>
        <el-descriptions-item label="流程标题">{{ process.title || '--' }}</el-descriptions-item>
        <el-descriptions-item label="申请人">{{ process.applicantName || '--' }}</el-descriptions-item>
        <el-descriptions-item label="申请部门">{{ process.deptName || '--' }}</el-descriptions-item>
        <el-descriptions-item label="流程类型">
          <el-tag :type="getTypeTagType(process.processType)" size="small">
            {{ process.processTypeName || getTypeText(process.processType) || '--' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="当前状态">
          <el-tag :type="getStatusTagType(process.status)" size="small">
            {{ process.statusName || getStatusText(process.status) || '--' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="紧急程度">
          <el-tag :type="getPriorityTagType(process.priority)" size="small">
            {{ process.priorityName || getPriorityText(process.priority) || '普通' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="当前审批人">{{ process.currentApproverName || '--' }}</el-descriptions-item>
        <el-descriptions-item label="审批阶段">第 {{ process.approvalStage || 1 }} 阶段/共 {{ process.totalNodes || 1 }} 阶段</el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ formatDate(process.createTime) }}</el-descriptions-item>
        <el-descriptions-item label="更新时间">{{ formatDate(process.updateTime) }}</el-descriptions-item>
        <el-descriptions-item label="提交时间">{{ formatDate(process.submitTime) }}</el-descriptions-item>
        <el-descriptions-item label="完成时间" v-if="process.completeTime">{{ formatDate(process.completeTime) }}</el-descriptions-item>
        <el-descriptions-item label="流程描述" :span="2">{{ process.description || '无描述' }}</el-descriptions-item>
      </el-descriptions>
    </el-card>

    <!-- 申请详情 -->
    <el-card class="detail-card" shadow="never" v-if="!loading && process">
      <template #header>
        <span class="card-title">申请详情</span>
      </template>

      <!-- 请假申请详情 -->
      <div v-if="process.processType === 'leave'">
        <el-descriptions :column="2" border size="small">
          <el-descriptions-item label="请假类型">
            {{ getLeaveTypeText(process.detailsObj?.leaveType) || '--' }}
          </el-descriptions-item>
          <el-descriptions-item label="请假天数">
            {{ process.detailsObj?.days || 0 }} 天
          </el-descriptions-item>
          <el-descriptions-item label="请假时间" :span="2">
            <span v-if="process.detailsObj?.dateRange && process.detailsObj.dateRange.length === 2">
              {{ process.detailsObj.dateRange[0] }} 至 {{ process.detailsObj.dateRange[1] }}
            </span>
            <span v-else>--</span>
          </el-descriptions-item>
          <el-descriptions-item label="请假事由" :span="2">
            {{ process.detailsObj?.reason || '无' }}
          </el-descriptions-item>
        </el-descriptions>
      </div>

      <!-- 报销申请详情 -->
      <div v-else-if="process.processType === 'expense'">
        <el-descriptions :column="2" border size="small">
          <el-descriptions-item label="报销类型">
            {{ getExpenseTypeText(process.detailsObj?.expenseType) || '--' }}
          </el-descriptions-item>
          <el-descriptions-item label="报销金额">
            ¥{{ process.detailsObj?.amount ? parseFloat(process.detailsObj.amount).toFixed(2) : '0.00' }}
          </el-descriptions-item>
          <el-descriptions-item label="报销事由" :span="2">
            {{ process.detailsObj?.reason || '无' }}
          </el-descriptions-item>
        </el-descriptions>
      </div>

      <!-- 加班申请详情 -->
      <div v-else-if="process.processType === 'overtime'">
        <el-descriptions :column="2" border size="small">
          <el-descriptions-item label="加班日期">
            {{ process.detailsObj?.date || '--' }}
          </el-descriptions-item>
          <el-descriptions-item label="加班时长">
            {{ process.detailsObj?.hours || 0 }} 小时
          </el-descriptions-item>
          <el-descriptions-item label="加班事由" :span="2">
            {{ process.detailsObj?.reason || '无' }}
          </el-descriptions-item>
        </el-descriptions>
      </div>

      <!-- 采购申请详情 -->
      <div v-else-if="process.processType === 'purchase'">
        <el-descriptions :column="2" border size="small">
          <el-descriptions-item label="采购总金额">
            ¥{{ process.detailsObj?.totalAmount ? parseFloat(process.detailsObj.totalAmount).toFixed(2) : '0.00' }}
          </el-descriptions-item>
          <el-descriptions-item label="采购原因" :span="2">
            {{ process.detailsObj?.reason || '无' }}
          </el-descriptions-item>
          <el-descriptions-item label="采购物品" :span="2" v-if="process.detailsObj?.items && process.detailsObj.items.length > 0">
            <div v-for="(item, index) in process.detailsObj.items" :key="index" class="purchase-item">
              {{ item.name || '物品' }} × {{ item.quantity || 0 }}
            </div>
          </el-descriptions-item>
          <el-descriptions-item label="采购物品" :span="2" v-else>
            无具体物品清单
          </el-descriptions-item>
        </el-descriptions>
      </div>

      <!-- 离职申请详情 -->
      <div v-else-if="process.processType === 'resign'">
        <el-descriptions :column="2" border size="small">
          <el-descriptions-item label="最后工作日">
            {{ process.detailsObj?.lastWorkDate || '--' }}
          </el-descriptions-item>
          <el-descriptions-item label="交接人">
            {{ process.detailsObj?.handoverUser || '未指定' }}
          </el-descriptions-item>
          <el-descriptions-item label="离职原因" :span="2">
            {{ process.detailsObj?.reason || '无' }}
          </el-descriptions-item>
        </el-descriptions>
      </div>

      <!-- 如果没有解析出 detailsObj，显示原始 JSON -->
      <div v-else-if="process.details">
        <pre class="json-display">{{ formatJSON(process.details) }}</pre>
      </div>

      <div v-else class="no-details">
        无详情信息
      </div>
    </el-card>

    <!-- 审批流程 -->
    <el-card class="detail-card" shadow="never" v-if="!loading && process">
      <template #header>
        <span class="card-title">审批流程</span>
      </template>

      <div class="approval-flow" v-if="approverList.length > 0">
        <div v-for="(approverId, index) in approverList" :key="index" class="approval-step">
          <div class="step-circle" :class="{
            'completed': index < currentApproverIndex,
            'active': index === currentApproverIndex,
            'pending': index > currentApproverIndex
          }">
            {{ index + 1 }}
          </div>
          <div class="step-info">
            <div class="step-user">{{ approverNames[index] || '未知审批人' }}</div>
            <div class="step-status">
              <span v-if="index < currentApproverIndex" class="status-completed">✓ 已审批</span>
              <span v-else-if="index === currentApproverIndex" class="status-active">● 审批中</span>
              <span v-else class="status-pending">○ 待审批</span>
            </div>
          </div>
          <div class="step-connector" v-if="index < approverList.length - 1"></div>
        </div>
      </div>
      <div v-else class="no-approvers">
        无审批人信息
      </div>

      <div class="approver-list" v-if="approverNames.length > 0">
        <div class="section-title">审批人列表：</div>
        <div class="approver-item" v-for="(name, index) in approverNames" :key="index">
          <span class="approver-index">第 {{ index + 1 }} 审批人：</span>
          <span class="approver-name">{{ name }}</span>
        </div>
      </div>

      <div class="cc-users" v-if="process.ccUserNames && process.ccUserNames.trim()">
        <div class="section-title">抄送人：</div>
        <div class="cc-list">{{ process.ccUserNames }}</div>
      </div>
    </el-card>

    <!-- 审批历史 -->
    <el-card class="detail-card" shadow="never" v-if="!loading && process">
      <template #header>
        <span class="card-title">审批历史</span>
      </template>

      <el-timeline v-if="process.approvalHistory && process.approvalHistory.length > 0">
        <el-timeline-item
            v-for="(record, index) in process.approvalHistory"
            :key="index"
            :timestamp="formatDate(record.approveTime || record.updateTime || record.createTime)"
            :type="getHistoryItemType(record.result)"
            :hollow="index === 0"
        >
          <div class="history-item">
            <div class="history-action">
              <strong>{{ record.approverName || '--' }}</strong> {{ getActionText(record.result) }}
              <span class="history-stage" v-if="record.stage">(第 {{ record.stage }} 阶段)</span>
            </div>
            <div class="history-comment" v-if="record.comment">
              {{ record.comment }}
            </div>
            <div class="history-time" v-if="record.approveTime">
              审批时间: {{ formatDate(record.approveTime) }}
            </div>
            <div class="history-time" v-else-if="record.updateTime">
              更新时间: {{ formatDate(record.updateTime) }}
            </div>
          </div>
        </el-timeline-item>
      </el-timeline>
      <div v-else class="no-history">
        暂无审批记录
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { defineProps, defineEmits, computed, ref, watch, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const props = defineProps({
  processId: {
    type: [String, Number],
    default: null
  },
  process: {
    type: Object,
    default: () => ({})
  }
})

const emit = defineEmits(['refresh', 'approve', 'reject', 'cancel', 'archive'])

// 响应式数据
const process = ref({})
const loading = ref(false)

// 如果是通过ID加载，可以在这里添加获取详情的逻辑
onMounted(() => {
  // 如果没有传入process对象，但传入了processId，可以在这里调用API获取详情
  if (props.processId && (!props.process || Object.keys(props.process).length === 0)) {
    fetchProcessDetail()
  } else {
    process.value = props.process
  }
})

// 监听props变化
watch(() => props.process, (newVal) => {
  if (newVal && Object.keys(newVal).length > 0) {
    process.value = newVal
  }
}, { deep: true, immediate: true })

// 计算属性
const isMyApply = computed(() => {
  // 从localStorage获取当前用户ID
  const userInfoStr = localStorage.getItem('user_info')
  if (userInfoStr) {
    try {
      const userInfo = JSON.parse(userInfoStr)
      return process.value.applicantId === userInfo.id
    } catch (e) {
      console.error('解析用户信息失败:', e)
      return false
    }
  }
  return false
})

const isCurrentApprover = computed(() => {
  // 从localStorage获取当前用户ID
  const userInfoStr = localStorage.getItem('user_info')
  if (userInfoStr) {
    try {
      const userInfo = JSON.parse(userInfoStr)
      return process.value.currentApproverId === userInfo.id
    } catch (e) {
      console.error('解析用户信息失败:', e)
      return false
    }
  }
  return false
})

// 审批人相关计算
const approverList = computed(() => {
  if (!process.value.approverIds) return []
  return process.value.approverIds.split(',').filter(id => id.trim() !== '')
})

const approverNames = computed(() => {
  if (!process.value.approverNames) return []
  return process.value.approverNames.split(',').filter(name => name.trim() !== '')
})

const currentApproverIndex = computed(() => {
  if (!process.value.approverIds || !process.value.currentApproverId) return 0

  const approvers = process.value.approverIds.split(',')
  const currentId = process.value.currentApproverId.toString()
  const index = approvers.findIndex(id => id.trim() === currentId)
  return index >= 0 ? index : 0
})

// 工具函数
const getTypeTagType = (type) => {
  const types = {
    leave: 'primary',
    expense: 'success',
    overtime: 'warning',
    purchase: 'info',
    resign: 'danger'
  }
  return types[type] || 'info'
}

const getTypeText = (type) => {
  const texts = {
    leave: '请假',
    expense: '报销',
    overtime: '加班',
    purchase: '采购',
    resign: '离职'
  }
  return texts[type] || type
}

const getStatusTagType = (status) => {
  if (typeof status === 'number') {
    const types = {
      0: 'info',      // 待提交
      1: 'warning',   // 审批中
      2: 'success',   // 已完成
      3: 'danger',    // 已拒绝
      4: 'info'       // 已取消
    }
    return types[status] || 'info'
  }
  return 'info'
}

const getStatusText = (status) => {
  if (typeof status === 'number') {
    const texts = {
      0: '待提交',
      1: '审批中',
      2: '已完成',
      3: '已拒绝',
      4: '已撤销'
    }
    return texts[status] || status
  }
  return status
}

const getPriorityTagType = (priority) => {
  if (typeof priority === 'number') {
    const types = {
      0: 'info',
      1: 'warning',
      2: 'danger'
    }
    return types[priority] || 'info'
  }
  return 'info'
}

const getPriorityText = (priority) => {
  if (typeof priority === 'number') {
    const texts = {
      0: '普通',
      1: '紧急',
      2: '特急'
    }
    return texts[priority] || priority
  }
  return priority
}

const getLeaveTypeText = (type) => {
  const texts = {
    annual: '年假',
    affair: '事假',
    sick: '病假',
    marriage: '婚假',
    maternity: '产假'
  }
  return texts[type] || type
}

const getExpenseTypeText = (type) => {
  const texts = {
    travel: '差旅费',
    meal: '餐饮费',
    office: '办公用品',
    transport: '交通费',
    other: '其他'
  }
  return texts[type] || type
}

const getHistoryItemType = (result) => {
  if (typeof result === 'number') {
    const types = {
      0: 'primary',  // 待审批
      1: 'success',  // 同意
      2: 'danger'    // 拒绝
    }
    return types[result] || 'info'
  }
  return 'info'
}

const getActionText = (result) => {
  if (typeof result === 'number') {
    const texts = {
      0: '待审批',
      1: '通过了申请',
      2: '拒绝了申请'
    }
    return texts[result] || '未知操作'
  }
  return result
}

const formatDate = (dateString) => {
  if (!dateString) return '--'
  try {
    const date = new Date(dateString)
    return date.toLocaleString('zh-CN')
  } catch {
    return dateString
  }
}

const formatJSON = (jsonString) => {
  try {
    const obj = JSON.parse(jsonString)
    return JSON.stringify(obj, null, 2)
  } catch {
    return jsonString
  }
}

// 方法
const handleApprove = async () => {
  try {
    await ElMessageBox.prompt('请输入审批意见（可选）', '通过审批', {
      confirmButtonText: '通过',
      cancelButtonText: '取消',
      inputPlaceholder: '请输入审批意见',
      type: 'success'
    }).then(({ value }) => {
      emit('approve', process.value, value || '同意')
      emit('refresh')
    })
  } catch {
    // 用户取消
  }
}

const handleReject = async () => {
  try {
    await ElMessageBox.prompt('请输入拒绝原因', '拒绝审批', {
      confirmButtonText: '拒绝',
      cancelButtonText: '取消',
      inputPlaceholder: '请输入拒绝原因',
      type: 'warning'
    }).then(({ value }) => {
      if (!value.trim()) {
        ElMessage.warning('请填写拒绝原因')
        return
      }
      emit('reject', process.value, value)
      emit('refresh')
    })
  } catch {
    // 用户取消
  }
}

const handleCancel = async () => {
  try {
    await ElMessageBox.confirm('确认撤回此申请？撤回后将无法恢复。', '撤回确认', {
      confirmButtonText: '确认撤回',
      cancelButtonText: '取消',
      type: 'warning'
    })
    emit('cancel', process.value)
    emit('refresh')
  } catch {
    // 用户取消
  }
}

const handleArchive = async () => {
  try {
    await ElMessageBox.confirm('确认归档此流程？归档后流程将被保存到历史记录。', '归档确认', {
      confirmButtonText: '确认归档',
      cancelButtonText: '取消',
      type: 'info'
    })
    emit('archive', process.value)
    emit('refresh')
  } catch {
    // 用户取消
  }
}

// 如果需要通过ID获取详情，可以添加这个方法
const fetchProcessDetail = async () => {
  loading.value = true
  try {
    // 这里调用API获取详情，需要导入 processApi
    // const response = await processApi.getDetail(props.processId)
    // if (response.code === 200) {
    //   process.value = response.data
    // }
  } catch (error) {
    console.error('获取流程详情失败:', error)
    ElMessage.error('获取流程详情失败')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.process-detail {
  max-height: 70vh;
  overflow-y: auto;
  padding: 0 10px;
}

.loading-container {
  padding: 20px;
}

.detail-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-weight: bold;
  font-size: 16px;
}

.card-actions {
  display: flex;
  gap: 10px;
}

.purchase-item {
  padding: 4px 8px;
  margin: 4px 0;
  background-color: #f5f5f5;
  border-radius: 4px;
  font-size: 13px;
}

.json-display {
  background-color: #f5f5f5;
  padding: 15px;
  border-radius: 4px;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 12px;
  overflow-x: auto;
  white-space: pre-wrap;
  word-wrap: break-word;
}

.no-details,
.no-approvers,
.no-history {
  text-align: center;
  color: #909399;
  padding: 20px;
}

.approval-flow {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 0;
}

.approval-step {
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
  flex: 1;
  min-width: 100px;
}

.step-circle {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background-color: #e4e7ed;
  color: #909399;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  transition: all 0.3s;
  z-index: 1;
}

.step-circle.active {
  background-color: #409eff;
  color: white;
  box-shadow: 0 0 0 4px rgba(64, 158, 255, 0.1);
}

.step-circle.completed {
  background-color: #67c23a;
  color: white;
}

.step-circle.pending {
  background-color: #e4e7ed;
  color: #909399;
}

.step-info {
  margin-top: 8px;
  text-align: center;
  min-height: 40px;
}

.step-user {
  font-size: 12px;
  color: #606266;
  word-break: break-all;
}

.step-status {
  font-size: 11px;
  margin-top: 2px;
}

.status-completed {
  color: #67c23a;
}

.status-active {
  color: #409eff;
}

.status-pending {
  color: #909399;
}

.step-connector {
  position: absolute;
  top: 16px;
  right: -50%;
  width: 100%;
  height: 2px;
  background-color: #e4e7ed;
  z-index: 0;
}

.approver-list,
.cc-users {
  margin-top: 20px;
  padding: 15px;
  background-color: #f9f9f9;
  border-radius: 4px;
}

.section-title {
  font-weight: bold;
  margin-bottom: 10px;
  color: #333;
}

.approver-item {
  display: flex;
  margin-bottom: 8px;
  font-size: 14px;
  padding: 4px 0;
}

.approver-index {
  min-width: 100px;
  color: #666;
}

.approver-name {
  color: #333;
}

.cc-users {
  background-color: #f0f9ff;
  border-left: 3px solid #409eff;
}

.cc-list {
  font-size: 14px;
  color: #666;
  line-height: 1.6;
}

.history-item {
  padding: 5px 0;
}

.history-action {
  margin-bottom: 5px;
  font-size: 14px;
}

.history-stage {
  font-size: 12px;
  color: #909399;
  margin-left: 8px;
}

.history-comment {
  background-color: #f5f7fa;
  padding: 8px 12px;
  border-radius: 4px;
  border-left: 3px solid #409eff;
  font-size: 14px;
  color: #606266;
  margin-bottom: 5px;
  line-height: 1.5;
}

.history-time {
  font-size: 12px;
  color: #909399;
  font-style: italic;
}
</style>