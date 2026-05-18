<template>
  <div class="salary-container">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>薪资管理</span>
          <el-select v-model="selectedMonth" placeholder="选择月份" class="month-select" :disabled="userStore.isAdmin">
            <el-option v-for="month in months" :key="month" :label="month" :value="month" />
          </el-select>
        </div>
      </template>

      <div v-if="userStore.isAdmin || userStore.isManager" class="filter-bar">
        <el-select v-model="filterDeptId" placeholder="选择部门" class="filter-select" @change="loadSalary">
          <el-option :value="null" label="全部部门" />
          <el-option v-for="dept in deptList" :key="dept.id" :label="dept.deptName" :value="dept.id" />
        </el-select>
        <el-input
          v-model="searchName"
          placeholder="搜索员工姓名或用户名"
          class="filter-input"
          prefix-icon="el-icon-search"
          @keyup.enter="loadSalary"
        />
        <el-button @click="loadSalary" type="primary" icon="el-icon-search">查询</el-button>
        <el-button @click="resetFilter" icon="el-icon-refresh">重置</el-button>
      </div>

      <div v-if="userStore.isAdmin" class="admin-stats">
        <div class="stats-header">
          <h3>全公司薪资统计</h3>
        </div>
        <div class="stats-grid">
          <div class="stat-item">
            <span class="stat-label">薪资记录数</span>
            <span class="stat-value">{{ adminStats.total_count || 0 }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">已发放数</span>
            <span class="stat-value text-success">{{ adminStats.paid_count || 0 }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">平均薪资</span>
            <span class="stat-value">¥{{ formatMoney(adminStats.avg_salary) }}</span>
          </div>
          <div class="stat-item highlight">
            <span class="stat-label">薪资总额</span>
            <span class="stat-value">¥{{ formatMoney(adminStats.total_amount) }}</span>
          </div>
        </div>
      </div>

      <div v-if="userStore.isManager && !userStore.isAdmin" class="manager-stats">
        <div class="stats-header">
          <h3>部门薪资统计</h3>
        </div>
        <div class="stats-grid">
          <div class="stat-item">
            <span class="stat-label">薪资记录数</span>
            <span class="stat-value">{{ deptStats.total_count || 0 }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">已发放数</span>
            <span class="stat-value text-success">{{ deptStats.paid_count || 0 }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">平均薪资</span>
            <span class="stat-value">¥{{ formatMoney(deptStats.avg_salary) }}</span>
          </div>
          <div class="stat-item highlight">
            <span class="stat-label">薪资总额</span>
            <span class="stat-value">¥{{ formatMoney(deptStats.total_amount) }}</span>
          </div>
        </div>
      </div>

      <div v-if="!userStore.isAdmin && salaryList.length > 0" class="salary-summary">
        <div class="summary-item">
          <span class="summary-label">基本工资</span>
          <span class="summary-value">¥{{ formatMoney(currentSalary?.basic_salary) }}</span>
        </div>
        <div class="summary-item">
          <span class="summary-label">奖金</span>
          <span class="summary-value text-success">+¥{{ formatMoney(currentSalary?.bonus) }}</span>
        </div>
        <div class="summary-item">
          <span class="summary-label">津贴</span>
          <span class="summary-value text-success">+¥{{ formatMoney(currentSalary?.allowance) }}</span>
        </div>
        <div class="summary-item">
          <span class="summary-label">扣款</span>
          <span class="summary-value text-danger">-¥{{ formatMoney(currentSalary?.deduction) }}</span>
        </div>
        <div class="summary-item total">
          <span class="summary-label">实发工资</span>
          <span class="summary-value">¥{{ formatMoney(currentSalary?.total_salary) }}</span>
        </div>
      </div>

      <div v-if="salaryList.length === 0 && !userStore.isAdmin" class="empty-state">
        <el-empty description="暂无薪资数据" />
      </div>

      <el-table :data="salaryList" border stripe class="mt-4" v-if="salaryList.length > 0">
        <el-table-column prop="dept_name" label="部门" width="120" align="center" v-if="userStore.isAdmin || userStore.isManager" />
        <el-table-column prop="nick_name" label="姓名" width="100" align="center">
          <template #default="scope">{{ scope.row.nick_name || scope.row.username || '-' }}</template>
        </el-table-column>
        <el-table-column prop="pay_month" label="发薪月份" width="120" align="center" />
        <el-table-column prop="basic_salary" label="基本工资" width="120" align="right">
          <template #default="scope">¥{{ formatMoney(scope.row.basic_salary) }}</template>
        </el-table-column>
        <el-table-column prop="bonus" label="奖金" width="100" align="right">
          <template #default="scope">¥{{ formatMoney(scope.row.bonus) }}</template>
        </el-table-column>
        <el-table-column prop="allowance" label="津贴" width="100" align="right">
          <template #default="scope">¥{{ formatMoney(scope.row.allowance) }}</template>
        </el-table-column>
        <el-table-column prop="deduction" label="扣款" width="100" align="right">
          <template #default="scope">-¥{{ formatMoney(scope.row.deduction) }}</template>
        </el-table-column>
        <el-table-column prop="total_salary" label="实发工资" min-width="120" align="right">
          <template #default="scope">
            <span class="text-primary font-bold">¥{{ formatMoney(scope.row.total_salary) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="pay_date" label="发放日期" width="120" align="center" />
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="scope">
            <el-tag :type="scope.row.status === 1 ? 'success' : 'warning'" size="small">
              {{ scope.row.status === 1 ? '已发放' : '未发放' }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import request from '@/utils/request'
import { useUserStore } from '@/stores/userStore'

const userStore = useUserStore()
const salaryList = ref([])
const selectedMonth = ref('')
const adminStats = ref({})
const deptStats = ref({})
const deptList = ref([])
const filterDeptId = ref(null)
const searchName = ref('')

const months = computed(() => {
  const result = []
  const now = new Date()
  for (let i = 0; i < 12; i++) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
    result.push(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`)
  }
  return result
})

const currentSalary = computed(() => {
  if (!selectedMonth.value && salaryList.value.length > 0) {
    return salaryList.value[0]
  }
  return salaryList.value.find(s => s.payMonth === selectedMonth.value || s.pay_month === selectedMonth.value)
})

const formatMoney = (value) => {
  if (!value) return '0.00'
  return parseFloat(value).toFixed(2)
}

const loadSalary = async () => {
  try {
    if (userStore.isAdmin) {
      const params = {}
      if (filterDeptId.value != null && filterDeptId.value !== '') {
        params.deptId = filterDeptId.value
      }
      if (searchName.value && searchName.value.trim()) {
        params.searchName = searchName.value.trim()
      }
      const [salaryRes, statsRes] = await Promise.all([
        request.get('/salary/all', { params }),
        request.get('/salary/all/stats')
      ])
      salaryList.value = salaryRes || []
      adminStats.value = statsRes || {}
    } else if (userStore.isManager) {
      const params = {}
      if (searchName.value && searchName.value.trim()) {
        params.searchName = searchName.value.trim()
      }
      const response = await request.get('/salary/dept', { params })
      salaryList.value = response.salaries || []
      deptStats.value = response.stats || {}
    } else {
      const response = await request.get('/salary/my')
      salaryList.value = response || []
      if (salaryList.value.length > 0) {
        selectedMonth.value = salaryList.value[0].payMonth || salaryList.value[0].pay_month
      }
    }
  } catch (error) {
    console.error('获取薪资失败:', error)
    ElMessage.error('获取薪资失败')
  }
}

const resetFilter = () => {
  filterDeptId.value = null
  searchName.value = ''
  loadSalary()
}

const loadDeptList = async () => {
  try {
    const response = await request.get('/dept/list')
    deptList.value = response || []
  } catch (error) {
    console.error('获取部门列表失败:', error)
  }
}

onMounted(() => {
  if (userStore.isAdmin || userStore.isManager) {
    loadDeptList()
  }
  loadSalary()
})
</script>

<style scoped>
.salary-container {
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

.month-select {
  width: 150px;
}

.filter-bar {
  display: flex;
  gap: 16px;
  align-items: center;
  padding: 16px;
  background: #f5f7fa;
  border-radius: 8px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}

.filter-select {
  width: 200px;
}

.filter-input {
  width: 250px;
}

.admin-stats, .manager-stats {
  margin-bottom: 20px;
}

.stats-header {
  margin-bottom: 16px;
}

.stats-header h3 {
  font-size: 16px;
  font-weight: bold;
  color: #303133;
  margin: 0;
}

.stats-grid {
  display: flex;
  gap: 24px;
  padding: 20px;
  background: #f5f7fa;
  border-radius: 8px;
  flex-wrap: wrap;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 140px;
  padding: 16px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.stat-item.highlight {
  border: 2px solid #409eff;
}

.stat-label {
  font-size: 12px;
  color: #909399;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
}

.salary-summary {
  display: flex;
  gap: 24px;
  padding: 20px;
  background: #f5f7fa;
  border-radius: 8px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.summary-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 100px;
}

.summary-item.total {
  padding-left: 24px;
  border-left: 2px solid #e4e7ed;
}

.summary-label {
  font-size: 12px;
  color: #909399;
  margin-bottom: 8px;
}

.summary-value {
  font-size: 18px;
  font-weight: bold;
  color: #303133;
}

.text-success {
  color: #67c23a;
}

.text-danger {
  color: #f56c6c;
}

.text-primary {
  color: #409eff;
}

.font-bold {
  font-weight: bold;
}

.empty-state {
  display: flex;
  justify-content: center;
  padding: 40px;
}

.mt-4 {
  margin-top: 16px;
}
</style>