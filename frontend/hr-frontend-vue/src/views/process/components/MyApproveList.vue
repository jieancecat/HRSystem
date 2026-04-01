<template>
  <div class="my-approve-list">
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
      <el-table-column prop="processTypeName" label="类型" width="100">
        <template #default="{ row }">
          <el-tag :type="getTypeTagType(row.processType)" size="small">
            {{ row.processTypeName }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="applicantName" label="申请人" width="120" />
      <el-table-column prop="deptName" label="部门" width="120" />
      <el-table-column prop="priorityName" label="紧急程度" width="100">
        <template #default="{ row }">
          <el-tag :type="getPriorityTagType(row.priority)" size="small">
            {{ row.priorityName }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="createTime" label="申请时间" width="180" />
      <el-table-column label="操作" width="200" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" size="small" @click="viewDetail(row)">
            详情
          </el-button>
          <el-button
              v-if="row.status === 1"
          type="success"
          size="small"
          @click="handleApprove(row)"
          >
          通过
          </el-button>
          <el-button
              v-if="row.status === 1"
              type="danger"
              size="small"
              @click="handleReject(row)"
          >
            拒绝
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-empty v-if="!loading && filteredData.length === 0" description="暂无待审批流程" />
  </div>
</template>

<script setup>
import { defineProps, defineEmits, ref, computed, onMounted} from 'vue'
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
    // 直接使用父组件传递的数据
    if (props.data && Array.isArray(props.data)) {
      list.value = props.data
    }
  } catch (error) {
    console.error('获取待审批流程失败:', error)
    list.value = []
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchData()
})

defineExpose({
  refresh: fetchData
})

const filteredData = computed(() => {
  let dataSource = []

  if (Array.isArray(list.value) && list.value.length > 0) {
    dataSource = list.value
  } else if (props.data && Array.isArray(props.data) && props.data.length > 0) {
    dataSource = props.data
  }

  if (!searchKeyword.value) return dataSource

  const keyword = searchKeyword.value.toLowerCase()
  return dataSource.filter(item => {
    return (
        item.title?.toLowerCase().includes(keyword) ||
        item.applicantName?.toLowerCase().includes(keyword) ||
        item.processNo?.toLowerCase().includes(keyword)
    )
  })
})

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

const getPriorityTagType = (priority) => {
  const types = {
    0: 'info',      // 普通
    1: 'warning',   // 紧急
    2: 'danger'     // 特急
  }
  return types[priority] || 'info'
}

const viewDetail = (process) => {
  emit('view-detail', process)
}

const handleApprove = (process) => {
  ElMessageBox.prompt('请输入审批意见', '审批通过', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    inputPlaceholder: '审批意见(可选)'  // 修复：使用英文半角括号
  }).then(({ value }) => {
    // 修复：使用正确的参数格式
    processApi.approve({
      processId: process.id,
      result: 1, // 1表示通过
      comment: value || ''
    }).then(response => {
      if (response && (response.code === 200 || response.success)) {
        ElMessage.success(response.message || '审批通过')
        fetchData()
        emit('refresh')
      } else {
        ElMessage.error(response?.message || '审批失败')
      }
    }).catch(error => {
      console.error('审批失败:', error)
      ElMessage.error('审批失败: ' + (error.message || '未知错误'))
    })
  })
}

const handleReject = (process) => {
  ElMessageBox.prompt('请输入拒绝原因', '审批拒绝', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    inputPlaceholder: '拒绝原因'
  }).then(({ value }) => {
    if (!value) {
      ElMessage.error('请填写拒绝原因')
      return
    }

    // 修复：使用正确的参数格式
    processApi.approve({
      processId: process.id,
      result: 2, // 2表示拒绝
      comment: value
    }).then(response => {
      if (response && (response.code === 200 || response.success)) {
        ElMessage.success(response.message || '已拒绝')
        fetchData()
        emit('refresh')
      } else {
        ElMessage.error(response?.message || '操作失败')
      }
    }).catch(error => {
      console.error('拒绝失败:', error)
      ElMessage.error('操作失败: ' + (error.message || '未知错误'))
    })
  })
}

const handleSearch = () => {}

const refresh = () => {
  fetchData()
}
</script>

<style scoped>
.my-approve-list {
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