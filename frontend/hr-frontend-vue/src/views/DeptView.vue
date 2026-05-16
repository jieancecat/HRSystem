<template>
  <div class="dept-management">
    <!-- 页面标题 -->
    <div class="page-header">
      <div class="header-left">
        <h2>部门管理</h2>
        <p class="header-desc">管理企业组织架构与部门信息</p>
      </div>
      <el-button v-if="isAdmin" type="primary" size="large" @click="handleAdd(null)">
        <el-icon><Plus /></el-icon>
        新增部门
      </el-button>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-row" v-if="dashboardLoaded">
      <div class="stat-item">
        <div class="stat-bg purple">
          <el-icon class="stat-icon"><User /></el-icon>
        </div>
        <div class="stat-content">
          <span class="stat-number">{{ totalEmployees }}</span>
          <span class="stat-title">在职员工</span>
          <span class="stat-trend up">
            <el-icon><ArrowUp /></el-icon>12%
          </span>
        </div>
      </div>
      
      <div class="stat-item">
        <div class="stat-bg green">
          <el-icon class="stat-icon"><OfficeBuilding /></el-icon>
        </div>
        <div class="stat-content">
          <span class="stat-number">{{ deptCount }}</span>
          <span class="stat-title">部门总数</span>
          <span class="stat-trend">
            较上月持平
          </span>
        </div>
      </div>
      
      <div class="stat-item">
        <div class="stat-bg orange">
          <el-icon class="stat-icon"><TrendCharts /></el-icon>
        </div>
        <div class="stat-content">
          <span class="stat-number">{{ avgEmployeesPerDept }}</span>
          <span class="stat-title">平均人数</span>
          <span class="stat-trend up">
            <el-icon><ArrowUp /></el-icon>5%
          </span>
        </div>
      </div>
      
      <div class="stat-item">
        <div class="stat-bg red">
          <el-icon class="stat-icon"><Money /></el-icon>
        </div>
        <div class="stat-content">
          <span class="stat-number">{{ formatBudget(totalBudget) }}</span>
          <span class="stat-title">年度预算</span>
          <span class="stat-trend down">
            <el-icon><ArrowDown /></el-icon>3%
          </span>
        </div>
      </div>
    </div>

    <!-- 图表区域 -->
    <div class="charts-section" v-if="dashboardLoaded">
      <!-- 部门人数柱状图 -->
      <el-card class="chart-card" shadow="never">
        <template #header>
          <div class="chart-header">
            <span class="chart-title">部门人数分布</span>
            <el-radio-group v-model="chartTimeRange" size="small">
              <el-radio-button label="week">本周</el-radio-button>
              <el-radio-button label="month">本月</el-radio-button>
              <el-radio-button label="year">全年</el-radio-button>
            </el-radio-group>
          </div>
        </template>
        <div ref="employeeChartRef" class="chart-container"></div>
      </el-card>

      <!-- 员工构成环形图 -->
      <el-card class="chart-card" shadow="never">
        <template #header>
          <div class="chart-header">
            <span class="chart-title">员工性别构成</span>
            <el-tooltip content="显示各部门男女比例" placement="top">
              <el-icon class="help-icon"><InfoFilled /></el-icon>
            </el-tooltip>
          </div>
        </template>
        <div ref="genderChartRef" class="chart-container"></div>
      </el-card>
    </div>

    <!-- 第二行图表 -->
    <div class="charts-section" v-if="dashboardLoaded">
      <!-- 考勤统计 -->
      <el-card class="chart-card" shadow="never">
        <template #header>
          <div class="chart-header">
            <span class="chart-title">部门考勤率</span>
            <span class="chart-subtitle">最近30天数据</span>
          </div>
        </template>
        <div class="attendance-list">
          <div v-for="(item, index) in attendanceStats" :key="index" class="attendance-item">
            <div class="dept-info">
              <span class="dept-name">{{ item.dept_name }}</span>
              <span class="dept-count">{{ item.total_users }}人</span>
            </div>
            <div class="attendance-bar-wrapper">
              <div class="attendance-bar">
                <div 
                  class="attendance-fill" 
                  :class="getAttendanceClass(item.attendance_rate)"
                  :style="{ width: (item.attendance_rate || 0) + '%' }"
                ></div>
              </div>
              <span class="attendance-rate">{{ (item.attendance_rate || 0).toFixed(1) }}%</span>
            </div>
          </div>
        </div>
      </el-card>

      <!-- 请假统计 -->
      <el-card class="chart-card" shadow="never">
        <template #header>
          <div class="chart-header">
            <span class="chart-title">请假申请统计</span>
            <el-tag type="info" size="small">本月</el-tag>
          </div>
        </template>
        <div ref="leaveChartRef" class="chart-container"></div>
      </el-card>
    </div>

    <!-- 部门列表 -->
    <el-card class="dept-table-card" shadow="never">
      <template #header>
        <div class="table-header">
          <span class="table-title">部门列表</span>
          <div class="table-actions">
            <el-input 
              v-model="searchKeyword" 
              placeholder="搜索部门" 
              size="small"
              clearable
              style="width: 200px; margin-right: 12px;"
            >
              <template #prefix>
                <el-icon><Search /></el-icon>
              </template>
            </el-input>
            <el-button size="small" @click="refreshData">
              <el-icon><Refresh /></el-icon>
            </el-button>
          </div>
        </div>
      </template>
      
      <el-table
        :data="filteredDeptTree"
        row-key="id"
        border
        default-expand-all
        :tree-props="{ children: 'children' }"
        v-loading="loading"
        stripe
      >
        <el-table-column prop="deptName" label="部门名称" min-width="180">
          <template #default="{ row }">
            <div class="dept-name-cell">
              <div class="dept-icon-small" :class="getDeptIconClass(row.departmentType)">
                <el-icon><component :is="getDeptIcon(row.departmentType)" /></el-icon>
              </div>
              <span class="dept-name-text">{{ row.deptName }}</span>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column prop="leader" label="负责人" width="100" />
        
        <el-table-column prop="employeeCount" label="员工数" width="80" align="center">
          <template #default="{ row }">
            <el-tag size="small" type="info">{{ row.employeeCount || 0 }}人</el-tag>
          </template>
        </el-table-column>
        
        <el-table-column label="编制使用率" width="120" align="center">
          <template #default="{ row }">
            <el-progress 
              :percentage="getUsageRate(row)" 
              :color="getProgressColor"
              :stroke-width="8"
              :show-text="false"
            />
            <span class="usage-text">{{ getUsageRate(row) }}%</span>
          </template>
        </el-table-column>
        
        <el-table-column v-if="isAdmin" prop="budget" label="预算" width="120" align="right">
          <template #default="{ row }">
            <span class="budget-text">{{ row.budget ? formatBudget(row.budget) : '-' }}</span>
          </template>
        </el-table-column>
        
        <el-table-column prop="departmentType" label="类型" width="100">
          <template #default="{ row }">
            <el-tag size="small" :type="getDeptTypeTag(row.departmentType)">
              {{ row.departmentType || '其他' }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column label="状态" width="80" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 0 ? 'success' : 'danger'" size="small" effect="dark">
              {{ row.status === 0 ? '正常' : '停用' }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column label="部门管理员" width="150">
          <template #default="{ row }">
            <div v-if="row.managerName" class="manager-info">
              <span class="manager-name">{{ row.managerName }}</span>
              <span v-if="row.managerPhone" class="manager-phone">{{ row.managerPhone }}</span>
            </div>
            <span v-else class="no-manager">-</span>
          </template>
        </el-table-column>
        
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button v-if="isAdmin" link type="primary" size="small" @click="handleAdd(row)">
              <el-icon><Plus /></el-icon>新增子部门
            </el-button>
            <el-button 
              v-if="isAdmin || (currentUserDeptId === row.id)" 
              link type="primary" size="small" @click="handleEdit(row)">
              <el-icon><Edit /></el-icon>编辑
            </el-button>
            <el-button v-if="isAdmin" link type="danger" size="small" @click="handleDelete(row.id)">
              <el-icon><Delete /></el-icon>删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 新增/编辑对话框 -->
    <el-dialog
      v-model="dialog.visible"
      :title="dialog.title"
      width="600px"
      destroy-on-close
      @close="resetForm"
    >
      <el-form :model="form" ref="formRef" :rules="rules" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="部门名称" prop="deptName">
              <el-input v-model="form.deptName" placeholder="请输入部门名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="上级部门">
              <el-tree-select
                v-model="form.parentId"
                :data="deptTreeForSelect"
                :props="{ label: 'deptName', children: 'children' }"
                node-key="id"
                check-strictly
                placeholder="顶级部门"
                style="width: 100%;"
              />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="负责人">
              <el-input v-model="form.leader" placeholder="负责人姓名" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="部门类型">
              <el-select v-model="form.departmentType" placeholder="选择类型" style="width: 100%;">
                <el-option label="技术部" value="技术部" />
                <el-option label="管理部" value="管理部" />
                <el-option label="销售部" value="销售部" />
                <el-option label="市场部" value="市场部" />
                <el-option label="财务部" value="财务部" />
                <el-option label="人力资源部" value="人力资源部" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="电话">
              <el-input v-model="form.phone" placeholder="联系电话" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="邮箱">
              <el-input v-model="form.email" type="email" placeholder="邮箱地址" />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="预算">
              <el-input-number v-model="form.budget" :min="0" :step="10000" style="width: 100%;" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="编制人数">
              <el-input-number v-model="form.headcountPlan" :min="0" :max="999" style="width: 100%;" />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-form-item label="状态">
          <el-radio-group v-model="form.status">
            <el-radio :label="0">正常运营</el-radio>
            <el-radio :label="1">暂停运营</el-radio>
          </el-radio-group>
        </el-form-item>
        
        <el-form-item label="部门描述">
          <el-input 
            v-model="form.description" 
            type="textarea" 
            :rows="3"
            placeholder="请输入部门职能描述"
          />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="dialog.visible = false">取消</el-button>
        <el-button type="primary" @click="submitForm" :loading="dialog.loading">
          {{ form.id ? '保存修改' : '确认新增' }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import * as echarts from 'echarts'
import { 
  User, OfficeBuilding, TrendCharts, Money, Plus, Edit, Delete, 
  Search, Refresh, ArrowUp, ArrowDown, InfoFilled, 
  Monitor, Setting, ShoppingCart, Wallet, PieChart
} from '@element-plus/icons-vue'
import { deptApi } from '@/api/dept'
import { useUserStore } from '@/stores/userStore'

// 数据
const loading = ref(false)
const dashboardLoaded = ref(false)
const deptTree = ref([])
const deptTreeForSelect = ref([])
const formRef = ref()
const searchKeyword = ref('')
const chartTimeRange = ref('month')

// 用户状态
const userStore = useUserStore()
const isAdmin = computed(() => userStore.isAdmin)
const currentUserDeptId = computed(() => userStore.userInfo?.deptId)

const statistics = ref([])
const employeeDistribution = ref([])
const attendanceStats = ref([])
const leaveStats = ref([])
const managerInfo = ref([])

// 图表实例
const employeeChartRef = ref()
const genderChartRef = ref()
const leaveChartRef = ref()
let employeeChart = null
let genderChart = null
let leaveChart = null

// 对话框
const dialog = reactive({
  visible: false,
  title: '新增部门',
  loading: false
})

const form = reactive({
  id: null,
  deptName: '',
  parentId: null,
  leader: '',
  phone: '',
  email: '',
  budget: null,
  headcountPlan: null,
  departmentType: '',
  description: '',
  status: 0
})

const rules = {
  deptName: [
    { required: true, message: '请输入部门名称', trigger: 'blur' },
    { min: 2, max: 20, message: '长度在 2 到 20 个字符', trigger: 'blur' }
  ]
}

// 计算属性
const totalEmployees = computed(() => {
  return statistics.value.reduce((sum, item) => sum + (item.employee_count || 0), 0)
})

const deptCount = computed(() => statistics.value.length)

const avgEmployeesPerDept = computed(() => {
  return deptCount.value > 0 ? Math.round(totalEmployees.value / deptCount.value) : 0
})

const totalBudget = computed(() => {
  return statistics.value.reduce((sum, item) => sum + (parseFloat(item.budget) || 0), 0)
})

const filteredDeptTree = computed(() => {
  if (!searchKeyword.value) return deptTree.value
  const keyword = searchKeyword.value.toLowerCase()
  const filterTree = (nodes) => {
    return nodes.filter(node => {
      const match = node.deptName.toLowerCase().includes(keyword)
      if (node.children) {
        node.children = filterTree(node.children)
        return match || node.children.length > 0
      }
      return match
    })
  }
  return filterTree([...deptTree.value])
})

// 方法
const formatBudget = (value) => {
  if (!value) return '0'
  const num = parseFloat(value)
  if (num >= 100000000) {
    return (num / 100000000).toFixed(2) + '亿'
  } else if (num >= 10000) {
    return (num / 10000).toFixed(2) + '万'
  }
  return num.toFixed(0)
}

const getAttendanceClass = (rate) => {
  if (rate >= 90) return 'excellent'
  if (rate >= 80) return 'good'
  if (rate >= 60) return 'warning'
  return 'danger'
}

const getUsageRate = (row) => {
  if (!row.headcountPlan) return 0
  return Math.round(((row.employeeCount || 0) / row.headcountPlan) * 100)
}

const getProgressColor = (percentage) => {
  if (percentage < 50) return '#67C23A'
  if (percentage < 80) return '#E6A23C'
  return '#F56C6C'
}

const getDeptTypeTag = (type) => {
  const map = {
    '技术部': 'primary',
    '管理部': 'success',
    '销售部': 'warning',
    '市场部': 'danger',
    '财务部': 'info'
  }
  return map[type] || ''
}

const getDeptIcon = (type) => {
  const map = {
    '技术部': 'Monitor',
    '管理部': 'Setting',
    '销售部': 'ShoppingCart',
    '市场部': 'PieChart',
    '财务部': 'Wallet'
  }
  return map[type] || 'OfficeBuilding'
}

const getDeptIconClass = (type) => {
  const map = {
    '技术部': 'tech',
    '管理部': 'manage',
    '销售部': 'sales',
    '市场部': 'market',
    '财务部': 'finance'
  }
  return map[type] || 'default'
}

// 初始化图表
const initCharts = () => {
  // 部门人数柱状图
  if (employeeChartRef.value) {
    employeeChart = echarts.init(employeeChartRef.value)
    const option = {
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      grid: { left: '3%', right: '4%', bottom: '3%', top: '10%', containLabel: true },
      xAxis: {
        type: 'category',
        data: statistics.value.map(item => item.dept_name),
        axisLabel: { interval: 0, rotate: 30, fontSize: 11 }
      },
      yAxis: { type: 'value', minInterval: 1 },
      series: [{
        name: '员工数',
        type: 'bar',
        data: statistics.value.map(item => item.employee_count),
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#6366F1' },
            { offset: 1, color: '#8B5CF6' }
          ]),
          borderRadius: [4, 4, 0, 0]
        },
        label: { show: true, position: 'top', fontSize: 11 }
      }]
    }
    employeeChart.setOption(option)
  }

  // 性别构成饼图
  if (genderChartRef.value) {
    genderChart = echarts.init(genderChartRef.value)
    const totalMale = employeeDistribution.value.reduce((sum, item) => sum + (item.male_count || 0), 0)
    const totalFemale = employeeDistribution.value.reduce((sum, item) => sum + (item.female_count || 0), 0)
    
    const option = {
      tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
      legend: { bottom: '5%', left: 'center' },
      series: [{
        name: '性别构成',
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['50%', '45%'],
        avoidLabelOverlap: false,
        itemStyle: { borderRadius: 10, borderColor: '#fff', borderWidth: 2 },
        label: { show: false, position: 'center' },
        emphasis: {
          label: { show: true, fontSize: 20, fontWeight: 'bold' }
        },
        labelLine: { show: false },
        data: [
          { value: totalMale, name: '男性', itemStyle: { color: '#3B82F6' } },
          { value: totalFemale, name: '女性', itemStyle: { color: '#EC4899' } }
        ]
      }]
    }
    genderChart.setOption(option)
  }

  // 请假统计图
  if (leaveChartRef.value) {
    leaveChart = echarts.init(leaveChartRef.value)
    const option = {
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      legend: { data: ['待审批', '已通过', '已拒绝'], bottom: 0 },
      grid: { left: '3%', right: '4%', bottom: '15%', top: '5%', containLabel: true },
      xAxis: {
        type: 'category',
        data: leaveStats.value.map(item => item.dept_name),
        axisLabel: { interval: 0, rotate: 30, fontSize: 10 }
      },
      yAxis: { type: 'value', minInterval: 1 },
      series: [
        {
          name: '待审批',
          type: 'bar',
          stack: 'total',
          data: leaveStats.value.map(item => item.pending_count || 0),
          itemStyle: { color: '#F59E0B' }
        },
        {
          name: '已通过',
          type: 'bar',
          stack: 'total',
          data: leaveStats.value.map(item => item.approved_count || 0),
          itemStyle: { color: '#10B981' }
        },
        {
          name: '已拒绝',
          type: 'bar',
          stack: 'total',
          data: leaveStats.value.map(item => item.rejected_count || 0),
          itemStyle: { color: '#EF4444' }
        }
      ]
    }
    leaveChart.setOption(option)
  }
}

// 加载数据
const loadDeptTree = async () => {
        loading.value = true
        try {
            const data = await deptApi.getTree()
            deptTree.value = addLevel(data || [])
            deptTreeForSelect.value = [{ id: 0, deptName: '顶级部门', children: data }]
            
            if (statistics.value.length > 0) {
                const statsMap = new Map(statistics.value.map(s => [s.dept_id, s]))
                const addEmployeeCount = (depts) => {
                    depts.forEach(dept => {
                        const stats = statsMap.get(dept.id)
                        if (stats) {
                            dept.employeeCount = stats.employee_count
                        }
                        if (dept.children && dept.children.length > 0) {
                            addEmployeeCount(dept.children)
                        }
                    })
                }
                addEmployeeCount(deptTree.value)
            }
            
            if (managerInfo.value.length > 0) {
                const managerMap = new Map(managerInfo.value.map(m => [m.dept_id, m]))
                const addManagerInfo = (depts) => {
                    depts.forEach(dept => {
                        const manager = managerMap.get(dept.id)
                        if (manager) {
                            dept.managerName = manager.manager_name
                            dept.managerPhone = manager.manager_phone
                        }
                        if (dept.children && dept.children.length > 0) {
                            addManagerInfo(dept.children)
                        }
                    })
                }
                addManagerInfo(deptTree.value)
            }
        } catch (error) {
            console.error('加载部门树失败:', error)
            ElMessage.error('加载部门数据失败')
        } finally {
            loading.value = false
        }
    }

const addLevel = (depts, level = 0) => {
  return depts.map(dept => ({
    ...dept,
    level,
    children: dept.children ? addLevel(dept.children, level + 1) : []
  }))
}

const loadDashboard = async () => {
        try {
            const data = await deptApi.getDashboard()
            statistics.value = data.statistics || []
            employeeDistribution.value = data.employeeDistribution || []
            attendanceStats.value = data.attendanceStats || []
            leaveStats.value = data.leaveStats || []
            managerInfo.value = data.managerInfo || []
            
            await loadDeptTree()
            dashboardLoaded.value = true
            
            await nextTick()
            initCharts()
        } catch (error) {
            console.error('加载仪表盘数据失败:', error)
            ElMessage.error('加载数据失败')
        }
    }

const refreshData = () => {
  loadDashboard()
  ElMessage.success('数据已刷新')
}

// 操作
const handleAdd = (row) => {
  dialog.title = row ? `在【${row.deptName}】下新增子部门` : '新增部门'
  Object.assign(form, {
    id: null,
    deptName: '',
    parentId: row ? row.id : null,
    leader: '',
    phone: '',
    email: '',
    budget: null,
    headcountPlan: null,
    departmentType: '',
    description: '',
    status: 0
  })
  dialog.visible = true
}

const handleEdit = (row) => {
  dialog.title = '编辑部门'
  Object.assign(form, { ...row })
  dialog.visible = true
}

const handleDelete = async (id) => {
  try {
    await ElMessageBox.confirm('确定删除该部门吗？此操作不可恢复。', '确认删除', { 
      type: 'warning',
      confirmButtonText: '确认删除',
      cancelButtonText: '取消'
    })
    await deptApi.delete(id)
    ElMessage.success('删除成功')
    loadDashboard()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败: ' + (error.message || '未知错误'))
    }
  }
}

const submitForm = async () => {
  if (!formRef.value) return
  const valid = await formRef.value.validate()
  if (!valid) return

  dialog.loading = true
  try {
    if (form.id) {
      await deptApi.update(form)
      ElMessage.success('部门信息已更新')
    } else {
      await deptApi.add(form)
      ElMessage.success('新部门已创建')
    }
    dialog.visible = false
    resetForm()
    loadDashboard()
  } catch (error) {
    ElMessage.error('提交失败: ' + (error.message || '未知错误'))
  } finally {
    dialog.loading = false
  }
}

const resetForm = () => {
  if (formRef.value) formRef.value.resetFields()
  Object.assign(form, {
    id: null,
    deptName: '',
    parentId: null,
    leader: '',
    phone: '',
    email: '',
    budget: null,
    headcountPlan: null,
    departmentType: '',
    description: '',
    status: 0
  })
}

// 窗口大小改变时重绘图表
const handleResize = () => {
  employeeChart?.resize()
  genderChart?.resize()
  leaveChart?.resize()
}

onMounted(() => {
  loadDashboard()
  window.addEventListener('resize', handleResize)
})
</script>

<style scoped>
.dept-management {
  padding: 24px;
  background: linear-gradient(135deg, #f5f7fa 0%, #e4e8ec 100%);
  min-height: calc(100vh - 94px);
}

/* 页面标题 */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  background: white;
  padding: 20px 24px;
  border-radius: 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.header-left h2 {
  margin: 0 0 4px 0;
  font-size: 20px;
  font-weight: 600;
  color: #1f2937;
}

.header-desc {
  margin: 0;
  font-size: 13px;
  color: #6b7280;
}

.header-actions .el-button {
  border-radius: 8px;
  font-size: 14px;
}

.header-actions .el-button--primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
}

.header-actions .el-button--primary:hover {
  background: linear-gradient(135deg, #764ba2 0%, #667eea 100%);
}

/* 统计卡片 */
.stats-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  margin-bottom: 24px;
}

.stat-item {
  background: white;
  border-radius: 16px;
  padding: 20px;
  display: flex;
  align-items: center;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
  transition: all 0.3s ease;
}

.stat-item:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
}

.stat-bg {
  width: 56px;
  height: 56px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 16px;
}

.stat-bg.purple { background: linear-gradient(135deg, #667eea, #764ba2); }
.stat-bg.green { background: linear-gradient(135deg, #10b981, #34d399); }
.stat-bg.orange { background: linear-gradient(135deg, #f59e0b, #fbbf24); }
.stat-bg.red { background: linear-gradient(135deg, #ef4444, #f87171); }

.stat-icon {
  font-size: 28px;
  color: white;
}

.stat-content {
  display: flex;
  flex-direction: column;
}

.stat-number {
  font-size: 32px;
  font-weight: 700;
  color: #1f2937;
  line-height: 1.1;
}

.stat-title {
  font-size: 13px;
  color: #6b7280;
  margin-top: 4px;
}

.stat-trend {
  font-size: 12px;
  margin-top: 6px;
  display: flex;
  align-items: center;
  gap: 2px;
}

.stat-trend.up {
  color: #10b981;
}

.stat-trend.down {
  color: #ef4444;
}

/* 图表区域 */
.charts-section {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
  margin-bottom: 24px;
}

.chart-card {
  border-radius: 16px;
  border: none;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
  transition: all 0.3s ease;
}

.chart-card:hover {
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
}

.chart-card :deep(.el-card__header) {
  border-bottom: none;
  padding: 20px 20px 12px;
}

.chart-card :deep(.el-card__body) {
  padding: 20px;
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chart-title {
  font-size: 15px;
  font-weight: 600;
  color: #1f2937;
}

.chart-subtitle {
  font-size: 12px;
  color: #9ca3af;
  margin-left: 8px;
}

.help-icon {
  color: #9ca3af;
  cursor: help;
}

.chart-container {
  height: 280px;
}

/* 考勤列表 */
.attendance-list {
  max-height: 280px;
  overflow-y: auto;
}

.attendance-list::-webkit-scrollbar {
  width: 6px;
}

.attendance-list::-webkit-scrollbar-track {
  background: rgba(0, 0, 0, 0.03);
}

.attendance-list::-webkit-scrollbar-thumb {
  background: rgba(0, 0, 0, 0.1);
  border-radius: 3px;
}

.attendance-item {
  display: flex;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f3f4f6;
  transition: background-color 0.2s ease;
}

.attendance-item:hover {
  background: rgba(102, 126, 234, 0.05);
}

.attendance-item:last-child {
  border-bottom: none;
}

.dept-info {
  width: 100px;
  flex-shrink: 0;
}

.dept-name {
  display: block;
  font-size: 13px;
  font-weight: 500;
  color: #1f2937;
}

.dept-count {
  font-size: 11px;
  color: #9ca3af;
}

.attendance-bar-wrapper {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 12px;
}

.attendance-bar {
  flex: 1;
  height: 8px;
  background: #e5e7eb;
  border-radius: 4px;
  overflow: hidden;
}

.attendance-fill {
  height: 100%;
  border-radius: 4px;
  transition: width 0.5s ease;
}

.attendance-fill.excellent { background: linear-gradient(90deg, #10b981, #34d399); }
.attendance-fill.good { background: linear-gradient(90deg, #3b82f6, #60a5fa); }
.attendance-fill.warning { background: linear-gradient(90deg, #f59e0b, #fbbf24); }
.attendance-fill.danger { background: linear-gradient(90deg, #ef4444, #f87171); }

.attendance-rate {
  width: 50px;
  font-size: 13px;
  font-weight: 600;
  color: #1f2937;
  text-align: right;
}

/* 部门表格 */
.dept-table-card {
  border-radius: 16px;
  border: none;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
}

.dept-table-card :deep(.el-card__header) {
  border-bottom: none;
  padding: 20px 20px 12px;
}

.dept-table-card :deep(.el-card__body) {
  padding: 0;
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.table-title {
  font-size: 15px;
  font-weight: 600;
  color: #1f2937;
}

.table-actions {
  display: flex;
  align-items: center;
}

.table-actions .el-input {
  width: 200px;
  border-radius: 8px;
}

.el-table {
  border-radius: 12px;
  overflow: hidden;
}

.el-table :deep(.el-table__header-wrapper) {
  background: #f9fafb;
}

.el-table :deep(.el-table__header-row) {
  background: #f9fafb;
}

.el-table :deep(.el-table__header-row th) {
  color: #6b7280;
  font-weight: 600;
  border-bottom: none;
  padding: 16px;
}

.el-table :deep(.el-table__body-row) {
  transition: background-color 0.2s ease;
}

.el-table :deep(.el-table__body-row:hover) {
  background: rgba(102, 126, 234, 0.05);
}

.el-table :deep(.el-table__body-row td) {
  padding: 14px 16px;
  border-bottom: 1px solid #f3f4f6;
}

.el-tree :deep(.el-tree-node__content) {
  height: 48px;
  line-height: 48px;
}

.el-tree :deep(.el-tree-node__content:hover) {
  background: rgba(102, 126, 234, 0.05);
}

.el-dialog {
  border-radius: 16px;
  overflow: hidden;
}

.el-dialog :deep(.el-dialog__header) {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px 24px;
}

.el-dialog :deep(.el-dialog__title) {
  color: #fff;
  font-weight: 600;
}

.el-dialog :deep(.el-dialog__headerbtn) {
  color: rgba(255, 255, 255, 0.8);
}

.el-dialog :deep(.el-dialog__headerbtn:hover) {
  color: #fff;
}

.el-form :deep(.el-form-item__label) {
  font-weight: 500;
  color: #374151;
}

.el-form :deep(.el-input),
.el-form :deep(.el-input-number) {
  border-radius: 8px;
}

.el-form :deep(.el-input__wrapper) {
  border-radius: 8px;
}

.el-dialog :deep(.el-dialog__footer) {
  padding: 16px 24px;
  border-top: 1px solid #f3f4f6;
}

.el-dialog :deep(.el-dialog__footer .el-button) {
  border-radius: 8px;
}

.el-dialog :deep(.el-dialog__footer .el-button--primary) {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
}

.dept-name-cell {
  display: flex;
  align-items: center;
  gap: 10px;
}

.dept-icon-small {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  color: white;
}

.dept-icon-small.tech { background: linear-gradient(135deg, #6366f1, #8b5cf6); }
.dept-icon-small.manage { background: linear-gradient(135deg, #10b981, #34d399); }
.dept-icon-small.sales { background: linear-gradient(135deg, #f59e0b, #fbbf24); }
.dept-icon-small.market { background: linear-gradient(135deg, #ef4444, #f87171); }
.dept-icon-small.finance { background: linear-gradient(135deg, #3b82f6, #60a5fa); }
.dept-icon-small.default { background: linear-gradient(135deg, #6b7280, #9ca3af); }

.dept-name-text {
  font-weight: 500;
  color: #374151;
}

.usage-text {
  font-size: 11px;
  color: #6b7280;
  margin-left: 8px;
}

.budget-text {
  font-weight: 500;
  color: #059669;
}

.manager-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.manager-name {
  font-size: 13px;
  font-weight: 500;
  color: #374151;
}

.manager-phone {
  font-size: 11px;
  color: #9ca3af;
}

.no-manager {
  font-size: 12px;
  color: #9ca3af;
}

/* 响应式 */
@media (max-width: 1200px) {
  .stats-row {
    grid-template-columns: repeat(2, 1fr);
  }
  .charts-section {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .stats-row {
    grid-template-columns: 1fr;
  }
  .page-header {
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;
  }
}
</style>