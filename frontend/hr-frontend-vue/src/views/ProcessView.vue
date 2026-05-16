<template>
  <div class="process-management">
    <!-- 头部区域 -->
    <div class="process-header">
      <h2>流程审批</h2>
      <div class="header-actions">
        <el-button type="primary" @click="showCreateDialog">
          <el-icon><Plus /></el-icon>发起新流程
        </el-button>
        <el-button @click="refreshAllData">
          <el-icon><Refresh /></el-icon>刷新
        </el-button>
      </div>
    </div>

    <!-- 流程统计 -->
    <el-row :gutter="20" style="margin-bottom: 20px;">
      <el-col :xs="12" :sm="6" v-for="stat in processStats" :key="stat.label">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-item">
            <div class="stat-icon" :style="{ backgroundColor: stat.bgColor }">
              <el-icon :size="24" :color="stat.color">
                <component :is="stat.icon" />
              </el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value"  :class="{ 'error-value': stat.value === '0' && stat.label === '待我审批' }">{{ stat.value }}</div>
              <div class="stat-label">{{ stat.label }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 选项卡 -->
    <el-tabs v-model="activeTab" @tab-click="handleTabChange">
      <el-tab-pane label="我发起的" name="myApply">
        <my-apply-list ref="myApplyRef" :data="myApplyData" :loading="loading" @view-detail="showProcessDetail" @refresh="refreshCurrentList"/>
      </el-tab-pane>
      <el-tab-pane label="待我审批" name="myApprove">
        <my-approve-list ref="myApproveRef" :data="myApproveData" :loading="loading" @view-detail="showProcessDetail" @refresh="refreshCurrentList"/>
      </el-tab-pane>
      <el-tab-pane label="已处理" name="processed">
        <processed-list ref="processedRef" :data="processedData" :loading="loading" @view-detail="showProcessDetail" @refresh="refreshCurrentList"/>
      </el-tab-pane>
      <el-tab-pane label="全部流程" name="all">
        <all-process-list ref="allProcessRef" :data="allProcessData" :loading="loading" @view-detail="showProcessDetail" @refresh="refreshCurrentList"/>
      </el-tab-pane>
    </el-tabs>

    <!-- 发起新流程对话框 -->
    <el-dialog
        v-model="createDialogVisible"
        title="发起新流程"
        width="800px"
        :close-on-click-modal="false"
    >
      <el-form :model="applyForm" label-width="120px" ref="applyFormRef" :rules="formRules">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="流程类型" prop="type" required>
              <el-select v-model="applyForm.type" placeholder="请选择流程类型" style="width: 100%;" @change="handleTypeChange">
                <el-option
                    v-for="type in processTypes"
                    :key="type.value"
                    :label="type.label"
                    :value="type.value"
                >
                  <div class="process-type-option">
                    <el-icon :color="type.color"><component :is="type.icon" /></el-icon>
                    <span style="margin-left: 10px;">{{ type.label }}</span>
                    <el-tag size="small" style="margin-left: 10px;">{{ type.time }}</el-tag>
                  </div>
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="流程标题" prop="title" required>
              <el-input 
                  v-model="applyForm.title" 
                  placeholder="请输入流程标题" 
                  style="width: 100%;"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="申请人">
              <el-input 
                  :value="currentUser.name" 
                  disabled 
                  style="width: 100%;"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="申请部门">
              <el-input 
                  :value="currentUser.dept" 
                  disabled 
                  style="width: 100%;"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="申请日期">
              <el-date-picker 
                  :model-value="applyForm.applyDate" 
                  disabled 
                  type="datetime"
                  style="width: 100%;"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="紧急程度" prop="priority">
              <el-radio-group v-model="applyForm.priority">
                <el-radio-button label="low">普通</el-radio-button>
                <el-radio-button label="normal">紧急</el-radio-button>
                <el-radio-button label="high">特急</el-radio-button>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 动态表单组件 -->
        <component
            :is="currentFormComponent"
            v-if="currentFormComponent && applyForm.type"
            v-model="applyForm.details"
        />

        <el-form-item label="审批人" prop="approvers" required>
          <el-select
              v-model="applyForm.approvers"
              multiple
              placeholder="请选择审批人（可多选，按顺序审批）"
              style="width: 100%;"
          >
            <el-option
                v-for="user in approverList"
                :key="user.id"
                :label="`${user.name} (${user.dept})`"
                :value="user.id"
            />
          </el-select>
          <div style="margin-top: 5px; color: #909399; font-size: 12px;">提示：多选审批人时，将按选择顺序依次审批</div>
        </el-form-item>

        <el-form-item label="抄送人">
          <el-select
              v-model="applyForm.ccUsers"
              multiple
              placeholder="请选择抄送人（选填）"
              style="width: 100%;"
          >
            <el-option
                v-for="user in allUsers"
                :key="user.id"
                :label="`${user.name} (${user.dept})`"
                :value="user.id"
            />
          </el-select>
          <div style="margin-top: 5px; color: #909399; font-size: 12px;">提示：抄送人会收到流程进度通知，但无需审批</div>
        </el-form-item>

        <el-form-item label="附件上传">
          <el-upload
              :action="uploadUrl"
              :headers="uploadHeaders"
              :file-list="applyForm.attachments"
              :on-success="handleAttachmentUpload"
              :on-remove="handleAttachmentRemove"
              multiple
              :limit="5"
              accept=".doc,.docx,.pdf,.jpg,.png,.xlsx,.xls"
              list-type="text"
          >
            <el-button type="primary">
              <el-icon><Upload /></el-icon>点击上传附件
            </el-button>
            <div style="margin-top: 5px; color: #909399; font-size: 12px;">支持 doc, docx, pdf, jpg, png, xlsx, xls 格式，最多上传5个文件</div>
          </el-upload>
        </el-form-item>

        <el-form-item label="备注说明">
          <el-input 
              v-model="applyForm.remark" 
              type="textarea" 
              :rows="3" 
              placeholder="请输入其他说明（选填）" 
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="createDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitApply" :loading="submitting">提交申请</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 流程详情对话框 -->
    <el-dialog
        v-model="detailDialogVisible"
        :title="`流程详情 - ${currentProcess.title}`"
        width="800px"
    >
      <process-detail :process="currentProcess" @refresh="refreshLists" @approve="handleProcessApprove" @reject="handleProcessReject" @cancel="handleProcessCancel" @archive="handleProcessArchive" />
    </el-dialog>
  </div>
</template>

<script setup>
import { useUserStore } from '@/stores/userStore'
import { ref, reactive, computed, onMounted, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Plus, Refresh, Clock, Check, Close,
  Document, Money, Timer, Setting, Upload
} from '@element-plus/icons-vue'

// 导入API
import { processApi } from '@/api/process'

// 导入组件
import MyApplyList from './process/components/MyApplyList.vue'
import MyApproveList from './process/components/MyApproveList.vue'
import ProcessedList from './process/components/ProcessedList.vue'
import AllProcessList from './process/components/AllProcessList.vue'
import ProcessDetail from './process/components/ProcessDetail.vue'

// 简单的表单组件定义（保持不变）
const LeaveForm = {
  template: `
    <div>
      <el-form-item label="请假类型" prop="leaveType" required>
        <el-select v-model="modelValue.leaveType" placeholder="请选择请假类型" style="width: 100%;">
          <el-option label="年假" value="annual" />
          <el-option label="事假" value="affair" />
          <el-option label="病假" value="sick" />
          <el-option label="婚假" value="marriage" />
          <el-option label="产假" value="maternity" />
        </el-select>
      </el-form-item>
      <el-form-item label="请假时间" prop="dateRange" required>
        <el-date-picker
            v-model="modelValue.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            style="width: 100%;"
        />
      </el-form-item>
      <el-form-item label="请假天数" prop="days">
        <el-input-number v-model="modelValue.days" :min="0.5" :step="0.5" style="width: 100%;" />
      </el-form-item>
      <el-form-item label="请假事由" prop="reason">
        <el-input v-model="modelValue.reason" type="textarea" :rows="3" placeholder="请输入请假事由" />
      </el-form-item>
    </div>
  `,
  props: ['modelValue'],
  emits: ['update:modelValue']
}

const ExpenseForm = {
  template: `
    <div>
      <el-form-item label="报销类型" prop="expenseType" required>
        <el-select v-model="modelValue.expenseType" placeholder="请选择报销类型" style="width: 100%;">
          <el-option label="差旅费" value="travel" />
          <el-option label="办公用品" value="office" />
          <el-option label="交通费" value="transport" />
          <el-option label="餐饮费" value="meal" />
        </el-select>
      </el-form-item>
      <el-form-item label="报销金额" prop="amount" required>
        <el-input-number v-model="modelValue.amount" :min="0" :step="0.01" style="width: 100%;">
          <template #prepend>¥</template>
        </el-input-number>
      </el-form-item>
      <el-form-item label="报销事由" prop="reason">
        <el-input v-model="modelValue.reason" type="textarea" :rows="3" placeholder="请输入报销事由" />
      </el-form-item>
    </div>
  `,
  props: ['modelValue'],
  emits: ['update:modelValue']
}

// 状态管理
const activeTab = ref('myApply')
const createDialogVisible = ref(false)
const detailDialogVisible = ref(false)
const submitting = ref(false)
const loading = ref(false)

// 数据存储
const myApplyData = ref([])
const myApproveData = ref([])
const processedData = ref([])
const allProcessData = ref([])

// 流程统计
const processStats = ref([
  { label: '待我审批', value: '0', icon: Clock, color: '#e6a23c', bgColor: '#fdf6ec' },
  { label: '已发起', value: '0', icon: Document, color: '#409EFF', bgColor: '#ecf5ff' },
  { label: '已通过', value: '0', icon: Check, color: '#67c23a', bgColor: '#f0f9eb' },
  { label: '已拒绝', value: '0', icon: Close, color: '#f56c6c', bgColor: '#fef0f0' }
])

// 流程类型选项
const processTypes = ref([])

// 审批人列表
const approverList = ref([])

// 所有用户（用于抄送）
const allUsers = ref([])

// 申请表单
const applyForm = reactive({
  type: '',
  title: '',
  details: {},
  approvers: [],
  ccUsers: [],
  priority: 'normal',
  applyDate: new Date().toISOString().slice(0, 16),
  attachments: [],
  remark: ''
})

// 当前用户信息
const userStore = useUserStore()
const currentUser = computed(() => {
  const user = userStore.userInfo || {}
  return {
    name: user.nickName || user.username || user.name || '未知用户',
    dept: user.deptName || user.dept_name || user.departmentName || '未知部门'
  }
})

// 上传URL
const uploadUrl = '/api/file/upload'

// 上传请求头（携带JWT token）
const uploadHeaders = computed(() => ({
  Authorization: `Bearer ${userStore.token}`
}))

const currentProcess = ref({})
const applyFormRef = ref()

// 子组件引用
const myApplyRef = ref()
const myApproveRef = ref()
const processedRef = ref()
const allProcessRef = ref()

// 表单验证规则
const formRules = {
  type: [{ required: true, message: '请选择流程类型', trigger: 'change' }],
  approvers: [{ required: true, message: '请选择审批人', trigger: 'change' }]
}

// 表单组件映射
const formComponents = {
  leave: LeaveForm,
  expense: ExpenseForm,
  overtime: LeaveForm, // 暂时使用请假表单
  purchase: ExpenseForm, // 暂时使用报销表单
  resign: LeaveForm // 暂时使用请假表单
}

const currentFormComponent = computed(() => {
  return formComponents[applyForm.type] || null
})

// 方法定义
const showCreateDialog = async () => {
  resetApplyForm()

  try {
    // 加载审批人列表和用户列表
    await loadApproversAndUsers()
    // 加载流程类型
    await fetchProcessTypes()
    createDialogVisible.value = true
  } catch (error) {
    console.error('加载对话框数据失败:', error)
    ElMessage.error('加载数据失败')
  }
}

const loadApproversAndUsers = async () => {
  try {
    // 获取审批人列表
    const approverRes = await processApi.getApprovers().catch(() => null)
    if (Array.isArray(approverRes)) {
      approverList.value = approverRes
    } else if (approverRes && approverRes.data) {
      approverList.value = approverRes.data
    } else {
      // 使用默认数据
      approverList.value = [
        { id: 1, name: '张三', dept: '技术部' },
        { id: 2, name: '李四', dept: '人力资源部' },
        { id: 3, name: '王五', dept: '财务部' },
        { id: 4, name: '赵六', dept: '行政部' },
        { id: 5, name: '刘经理', dept: '技术部' },
        { id: 6, name: '陈总监', dept: '研发部' }
      ]
    }

    // 获取用户列表
    const userRes = await processApi.getUsers().catch(() => null)
    if (Array.isArray(userRes)) {
      allUsers.value = userRes
    } else if (userRes && userRes.data) {
      allUsers.value = userRes.data
    } else {
      // 使用默认数据
      allUsers.value = [
        { id: 1, name: '张三', dept: '技术部' },
        { id: 2, name: '李四', dept: '人力资源部' },
        { id: 3, name: '王五', dept: '财务部' },
        { id: 4, name: '赵六', dept: '行政部' },
        { id: 5, name: '刘经理', dept: '技术部' },
        { id: 6, name: '陈总监', dept: '研发部' },
        { id: 7, name: '孙主管', dept: '产品部' },
        { id: 8, name: '周助理', dept: '市场部' }
      ]
    }
  } catch (error) {
    console.error('加载用户列表失败:', error)
    // 使用默认数据
    approverList.value = [
      { id: 1, name: '张三', dept: '技术部' },
      { id: 2, name: '李四', dept: '人力资源部' },
      { id: 3, name: '王五', dept: '财务部' },
      { id: 4, name: '赵六', dept: '行政部' },
      { id: 5, name: '刘经理', dept: '技术部' },
      { id: 6, name: '陈总监', dept: '研发部' }
    ]

    allUsers.value = [
      { id: 1, name: '张三', dept: '技术部' },
      { id: 2, name: '李四', dept: '人力资源部' },
      { id: 3, name: '王五', dept: '财务部' },
      { id: 4, name: '赵六', dept: '行政部' },
      { id: 5, name: '刘经理', dept: '技术部' },
      { id: 6, name: '陈总监', dept: '研发部' },
      { id: 7, name: '孙主管', dept: '产品部' },
      { id: 8, name: '周助理', dept: '市场部' }
    ]
  }
}

const resetApplyForm = () => {
  applyForm.type = ''
  applyForm.title = ''
  applyForm.details = {}
  applyForm.approvers = []
  applyForm.ccUsers = []
  applyForm.priority = 'normal'
  applyForm.applyDate = new Date().toISOString().slice(0, 16)
  applyForm.attachments = []
  applyForm.remark = ''
}

const handleAttachmentUpload = (response, file, fileList) => {
  if (response && response.url) {
    applyForm.attachments.push({
      name: file.name,
      url: response.url,
      size: file.size
    })
  }
}

const handleAttachmentRemove = (file, fileList) => {
  const index = applyForm.attachments.findIndex(item => item.name === file.name)
  if (index > -1) {
    applyForm.attachments.splice(index, 1)
  }
}

const handleTypeChange = (type) => {
  // 根据类型初始化详情数据
  const initialData = {
    leave: { leaveType: 'annual', dateRange: [], days: 1, reason: '' },
    expense: { expenseType: 'travel', amount: 0, reason: '', files: [] },
    overtime: { date: '', timeRange: [], hours: 0, reason: '' },
    purchase: { items: [], totalAmount: 0, reason: '', files: [] },
    resign: { lastWorkDate: '', reason: '', handoverUser: '', files: [] }
  }

  applyForm.details = initialData[type] || {}
}

const handleTabChange = (tab) => {
  activeTab.value = tab.props.name
  refreshCurrentList()
}

const refreshCurrentList = async () => {
  try {
    switch (activeTab.value) {
      case 'myApply':
        await fetchMyApplyData()
        break
      case 'myApprove':
        await fetchMyApproveData()
        break
      case 'processed':
        await fetchProcessedData()
        break
      case 'all':
        await fetchAllProcessData()
        break
    }
  } catch (error) {
    console.error('刷新列表时出错:', error)
    ElMessage.error('加载数据失败')
  }
}

// 实际数据获取函数
const fetchMyApplyData = async () => {
  loading.value = true
  try {
    const res = await processApi.getMyApply({
      page: 1,
      size: 10
    }).catch(() => null)

    console.log('获取我发起的流程响应:', res)

    // 根据您的API响应结构调整
    if (res && res.records) {
      myApplyData.value = res.records || []
    } else if (Array.isArray(res)) {
      myApplyData.value = res
    } else if (res && res.data && res.data.records) {
      myApplyData.value = res.data.records
    } else {
      myApplyData.value = []
    }
  } catch (error) {
    console.error('获取我发起的流程失败:', error)
    // 不显示错误消息，只设置空数据
    myApplyData.value = []
  } finally {
    loading.value = false
  }
}

const fetchMyApproveData = async () => {
  loading.value = true
  try {
    const res = await processApi.getMyApprove({
      page: 1,
      size: 10
    }).catch(() => null)

    console.log('获取待审批流程响应:', res)

    if (res && res.records) {
      myApproveData.value = res.records || []
    } else if (Array.isArray(res)) {
      myApproveData.value = res
    } else if (res && res.data && res.data.records) {
      myApproveData.value = res.data.records
    } else {
      myApproveData.value = []
    }
  } catch (error) {
    console.error('获取待我审批流程失败:', error)
    myApproveData.value = []
  } finally {
    loading.value = false
  }
}
// 获取流程统计
const fetchProcessedData = async () => {
  loading.value = true
  try {
    const res = await processApi.getProcessed({
      page: 1,
      size: 10
    }).catch(() => null)

    console.log('获取已处理流程响应:', res)

    if (res && res.records) {
      processedData.value = res.records || []
    } else if (Array.isArray(res)) {
      processedData.value = res
    } else if (res && res.data && res.data.records) {
      processedData.value = res.data.records
    } else {
      processedData.value = []
    }
  } catch (error) {
    console.error('获取已处理流程失败:', error)
    processedData.value = []
  } finally {
    loading.value = false
  }
}

const fetchAllProcessData = async () => {
  loading.value = true
  try {
    const res = await processApi.getAll({
      page: 1,
      size: 10
    }).catch(() => null)

    console.log('获取全部流程响应:', res)

    if (res && res.records) {
      allProcessData.value = res.records || []
    } else if (Array.isArray(res)) {
      allProcessData.value = res
    } else if (res && res.data && res.data.records) {
      allProcessData.value = res.data.records
    } else {
      allProcessData.value = []
    }
  } catch (error) {
    console.error('获取全部流程失败:', error)
    allProcessData.value = []
  } finally {
    loading.value = false
  }
}

const submitApply = async () => {
  if (!applyFormRef.value) return

  try {
    await applyFormRef.value.validate()
    submitting.value = true

    const processTitle = generateProcessTitle()
    applyForm.title = processTitle

    const submitData = {
      type: applyForm.type,
      title: processTitle,
      detailsJson: JSON.stringify(applyForm.details),
      details: applyForm.details,
      approvers: applyForm.approvers.map(id => id.toString()),
      ccUsers: applyForm.ccUsers.map(id => id.toString()),
      priority: getPriorityValue(applyForm.priority),
      attachments: JSON.stringify(applyForm.attachments),
      remark: applyForm.remark
    }

    console.log('提交的数据:', submitData)

    const res = await processApi.create(submitData)

    console.log('创建流程响应:', res)

    if (res && (res.processId || res.processNo)) {
      ElMessage.success(res.message || '申请提交成功')
      createDialogVisible.value = false
      
      const currentStats = [...processStats.value]
      const appliedIndex = currentStats.findIndex(stat => stat.label === '已发起')
      if (appliedIndex !== -1) {
        const currentValue = parseInt(currentStats[appliedIndex].value) || 0
        currentStats[appliedIndex].value = (currentValue + 1).toString()
        processStats.value = currentStats
      }

      await refreshCurrentList()

      setTimeout(() => {
        fetchProcessStats()
      }, 500)
    } else if (res && res.message) {
      ElMessage.error(res.message)
    } else {
      ElMessage.error('提交失败')
    }
  } catch (error) {
    console.error('提交失败:', error)
    if (error.message) {
      ElMessage.error(error.message)
    } else {
      ElMessage.error('请完善表单信息')
    }
  } finally {
    submitting.value = false
  }
}

const getPriorityValue = (priorityLabel) => {
  switch (priorityLabel) {
    case 'low': return 0
    case 'normal': return 1
    case 'high': return 2
    default: return 1
  }
}

const generateProcessTitle = () => {
  const typeMap = {
    leave: '请假申请',
    expense: '费用报销',
    overtime: '加班申请',
    purchase: '物品采购',
    resign: '离职申请'
  }

  const baseTitle = typeMap[applyForm.type] || '流程申请'

  if (applyForm.type === 'leave' && applyForm.details.leaveType) {
    const leaveTypeMap = {
      annual: '年假',
      affair: '事假',
      sick: '病假',
      marriage: '婚假',
      maternity: '产假'
    }
    return `${leaveTypeMap[applyForm.details.leaveType] || ''}${baseTitle}`
  }

  if (applyForm.type === 'expense' && applyForm.details.amount) {
    return `${baseTitle} - ¥${applyForm.details.amount}`
  }

  return baseTitle
}

const showProcessDetail = async (process) => {
  try {
    console.log('打开流程详情，流程ID:', process.id)

    // 如果传递的是流程对象且有id，使用这个id获取详情
    const processId = process.id || process.processId
    if (!processId) {
      ElMessage.error('流程ID无效')
      return
    }

    const res = await processApi.getDetail(processId).catch(() => null)

    console.log('获取流程详情响应:', res)

    if (res) {
      currentProcess.value = res
      detailDialogVisible.value = true
    } else {
      ElMessage.error('获取流程详情失败')
    }
  } catch (error) {
    console.error('获取流程详情失败:', error)
    ElMessage.error('获取流程详情失败')
  }
}

const refreshLists = () => {
  refreshCurrentList()
}

const refreshAllData = async () => {
  try {
    await fetchProcessStats()
    refreshCurrentList()
  } catch (error) {
    console.error('刷新数据失败:', error)
  }
}

// 获取流程统计
const fetchProcessStats = async () => {
  try {
    const res = await processApi.getStats().catch(() => null)

    console.log('获取流程统计响应:', res)

    // 处理不同的响应格式
    let stats = {}
    if (res && res.data !== undefined) {
      stats = res.data || {}
    } else if (res && typeof res === 'object') {
      stats = res
    }

    // 更新统计卡片数据
    processStats.value = [
      {
        label: '待我审批',
        value: stats.myPendingCount || stats.pendingCount || 0,
        icon: Clock,
        color: '#e6a23c',
        bgColor: '#fdf6ec'
      },
      {
        label: '已发起',
        value: stats.myApplyCount || stats.applyCount || 0,
        icon: Document,
        color: '#409EFF',
        bgColor: '#ecf5ff'
      },
      {
        label: '已通过',
        value: stats.approvedCount || 0,
        icon: Check,
        color: '#67c23a',
        bgColor: '#f0f9eb'
      },
      {
        label: '已拒绝',
        value: stats.rejectedCount || 0,
        icon: Close,
        color: '#f56c6c',
        bgColor: '#fef0f0'
      }
    ]
  } catch (error) {
    console.error('获取流程统计失败:', error)
    // 不显示错误，使用默认值
    processStats.value = [
      { label: '待我审批', value: '0', icon: Clock, color: '#e6a23c', bgColor: '#fdf6ec' },
      { label: '已发起', value: '0', icon: Document, color: '#409EFF', bgColor: '#ecf5ff' },
      { label: '已通过', value: '0', icon: Check, color: '#67c23a', bgColor: '#f0f9eb' },
      { label: '已拒绝', value: '0', icon: Close, color: '#f56c6c', bgColor: '#fef0f0' }
    ]
  }
}

// 获取流程类型
const fetchProcessTypes = async () => {
  try {
    const res = await processApi.getTypes().catch(() => null)

    console.log('获取流程类型响应:', res)

    if (Array.isArray(res)) {
      processTypes.value = res
    } else if (res && res.data && Array.isArray(res.data)) {
      processTypes.value = res.data
    } else {
      // 使用默认类型
      processTypes.value = [
        { value: 'leave', label: '请假申请', icon: 'Clock', color: '#409EFF', time: '1-3个工作日' },
        { value: 'expense', label: '费用报销', icon: 'Money', color: '#67c23a', time: '3-5个工作日' },
        { value: 'overtime', label: '加班申请', icon: 'Timer', color: '#e6a23c', time: '1-2个工作日' },
        { value: 'purchase', label: '物品采购', icon: 'Document', color: '#909399', time: '3-7个工作日' },
        { value: 'resign', label: '离职申请', icon: 'Setting', color: '#f56c6c', time: '7-15个工作日' }
      ]
    }
  } catch (error) {
    console.error('获取流程类型失败:', error)
    // 使用默认类型
    processTypes.value = [
      { value: 'leave', label: '请假申请', icon: 'Clock', color: '#409EFF', time: '1-3个工作日' },
      { value: 'expense', label: '费用报销', icon: 'Money', color: '#67c23a', time: '3-5个工作日' },
      { value: 'overtime', label: '加班申请', icon: 'Timer', color: '#e6a23c', time: '1-2个工作日' },
      { value: 'purchase', label: '物品采购', icon: 'Document', color: '#909399', time: '3-7个工作日' },
      { value: 'resign', label: '离职申请', icon: 'Setting', color: '#f56c6c', time: '7-15个工作日' }
    ]
  }
}

// 审批操作处理
const handleProcessApprove = async (process, comment) => {
  try {
    const res = await processApi.approve({
      processId: process.id,
      result: 1,
      comment: comment || '同意'
    })

    console.log('审批通过响应:', res)

    if (res && res.success) {
      ElMessage.success(res.message || '审批通过')
      detailDialogVisible.value = false
      await refreshAllData()
    } else {
      ElMessage.error(res?.message || '审批失败')
    }
  } catch (error) {
    console.error('审批通过失败:', error)
    ElMessage.error('审批失败，请稍后重试')
  }
}

const handleProcessReject = async (process, comment) => {
  try {
    const res = await processApi.approve({
      processId: process.id,
      result: 2,
      comment: comment || '不同意'
    })

    console.log('审批拒绝响应:', res)

    if (res && res.success) {
      ElMessage.success(res.message || '审批拒绝')
      detailDialogVisible.value = false
      await refreshAllData()
    } else {
      ElMessage.error(res?.message || '拒绝失败')
    }
  } catch (error) {
    console.error('审批拒绝失败:', error)
    ElMessage.error('拒绝失败，请稍后重试')
  }
}

const handleProcessCancel = async (process) => {
  try {
    const res = await processApi.cancel(process.id)

    if (res && (res.success || res.code === 200)) {
      ElMessage.success(res.message || '流程已撤销')
      detailDialogVisible.value = false
      await refreshAllData()
    } else {
      ElMessage.error(res?.message || '撤销失败')
    }
  } catch (error) {
    console.error('撤销流程失败:', error)
    ElMessage.error('撤销失败，请稍后重试')
  }
}

const handleProcessArchive = async (process) => {
  try {
    const res = await processApi.archive(process.id)

    if (res && (res.success || res.code === 200)) {
      ElMessage.success(res.message || '流程已归档')
      detailDialogVisible.value = false
      await refreshAllData()
    } else {
      ElMessage.error(res?.message || '归档失败')
    }
  } catch (error) {
    console.error('归档流程失败:', error)
    ElMessage.error('归档失败，请稍后重试')
  }
}

// 生命周期
onMounted(async () => {
  console.log('流程管理页面已加载')

  try {
    // 先获取用户信息确保已登录
    const userStore = useUserStore()
    if (!userStore.isLoggedIn) {
      console.warn('用户未登录')
      return
    }

    // 依次加载数据，避免并行请求导致的问题
    await fetchProcessStats()
    await fetchProcessTypes()
    await fetchMyApplyData()

    // 初始化统计卡片状态
    const stats = await processApi.getStats().catch(() => null)
    if (stats) {
      console.log('统计卡片数据已初始化:', stats)
    }
  } catch (error) {
    console.error('初始化数据失败:', error)
  }
})
</script>

<style scoped>
.process-management {
  padding: 20px;
}

.process-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.process-header h2 {
  margin: 0;
  color: #303133;
  font-size: 24px;
  font-weight: 600;
}

.stat-item {
  display: flex;
  align-items: center;
}

.stat-icon {
  width: 50px;
  height: 50px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 15px;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  line-height: 1;
  margin-bottom: 5px;
}

.stat-label {
  font-size: 14px;
  color: #909399;
}

.process-type-option {
  display: flex;
  align-items: center;
  padding: 5px 0;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.stat-card {
  transition: all 0.3s;
}

.stat-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.error-value {
  color: #f56c6c !important;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  line-height: 1;
  margin-bottom: 5px;
}

.stat-label {
  font-size: 14px;
  color: #909399;
}
</style>