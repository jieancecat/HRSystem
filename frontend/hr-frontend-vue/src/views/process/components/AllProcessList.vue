<template>
  <div class="all-process-list">
    <div class="list-header">
      <el-button type="primary" @click="refresh" :loading="loading">
        <el-icon><Refresh /></el-icon>刷新
      </el-button>
      <div class="header-right">
        <el-input
            v-model="searchKeyword"
            placeholder="搜索流程"
            clearable
            style="width: 200px; margin-right: 10px;"
            @input="handleSearch"
        />
        <span class="list-count">共 {{ filteredData.length }} 条记录</span>
      </div>
    </div>

    <el-table
        :data="filteredData"
        v-loading="loading"
        style="width: 100%"
    >
      <el-table-column prop="processNo" label="流程编号" width="120" />
      <el-table-column prop="title" label="流程标题" min-width="200" />
      <el-table-column prop="processType" label="类型" width="100">
        <template #default="{ row }">
          <el-tag :type="getTypeTagType(row.processType)" size="small">
            {{ row.processTypeName || getTypeText(row.processType) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="applicantName" label="申请人" width="120" />
      <el-table-column prop="status" label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="getStatusTagType(row.status)" size="small">
            {{ row.statusName || getStatusText(row.status) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="currentApproverName" label="当前处理人" width="120" />
      <el-table-column prop="createTime" label="创建时间" width="180">
        <template #default="{ row }">
          {{ formatDate(row.createTime) }}
        </template>
      </el-table-column>
      <el-table-column prop="updateTime" label="更新时间" width="180">
        <template #default="{ row }">
          {{ formatDate(row.updateTime) }}
        </template>
      </el-table-column>
      <el-table-column label="操作" width="150" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" size="small" @click="viewDetail(row)">
            详情
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-empty v-if="!loading && filteredData.length === 0" description="暂无流程数据" />
  </div>
</template>

<script setup>
import { defineProps, defineEmits, ref, computed, onMounted} from 'vue'
import { ElMessage } from 'element-plus'
import { Refresh } from '@element-plus/icons-vue'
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

const searchKeyword = ref('')
const list = ref([])
const loading = ref(false)

// AllProcessList.vue - 修改 fetchData 方法
const fetchData = async () => {
  loading.value = true
  try {
    console.log('开始获取全部流程数据...')
    const response = await processApi.getAll()
    console.log('API返回的响应:', response)
    console.log('response类型:', typeof response)
    console.log('response的keys:', Object.keys(response || {}))

    // 现在的response是分页对象：{records: [], total: x, ...}
    if (response && response.records !== undefined) {
      list.value = response.records
      console.log('成功获取流程数据，记录数:', response.records.length)
    } else if (response && response.data && response.data.records !== undefined) {
      list.value = response.data.records
      console.log('获取完整Result数据，记录数:', response.data.records.length)
    } else if (Array.isArray(response)) {
      list.value = response
      console.log('获取数组数据，记录数:', response.length)
    } else {
      console.warn('无法识别的响应格式:', response)
      // 只有明确有错误时才显示错误消息
      if (response && (response.message || response.msg)) {
        const errorMsg = response.message || response.msg
        ElMessage.error(errorMsg)
      } else if (response && response.code !== 200) {
        // 如果response有code但不是200，显示错误
        const errorMsg = response.message || response.msg || '获取数据失败'
        ElMessage.error(errorMsg)
      } else {
        // 否则，可能只是没有数据，不显示错误
        console.log('没有获取到数据或数据为空')
      }
      list.value = []
    }
  } catch (error) {
    console.error('获取全部流程失败:', error)
    ElMessage.error('获取数据失败: ' + (error.message || '未知错误'))
    list.value = []
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  if (!props.data || props.data.length === 0) {
    fetchData()
  } else {
    list.value = props.data
  }
})

defineExpose({
  refresh: fetchData
})

const filteredData = computed(() => {
  // 确保数据源是数组
  let dataSource = Array.isArray(list.value) ? list.value : []

  // 如果父组件传递了数据，优先使用父组件的数据
  if (props.data && Array.isArray(props.data) && props.data.length > 0) {
    dataSource = props.data
  }

  if (!searchKeyword.value) return dataSource

  const keyword = searchKeyword.value.toLowerCase()
  return dataSource.filter(item => {
    return (
        (item.title || '').toLowerCase().includes(keyword) ||
        (item.applicantName || '').toLowerCase().includes(keyword) ||
        (item.processNo || '').toLowerCase().includes(keyword)
    )
  })
})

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
      cancelled: '已撤销'
    }
    return texts[status] || status
  }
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

const viewDetail = (process) => {
  emit('view-detail', process)
}

const handleSearch = () => {}

const refresh = () => {
  if (props.data && props.data.length > 0) {
    emit('refresh')
  } else {
    fetchData()
  }
}
</script>

<style scoped>
.all-process-list {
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
</style>