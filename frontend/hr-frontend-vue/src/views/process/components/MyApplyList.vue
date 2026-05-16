<template>
  <div class="my-apply-list">
    <div class="list-header">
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
        @row-click="handleRowClick"
    >
      <el-table-column prop="processNo" label="流程编号" width="120" />
      <el-table-column prop="title" label="流程标题" min-width="200" />
      <el-table-column prop="processTypeName" label="类型" width="100">
        <template #default="{ row }">
          <el-tag :type="getTypeTagType(row.processType)" size="small">
            {{ row.processTypeName || row.processType }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="applicantName" label="申请人" width="120">
        <template #default="{ row }">
          {{ row.applicantName || row.applicant?.name || '未知' }}
        </template>
      </el-table-column>
      <el-table-column prop="priorityName" label="紧急程度" width="100">
        <template #default="{ row }">
          <el-tag :type="getPriorityTagType(row.priority)" size="small">
            {{ row.priorityName || getPriorityText(row.priority) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="statusName" label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="getStatusTagType(row.status)" size="small">
            {{ row.statusName || getStatusText(row.status) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="createTime" label="创建时间" width="180" />
      <el-table-column label="操作" width="200" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" size="small" @click.stop="viewDetail(row)">
            详情
          </el-button>
          <el-button
              v-if="row.status === 0 || row.status === 1"
              type="warning"
              size="small"
              @click.stop="handleCancel(row)"
          >
            撤销
          </el-button>
          <el-button
              v-if="row.status === 3 || row.status === 4 || row.status === 5"
              type="danger"
              size="small"
              @click.stop="handleDelete(row)"
          >
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-empty v-if="!loading && filteredData.length === 0" description="暂无发起的流程" />
  </div>
</template>

<script setup>
import { defineProps, defineEmits, ref, computed, onMounted, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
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

const fetchData = async () => {
  loading.value = true
  try {
    // 使用父组件传递的数据
    if (props.data && Array.isArray(props.data)) {
      list.value = props.data.map(item => {
        // 确保数据有必要的字段
        return {
          ...item,
          processTypeName: item.processTypeName || getProcessTypeText(item.processType),
          statusName: item.statusName || getStatusText(item.status),
          priorityName: item.priorityName || getPriorityText(item.priority),
          applicantName: item.applicantName || item.applicant_name || '未知'
        }
      })
    }
  } catch (error) {
    console.error('获取我发起的流程失败:', error)
    list.value = []
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchData()
})

watch(() => props.data, (newData) => {
  if (newData && Array.isArray(newData)) {
    list.value = [...newData]
  }
}, { deep: true })

defineExpose({
  refresh: fetchData
})

const filteredData = computed(() => {
  let dataSource = list.value

  if (!searchKeyword.value) return dataSource

  const keyword = searchKeyword.value.toLowerCase()
  return dataSource.filter(item => {
    return (
        (item.title && item.title.toLowerCase().includes(keyword)) ||
        (item.applicantName && item.applicantName.toLowerCase().includes(keyword)) ||
        (item.processNo && item.processNo.toLowerCase().includes(keyword))
    )
  })
})

watch(() => props.data, (newData) => {
  if (newData && Array.isArray(newData)) {
    list.value = newData.map(item => ({
      ...item,
      processTypeName: item.processTypeName || getProcessTypeText(item.processType),
      statusName: item.statusName || getStatusText(item.status),
      priorityName: item.priorityName || getPriorityText(item.priority),
      applicantName: item.applicantName || item.applicant_name || '未知'
    }))
  }
}, { immediate: true, deep: true })

const getTypeTagType = (type) => {
  const types = {
    'leave': 'primary',
    'expense': 'success',
    'overtime': 'warning',
    'purchase': 'info',
    'resign': 'danger'
  }
  return types[type] || 'info'
}

const getProcessTypeText = (type) => {
  const types = {
    'leave': '请假',
    'expense': '报销',
    'overtime': '加班',
    'purchase': '采购',
    'resign': '离职'
  }
  return types[type] || type || '未知'
}

const getStatusTagType = (status) => {
  const types = {
    0: 'info',      // 待提交
    1: 'warning',   // 审批中
    2: 'success',   // 已完成
    3: 'danger',    // 已拒绝
    4: 'info'       // 已取消
  }
  return types[status] || 'info'
}

const getStatusText = (status) => {
  const statusMap = {
    0: '待提交',
    1: '审批中',
    2: '已完成',
    3: '已拒绝',
    4: '已取消',
    5: '已归档'
  }
  return statusMap[status] || '未知'
}

const getPriorityTagType = (priority) => {
  const types = {
    0: 'info',      // 普通
    1: 'warning',   // 紧急
    2: 'danger'     // 特急
  }
  return types[priority] || 'info'
}

const getPriorityText = (priority) => {
  const priorityMap = {
    0: '普通',
    1: '紧急',
    2: '特急'
  }
  return priorityMap[priority] || '普通'
}

const viewDetail = (process) => {
  console.log('点击详情按钮，流程数据:', process)
  emit('view-detail', process)
}

const handleRowClick = (row) => {
  // 行点击事件，可以根据需要实现
}

const handleCancel = (process) => {
  ElMessageBox.confirm('确定要撤销该流程吗？', '确认撤销', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      const response = await processApi.cancel(process.id)
      
      if (response) {
        ElMessage.success(response.message || '流程已撤销')
        await fetchData()
        emit('refresh')
      } else {
        ElMessage.error(response?.message || '撤销失败')
      }
    } catch (error) {
      console.error('撤销失败:', error)
      ElMessage.error('撤销失败: ' + (error.message || '未知错误'))
    }
  })
}

const handleDelete = (process) => {
  ElMessageBox.confirm('确定要删除该流程吗？删除后将无法恢复！', '确认删除', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'danger'
  }).then(async () => {
    try {
      const response = await processApi.delete(process.id)
      
      if (response) {
        ElMessage.success(response.message || '流程已删除')
        // 从本地列表中移除删除的项
        list.value = list.value.filter(item => item.id !== process.id)
        emit('refresh')
      } else {
        ElMessage.error(response?.message || '删除失败')
      }
    } catch (error) {
      console.error('删除失败:', error)
      ElMessage.error('删除失败: ' + (error.message || '未知错误'))
    }
  })
}

const handleSearch = () => {
  // 搜索处理
}

const refresh = () => {
  fetchData()
  emit('refresh')
}
</script>

<style scoped>
.my-apply-list {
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