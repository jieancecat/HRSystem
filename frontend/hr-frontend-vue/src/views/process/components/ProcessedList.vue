<template>
  <div class="processed-list">
    <div class="list-header">
      <div class="header-right">
        <el-input
            v-model="searchKeyword"
            placeholder="搜索流程"
            clearable
            style="width: 200px; margin-right: 10px;"
            @input="handleSearch"
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
        <span class="list-count">共 {{ filteredData.length }} 条记录</span>
      </div>
    </div>

    <el-table
        :data="filteredData"
        v-loading="loading"
        style="width: 100%"
        :default-sort="{ prop: 'updateTime', order: 'descending' }"
    >
      <el-table-column prop="processNo" label="流程编号" width="120" sortable />
      <el-table-column prop="title" label="流程标题" min-width="200">
        <template #default="{ row }">
          <div class="process-title">
            <el-icon :color="getTypeColor(row.processType)" class="process-icon">
              <component :is="getTypeIcon(row.processType)" />
            </el-icon>
            <span>{{ row.title }}</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column prop="applicantName" label="申请人" width="120" />
      <el-table-column prop="processType" label="类型" width="100">
        <template #default="{ row }">
          <el-tag :type="getTypeTagType(row.processType)" size="small">
            {{ row.processTypeName || getTypeText(row.processType) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="status" label="处理结果" width="100">
        <template #default="{ row }">
          <el-tag :type="getStatusTagType(row.status)" size="small">
            {{ row.statusName || getStatusText(row.status) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="updateTime" label="处理时间" width="180" sortable>
        <template #default="{ row }">
          {{ formatDate(row.updateTime) }}
        </template>
      </el-table-column>
      <el-table-column label="处理意见" min-width="200">
        <template #default="{ row }">
          <div class="process-comment">
            <span v-if="getLatestComment(row)">
              {{ getLatestComment(row) }}
            </span>
            <span v-else class="no-comment">无处理意见</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="150" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" size="small" @click="viewDetail(row)">
            详情
          </el-button>
          <el-button
              v-if="row.status === 2 && row.isArchived !== 1"
              type="success"
              size="small"
              @click="handleArchive(row)"
          >
            归档
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 空状态 -->
    <el-empty v-if="!loading && filteredData.length === 0" description="暂无已处理的流程">
      <el-button type="primary" @click="refresh">刷新</el-button>
    </el-empty>
  </div>
</template>

<script setup>
import { defineProps, defineEmits, ref, computed, onMounted, watch} from 'vue'
import { ElMessage } from 'element-plus'
import { Refresh, Search, Clock, Document, Money, Timer, Setting } from '@element-plus/icons-vue'
import { processApi } from '@/api/process'

const props = defineProps({
  data: {
    type: Array,
    default: () => []
  },
  loading: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['view-detail', 'refresh'])

// 状态
const searchKeyword = ref('')
const list = ref([])
const loading = ref(false)

// 获取数据的方法
const fetchData = async () => {
  loading.value = true
  try {
    const response = await processApi.getProcessed()
    console.log('已处理流程API返回:', response)

    // response已经是后端返回的data部分（Page对象或数组）
    if (response && response.records !== undefined) {
      // 分页对象格式
      list.value = response.records
      console.log('已处理流程数据，记录数:', response.records.length)
    } else if (Array.isArray(response)) {
      // 数组格式
      list.value = response
      console.log('已处理流程数据，记录数:', response.length)
    } else if (response && response.data && response.data.records !== undefined) {
      // 完整Result格式（备用）
      list.value = response.data.records
      console.log('已处理流程数据，记录数:', response.data.records.length)
    } else {
      // 只有明确有错误时才显示错误消息
      if (response && (response.message || response.msg)) {
        const errorMsg = response.message || response.msg
        ElMessage.error(errorMsg)
      } else if (response && response.code !== undefined && response.code !== 200) {
        const errorMsg = response.message || response.msg || '获取数据失败'
        ElMessage.error(errorMsg)
      }
      list.value = []
    }
  } catch (error) {
    console.error('获取已处理流程失败:', error)
    console.error('错误详情:', error.response?.data || error.message)
    ElMessage.error('获取数据失败: ' + (error.message || '未知错误'))
    list.value = []
  } finally {
    loading.value = false
  }
}

// 组件挂载时自动加载数据
onMounted(() => {
  // 如果父组件没有传递数据，则自己获取
  if (!props.data || props.data.length === 0) {
    fetchData()
  } else {
    list.value = props.data
  }
})

// 监听 props.data 变化
watch(() => props.data, (newData) => {
  if (newData && Array.isArray(newData)) {
    list.value = [...newData]
  }
}, { deep: true })

// 暴露方法给父组件
defineExpose({
  refresh: fetchData
})

// 计算属性
const filteredData = computed(() => {
  // 确保数据源是数组
  let dataSource = []

  // 优先使用 props.data，如果它是数组且不为空
  if (props.data && Array.isArray(props.data) && props.data.length > 0) {
    dataSource = props.data
  }
  // 否则使用 list.value，确保它也是数组
  else if (Array.isArray(list.value) && list.value.length > 0) {
    dataSource = list.value
  }

  if (!searchKeyword.value) return dataSource

  const keyword = searchKeyword.value.toLowerCase()
  return dataSource.filter(item => {
    return (
        item.title?.toLowerCase().includes(keyword) ||
        item.applicantName?.toLowerCase().includes(keyword) ||
        item.currentApproverName?.toLowerCase().includes(keyword)
    )
  })
})

// 工具函数
const getTypeIcon = (type) => {
  const icons = {
    leave: Clock,
    expense: Money,
    overtime: Timer,
    purchase: Document,
    resign: Setting
  }
  return icons[type] || Document
}

const getTypeColor = (type) => {
  const colors = {
    leave: '#409EFF',
    expense: '#67c23a',
    overtime: '#e6a23c',
    purchase: '#909399',
    resign: '#f56c6c'
  }
  return colors[type] || '#409EFF'
}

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

// 修改状态标签方法，支持整数状态
const getStatusTagType = (status) => {
  // 如果是数字，转换为对应的标签类型
  if (typeof status === 'number') {
    const types = {
      0: 'info',      // 待提交
      1: 'warning',   // 审批中
      2: 'success',   // 已完成
      3: 'danger',    // 已拒绝
      4: 'info'       // 已取消
    }
    return types[status] || 'info'
  } else {
    // 保持原有逻辑
    const types = {
      pending: 'warning',
      approved: 'success',
      rejected: 'danger',
      cancelled: 'info'
    }
    return types[status] || 'info'
  }
}

// 修改状态文本方法，支持整数状态
const getStatusText = (status) => {
  // 如果是数字，转换为对应的文本
  if (typeof status === 'number') {
    const texts = {
      0: '待提交',
      1: '审批中',
      2: '已完成',
      3: '已拒绝',
      4: '已撤销'
    }
    return texts[status] || status
  } else {
    // 保持原有逻辑
    const texts = {
      pending: '进行中',
      approved: '已通过',
      rejected: '已拒绝',
      cancelled: '已撤回'
    }
    return texts[status] || status
  }
}

const getLatestComment = (process) => {
  if (!process.approvalHistory || process.approvalHistory.length === 0) return null

  // 查找最近的处理意见
  const processedActions = process.approvalHistory.filter(record =>
      record.result === 1 || record.result === 2  // 1:同意, 2:拒绝
  )

  if (processedActions.length > 0) {
    const latestAction = processedActions[processedActions.length - 1]
    return latestAction.comment
  }

  return null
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

// 方法
const viewDetail = (process) => {
  emit('view-detail', process)
}

const handleArchive = (process) => {
  processApi.archive(process.id)
      .then(response => {
        if (response.code === 200) {
          ElMessage.success('流程已归档')
          process.isArchived = 1
        } else {
          ElMessage.error(response.message || '归档失败')
        }
      })
      .catch(error => {
        console.error('归档失败:', error)
        ElMessage.error('归档失败')
      })
}

const handleSearch = () => {
  // 搜索逻辑已在计算属性中处理
}

const refresh = () => {
  // 如果父组件提供了数据，触发父组件刷新
  if (props.data && props.data.length > 0) {
    emit('refresh')
  } else {
    // 否则自己刷新数据
    fetchData()
  }
}
</script>

<style scoped>
.processed-list {
  padding: 0;
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
  padding: 10px 0;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 10px;
}

.list-count {
  color: #909399;
  font-size: 14px;
}

.process-title {
  display: flex;
  align-items: center;
  gap: 8px;
}

.process-icon {
  font-size: 16px;
}

.process-comment {
  max-width: 300px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.no-comment {
  color: #909399;
  font-style: italic;
}
</style>