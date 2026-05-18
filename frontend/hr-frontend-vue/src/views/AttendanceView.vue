<template>
  <div class="attendance-container">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>考勤管理</span>
          <div class="flex gap-3" v-if="!userStore.isAdmin">
            <el-button @click="handleCheckIn" type="primary" :disabled="hasCheckedIn" icon="el-icon-video-play">
              {{ hasCheckedIn ? '已打卡' : '上班打卡' }}
            </el-button>
            <el-button @click="handleCheckOut" type="success" :disabled="!hasCheckedIn || hasCheckedOut" icon="el-icon-video-pause">
              {{ hasCheckedOut ? '已下班' : '下班打卡' }}
            </el-button>
          </div>
        </div>
      </template>

      <div v-if="userStore.isAdmin || userStore.isManager" class="filter-bar">
        <el-select v-model="filterDeptId" placeholder="选择部门" class="filter-select" @change="loadAttendance">
          <el-option :value="null" label="全部部门" />
          <el-option v-for="dept in deptList" :key="dept.id" :label="dept.deptName" :value="dept.id" />
        </el-select>
        <el-input
          v-model="searchName"
          placeholder="搜索员工姓名或用户名"
          class="filter-input"
          prefix-icon="el-icon-search"
          @keyup.enter="loadAttendance"
        />
        <el-button @click="loadAttendance" type="primary" icon="el-icon-search">查询</el-button>
        <el-button @click="resetFilter" icon="el-icon-refresh">重置</el-button>
      </div>

      <div v-if="userStore.isAdmin" class="admin-stats">
        <div class="stats-header">
          <h3>全公司考勤统计</h3>
        </div>
        <div class="stats-grid">
          <div class="stat-item">
            <span class="stat-label">统计人数</span>
            <span class="stat-value">{{ adminStats.total_users || 0 }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">考勤记录</span>
            <span class="stat-value">{{ adminStats.total_records || 0 }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">正常考勤</span>
            <span class="stat-value text-success">{{ adminStats.normal_count || 0 }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">迟到次数</span>
            <span class="stat-value text-warning">{{ adminStats.late_count || 0 }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">早退次数</span>
            <span class="stat-value text-warning">{{ adminStats.early_count || 0 }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">缺勤次数</span>
            <span class="stat-value text-danger">{{ adminStats.absent_count || 0 }}</span>
          </div>
          <div class="stat-item highlight">
            <span class="stat-label">平均工时</span>
            <span class="stat-value">{{ formatHours(adminStats.avg_work_hours) }}h</span>
          </div>
          <div class="stat-item highlight">
            <span class="stat-label">考勤率</span>
            <span class="stat-value">{{ attendanceRate }}%</span>
          </div>
        </div>
      </div>

      <div v-if="userStore.isManager && !userStore.isAdmin" class="manager-stats">
        <div class="stats-header">
          <h3>部门考勤统计</h3>
        </div>
        <div class="stats-grid">
          <div class="stat-item">
            <span class="stat-label">统计人数</span>
            <span class="stat-value">{{ deptStats.total_users || 0 }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">考勤记录</span>
            <span class="stat-value">{{ deptStats.total_records || 0 }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">正常考勤</span>
            <span class="stat-value text-success">{{ deptStats.normal_count || 0 }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">迟到次数</span>
            <span class="stat-value text-warning">{{ deptStats.late_count || 0 }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">早退次数</span>
            <span class="stat-value text-warning">{{ deptStats.early_count || 0 }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">缺勤次数</span>
            <span class="stat-value text-danger">{{ deptStats.absent_count || 0 }}</span>
          </div>
          <div class="stat-item highlight">
            <span class="stat-label">平均工时</span>
            <span class="stat-value">{{ formatHours(deptStats.avg_work_hours) }}h</span>
          </div>
          <div class="stat-item highlight">
            <span class="stat-label">考勤率</span>
            <span class="stat-value">{{ deptAttendanceRate }}%</span>
          </div>
        </div>
      </div>

      <div v-if="!userStore.isAdmin" class="checkin-summary">
        <div class="checkin-item">
          <div class="checkin-icon" :class="{ 'success': hasCheckedIn }">
            <el-icon :size="32"><Clock /></el-icon>
          </div>
          <div class="checkin-info">
            <span class="checkin-label">上班时间</span>
            <span class="checkin-value">{{ todayCheckIn || '--:--' }}</span>
          </div>
        </div>
        <div class="checkin-divider"></div>
        <div class="checkin-item">
          <div class="checkin-icon" :class="{ 'success': hasCheckedOut }">
            <el-icon :size="32"><Clock /></el-icon>
          </div>
          <div class="checkin-info">
            <span class="checkin-label">下班时间</span>
            <span class="checkin-value">{{ todayCheckOut || '--:--' }}</span>
          </div>
        </div>
        <div class="checkin-divider"></div>
        <div class="checkin-item">
          <div class="checkin-icon warning">
            <el-icon :size="32"><Timer /></el-icon>
          </div>
          <div class="checkin-info">
            <span class="checkin-label">工作时长</span>
            <span class="checkin-value">{{ workHours || '0.00' }}h</span>
          </div>
        </div>
      </div>
    </el-card>

    <el-card class="box-card mt-4">
      <template #header>
        <div class="card-header">
          <span>考勤记录</span>
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            class="date-picker"
            @change="loadAttendance"
          />
        </div>
      </template>

      <div v-if="attendanceList.length === 0" class="empty-state">
        <el-empty description="暂无考勤数据" />
      </div>

      <el-table v-else :data="attendanceList" border stripe>
        <el-table-column prop="deptName" label="部门" width="120" align="center" v-if="userStore.isAdmin || userStore.isManager" />
        <el-table-column prop="nick_name" label="姓名" width="100" align="center">
          <template #default="scope">{{ scope.row.nick_name || scope.row.username || '-' }}</template>
        </el-table-column>
        <el-table-column prop="attendance_date" label="日期" width="120" align="center" />
        <el-table-column prop="check_in_time" label="上班时间" width="120" align="center" />
        <el-table-column prop="check_out_time" label="下班时间" width="120" align="center" />
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="scope">
            <el-tag :type="getStatusType(scope.row.status)" size="small">
              {{ getStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="late_minutes" label="迟到(分)" width="100" align="center" />
        <el-table-column prop="early_minutes" label="早退(分)" width="100" align="center" />
        <el-table-column prop="work_hours" label="工作时长" width="100" align="center" />
        <el-table-column prop="overtime_hours" label="加班时长" width="100" align="center" />
        <el-table-column prop="remark" label="备注" />
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Clock, Timer } from '@element-plus/icons-vue'
import request from '@/utils/request'
import dayjs from 'dayjs'
import { useUserStore } from '@/stores/userStore'

const userStore = useUserStore()
const attendanceList = ref([])
const dateRange = ref([dayjs().subtract(30, 'day').toDate(), new Date()])
const todayCheckIn = ref('')
const todayCheckOut = ref('')
const workHours = ref('0.00')
const hasCheckedIn = ref(false)
const hasCheckedOut = ref(false)
const adminStats = ref({})
const deptStats = ref({})
const deptList = ref([])
const filterDeptId = ref(null)
const searchName = ref('')

const attendanceRate = computed(() => {
  const total = adminStats.value.total_records || 0
  const normal = adminStats.value.normal_count || 0
  if (total === 0) return '0.00'
  return ((normal / total) * 100).toFixed(2)
})

const deptAttendanceRate = computed(() => {
  console.log('计算部门考勤率:', deptStats.value)
  const total = deptStats.value.total_records || 0
  const normal = deptStats.value.normal_count || 0
  console.log('total:', total, 'normal:', normal)
  if (total === 0) return '0.00'
  return ((normal / total) * 100).toFixed(2)
})

const getStatusType = (status) => {
  const types = { 0: 'danger', 1: 'success', 2: 'warning', 3: 'warning', 4: 'info' }
  return types[status] || 'info'
}

const getStatusText = (status) => {
  const texts = { 0: '缺勤', 1: '正常', 2: '迟到', 3: '早退', 4: '请假' }
  return texts[status] || '未知'
}

const formatHours = (value) => {
  if (!value) return '0.00'
  return parseFloat(value).toFixed(2)
}

const loadAttendance = async () => {
  console.log('开始加载考勤数据...')
  console.log('isAdmin:', userStore.isAdmin)
  console.log('isManager:', userStore.isManager)
  console.log('roles:', userStore.roles)
  
  try {
    if (userStore.isAdmin) {
      const params = {
        startDate: dayjs(dateRange.value[0]).format('YYYY-MM-DD'),
        endDate: dayjs(dateRange.value[1]).format('YYYY-MM-DD')
      }
      if (filterDeptId.value != null && filterDeptId.value !== '') {
        params.deptId = filterDeptId.value
      }
      if (searchName.value && searchName.value.trim()) {
        params.searchName = searchName.value.trim()
      }
      const [attendanceRes, statsRes] = await Promise.all([
        request.get('/attendance/all', { params }),
        request.get('/attendance/all/stats')
      ])
      attendanceList.value = attendanceRes || []
      adminStats.value = statsRes || {}
    } else if (userStore.isManager) {
      const params = {
        startDate: dayjs(dateRange.value[0]).format('YYYY-MM-DD'),
        endDate: dayjs(dateRange.value[1]).format('YYYY-MM-DD')
      }
      if (searchName.value && searchName.value.trim()) {
        params.searchName = searchName.value.trim()
      }
      const [attendanceRes, statsRes] = await Promise.all([
        request.get('/attendance/dept', { params }),
        request.get('/attendance/dept/stats')
      ])
      console.log('部门考勤数据:', attendanceRes)
      console.log('部门考勤统计:', statsRes)
      attendanceList.value = attendanceRes || []
      deptStats.value = statsRes || {}
      console.log('更新后的deptStats:', deptStats.value)
    } else {
      const response = await request.get('/attendance/my')
      attendanceList.value = response || []

      const today = dayjs().format('YYYY-MM-DD')
      const todayRecord = attendanceList.value.find(item =>
        item.attendance_date === today ||
        (item.attendance_date && dayjs(item.attendance_date).format('YYYY-MM-DD') === today)
      )

      if (todayRecord) {
        todayCheckIn.value = todayRecord.check_in_time || '--:--'
        todayCheckOut.value = todayRecord.check_out_time || '--:--'
        workHours.value = todayRecord.work_hours || '0.00'
        hasCheckedIn.value = !!todayRecord.check_in_time
        hasCheckedOut.value = !!todayRecord.check_out_time
      }
    }
  } catch (error) {
    console.error('获取考勤失败:', error)
    ElMessage.error('获取考勤失败')
  }
}

const resetFilter = () => {
  filterDeptId.value = null
  searchName.value = ''
  loadAttendance()
}

const loadDeptList = async () => {
  try {
    const response = await request.get('/dept/list')
    deptList.value = response || []
  } catch (error) {
    console.error('获取部门列表失败:', error)
  }
}

const handleCheckIn = async () => {
  try {
    const response = await request.post('/attendance/checkin')
    ElMessage.success(response.message || '打卡成功')
    loadAttendance()
  } catch (error) {
    ElMessage.error('打卡失败')
  }
}

const handleCheckOut = async () => {
  try {
    const response = await request.post('/attendance/checkout')
    ElMessage.success(response.message || '下班打卡成功')
    loadAttendance()
  } catch (error) {
    ElMessage.error('打卡失败')
  }
}

onMounted(() => {
    if (userStore.isAdmin || userStore.isManager) {
        loadDeptList()
    }
    loadAttendance()
})
</script>

<style scoped>
.attendance-container {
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

.mt-4 {
  margin-top: 16px;
}

.date-picker {
  width: 280px;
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
  gap: 16px;
  padding: 20px;
  background: #f5f7fa;
  border-radius: 8px;
  flex-wrap: wrap;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 120px;
  padding: 12px 16px;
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
  margin-bottom: 6px;
}

.stat-value {
  font-size: 20px;
  font-weight: bold;
  color: #303133;
}

.text-success {
  color: #67c23a;
}

.text-warning {
  color: #e6a23c;
}

.text-danger {
  color: #f56c6c;
}

.checkin-summary {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 24px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 12px;
  margin-top: 16px;
}

.checkin-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 0 32px;
}

.checkin-icon {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.checkin-icon.success {
  background: rgba(103, 194, 58, 0.3);
}

.checkin-icon.warning {
  background: rgba(230, 162, 60, 0.3);
}

.checkin-info {
  display: flex;
  flex-direction: column;
}

.checkin-label {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.8);
}

.checkin-value {
  font-size: 24px;
  font-weight: bold;
  color: white;
}

.checkin-divider {
  width: 1px;
  height: 48px;
  background: rgba(255, 255, 255, 0.3);
}

.empty-state {
  display: flex;
  justify-content: center;
  padding: 40px;
}
</style>