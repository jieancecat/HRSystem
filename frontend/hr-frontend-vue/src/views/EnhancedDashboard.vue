<template>
  <div class="enhanced-dashboard">
    <!-- 页面头部 -->
    <div class="dashboard-header">
      <div class="header-left">
        <div class="header-brand">
          <el-icon :size="32" color="#1890ff"><DataAnalysis /></el-icon>
          <div class="brand-text">
            <h2>HR Analytics Dashboard</h2>
            <p class="header-subtitle">Enterprise Human Resource Management Platform</p>
          </div>
        </div>
        <div class="header-meta">
          <span class="update-time">Last Updated: {{ lastUpdateTime }}</span>
          <span class="data-source" v-if="isMockData">
            <el-tag size="small" type="warning">Demo Data</el-tag>
          </span>
          <span class="data-source" v-else>
            <el-tag size="small" type="success">Real-time Data</el-tag>
          </span>
        </div>
      </div>
      <div class="header-actions">
        <el-button type="primary" :icon="Refresh" @click="refreshData" :loading="refreshing" round>
          Refresh
        </el-button>
        <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="to"
            start-placeholder="Start Date"
            end-placeholder="End Date"
            @change="handleDateChange"
            style="width: 220px"
        />
        <el-button type="success" :icon="Download" @click="exportData" round>Export</el-button>
        <el-button type="info" :icon="Setting" @click="showSettings" round>Settings</el-button>
        <el-button :type="alerts.length > 0 ? 'danger' : 'info'" :icon="WarningFilled" @click="showAlerts" round>
          Alerts
          <el-badge v-if="alerts.length > 0" :value="alerts.length" class="badge-alerts" />
        </el-button>
      </div>
    </div>

    <!-- 数据概览卡片 -->
    <div class="overview-section" v-if="!loading">
      <el-card class="overview-card">
        <div class="overview-grid">
          <div class="overview-item">
            <div class="overview-icon" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">
              <el-icon :size="32" color="#fff"><User /></el-icon>
            </div>
            <div class="overview-content">
              <div class="overview-label">员工总数</div>
              <div class="overview-value">{{ statsData.totalUsers || 0 }}</div>
              <div class="overview-trend" :class="getTrendClass(employeeTrend)">
                <el-icon :size="16"><ArrowUp /></el-icon>
                {{ employeeTrend >= 0 ? '+' : '' }}{{ employeeTrend || 0 }}% 较上月
              </div>
            </div>
          </div>
          
          <div class="overview-item">
            <div class="overview-icon" style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);">
              <el-icon :size="32" color="#fff"><UserFilled /></el-icon>
            </div>
            <div class="overview-content">
              <div class="overview-label">本月入职</div>
              <div class="overview-value">{{ statsData.todayNewUsers || 0 }}</div>
              <div class="overview-sub">今日新增: {{ statsData.todayNewUsers || 0 }}</div>
            </div>
          </div>
          
          <div class="overview-item">
            <div class="overview-icon" style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);">
              <el-icon :size="32" color="#fff"><SuccessFilled /></el-icon>
            </div>
            <div class="overview-content">
              <div class="overview-label">活跃用户</div>
              <div class="overview-value">{{ activeUsers || 0 }}</div>
              <div class="overview-sub">正常状态</div>
            </div>
          </div>
          
          <div class="overview-item">
            <div class="overview-icon" style="background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);">
              <el-icon :size="32" color="#fff"><WarningFilled /></el-icon>
            </div>
            <div class="overview-content">
              <div class="overview-label">非活跃用户</div>
              <div class="overview-value">{{ inactiveUsers || 0 }}</div>
              <div class="overview-sub">已禁用</div>
            </div>
          </div>
          
          <div class="overview-item">
            <div class="overview-icon" style="background: linear-gradient(135deg, #a8edea 0%, #fed6e3 100%);">
              <el-icon :size="32" color="#fff"><Timer /></el-icon>
            </div>
            <div class="overview-content">
              <div class="overview-label">平均在职时间</div>
              <div class="overview-value">{{ averageTenure || 0 }}年</div>
              <div class="overview-sub">部门平均</div>
            </div>
          </div>
          
          <div class="overview-item">
            <div class="overview-icon" style="background: linear-gradient(135deg, #d4fc79 0%, #96e6a1 100%);">
              <el-icon :size="32" color="#fff"><TrendCharts /></el-icon>
            </div>
            <div class="overview-content">
              <div class="overview-label">员工流失率</div>
              <div class="overview-value">{{ turnoverRate || 0 }}%</div>
              <div class="overview-trend" :class="getTrendClass(turnoverTrend)">
                <el-icon :size="16"><ArrowDown /></el-icon>
                {{ turnoverTrend >= 0 ? '+' : '' }}{{ turnoverTrend || 0 }}% 较上月
              </div>
            </div>
          </div>
          
          <div class="overview-item">
            <div class="overview-icon" style="background: linear-gradient(135deg, #fad0c4 0%, #ffd1ff 100%);">
              <el-icon :size="32" color="#fff"><OfficeBuilding /></el-icon>
            </div>
            <div class="overview-content">
              <div class="overview-label">部门数量</div>
              <div class="overview-value">{{ deptCount || 0 }}</div>
              <div class="overview-sub">活跃部门</div>
            </div>
          </div>
          
          <div class="overview-item">
            <div class="overview-icon" style="background: linear-gradient(135deg, #a1c4fd 0%, #c2e9fb 100%);">
              <el-icon :size="32" color="#fff"><DocumentChecked /></el-icon>
            </div>
            <div class="overview-content">
              <div class="overview-label">待审批流程</div>
              <div class="overview-value">{{ processStats?.pending || 0 }}</div>
              <div class="overview-sub">需要处理</div>
            </div>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 数据筛选器 -->
    <div class="filter-section" v-if="!loading">
      <el-card class="filter-card">
        <div class="filter-content">
          <el-select v-model="selectedDept" placeholder="选择部门" style="width: 150px; margin-right: 10px;">
            <el-option label="全部部门" value="" />
            <el-option v-for="dept in deptOptions" :key="dept.id" :label="dept.name" :value="dept.id" />
          </el-select>
          
          <el-select v-model="selectedPosition" placeholder="选择职位" style="width: 150px; margin-right: 10px;">
            <el-option label="全部职位" value="" />
            <el-option v-for="position in positionOptions" :key="position.id" :label="position.name" :value="position.id" />
          </el-select>
          
          <el-select v-model="dataGranularity" placeholder="数据粒度" style="width: 150px; margin-right: 10px;" @change="handleGranularityChange">
            <el-option label="日" value="day" />
            <el-option label="周" value="week" />
            <el-option label="月" value="month" />
            <el-option label="季度" value="quarter" />
            <el-option label="年" value="year" />
          </el-select>
          
          <el-button type="primary" @click="applyFilters">应用筛选</el-button>
        </div>
      </el-card>
    </div>

    <!-- 图表区域 - 第一行 -->
    <el-row :gutter="20" style="margin-top: 20px;" v-if="!loading">
      <el-col :xs="24" :md="12">
        <el-card class="chart-card">
          <template #header>
            <div class="chart-header">
              <span>部门人员分布</span>
              <el-select v-model="chartType" size="small" style="width: 120px;">
                <el-option label="饼状图" value="pie" />
                <el-option label="柱状图" value="bar" />
                <el-option label="雷达图" value="radar" />
              </el-select>
            </div>
          </template>
          <div ref="deptChartRef" style="height: 400px;"></div>
        </el-card>
      </el-col>

      <el-col :xs="24" :md="12">
        <el-card class="chart-card">
          <template #header>
            <div class="chart-header">
              <span>职位分布</span>
              <el-select v-model="positionChartType" size="small" style="width: 120px;">
                <el-option label="饼状图" value="pie" />
                <el-option label="柱状图" value="bar" />
                <el-option label="树状图" value="tree" />
              </el-select>
            </div>
          </template>
          <div ref="positionChartRef" style="height: 400px;"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 图表区域 - 第二行 -->
    <el-row :gutter="20" style="margin-top: 20px;" v-if="!loading">
      <el-col :xs="24" :md="12">
        <el-card class="chart-card">
          <template #header>
            <div class="chart-header">
              <span>年龄分布</span>
              <el-select v-model="ageChartType" size="small" style="width: 120px;">
                <el-option label="柱状图" value="bar" />
                <el-option label="折线图" value="line" />
                <el-option label="热力图" value="heatmap" />
              </el-select>
            </div>
          </template>
          <div ref="ageChartRef" style="height: 400px;"></div>
        </el-card>
      </el-col>

      <el-col :xs="24" :md="12">
        <el-card class="chart-card">
          <template #header>
            <div class="chart-header">
              <span>性别分布</span>
              <el-select v-model="genderChartType" size="small" style="width: 120px;">
                <el-option label="饼状图" value="pie" />
                <el-option label="柱状图" value="bar" />
                <el-option label="漏斗图" value="funnel" />
              </el-select>
            </div>
          </template>
          <div ref="genderChartRef" style="height: 400px;"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 图表区域 - 第三行 -->
    <el-row :gutter="20" style="margin-top: 20px;" v-if="!loading">
      <el-col :xs="24" :md="12">
        <el-card class="chart-card">
          <template #header>
            <div class="chart-header">
              <span>人员流动趋势</span>
              <div style="display: flex; align-items: center; gap: 8px;">
                <el-select v-model="trendPeriod" size="small" style="width: 120px;" @change="fetchTrendData">
                  <el-option label="近7天" value="7d" />
                  <el-option label="近30天" value="30d" />
                  <el-option label="近半年" value="180d" />
                  <el-option label="近一年" value="365d" />
                </el-select>
                <el-tag v-if="isMockData" size="small" type="warning">模拟数据</el-tag>
                <el-tag v-else size="small" type="success">真实数据</el-tag>
              </div>
            </div>
          </template>
          <div ref="trendChartRef" style="height: 400px;"></div>
        </el-card>
      </el-col>

      <el-col :xs="24" :md="12">
        <el-card class="chart-card">
          <template #header>
            <div class="chart-header">
              <span>流程审批效率</span>
              <div style="display: flex; align-items: center; gap: 8px;">
                <el-select v-model="processPeriod" size="small" style="width: 120px;" @change="fetchProcessData">
                  <el-option label="近7天" value="7d" />
                  <el-option label="近30天" value="30d" />
                  <el-option label="近半年" value="180d" />
                </el-select>
              </div>
            </div>
          </template>
          <div ref="processChartRef" style="height: 400px;"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 高级分析区域 -->
    <div class="advanced-section" v-if="!loading">
      <h3 class="section-title">高级分析</h3>
      <el-row :gutter="20">
        <el-col :xs="24" :md="12">
          <el-card class="chart-card">
            <template #header>
              <div class="chart-header">
                <span>员工技能分布</span>
                <el-select v-model="skillChartType" size="small" style="width: 120px;">
                  <el-option label="雷达图" value="radar" />
                  <el-option label="热力图" value="heatmap" />
                </el-select>
              </div>
            </template>
            <div ref="skillChartRef" style="height: 400px;"></div>
          </el-card>
        </el-col>
        
        <el-col :xs="24" :md="12">
          <el-card class="chart-card">
            <template #header>
              <div class="chart-header">
                <span>人力资源成本分析</span>
                <el-select v-model="costChartType" size="small" style="width: 120px;">
                  <el-option label="柱状图" value="bar" />
                  <el-option label="折线图" value="line" />
                </el-select>
              </div>
            </template>
            <div ref="costChartRef" style="height: 400px;"></div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 数据表格区域 -->
    <div class="table-section" v-if="!loading">
      <h3 class="section-title">详细数据</h3>
      <el-card class="table-card">
        <div class="table-header">
          <span>部门用户统计</span>
          <div class="table-actions">
            <el-button type="info" :icon="View" @click="showDeptDetail">查看详情</el-button>
            <el-button type="primary" :icon="Download" @click="exportTableData">导出表格</el-button>
          </div>
        </div>
        <el-table :data="deptTableData" border stripe style="width: 100%" :row-class-name="tableRowClassName">
          <el-table-column prop="deptName" label="部门名称" min-width="150" />
          <el-table-column prop="userCount" label="员工数量" width="120">
            <template #default="{ row }">
              <el-tag :type="getCountTagType(row.userCount)">{{ row.userCount }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="percentage" label="占比" width="150">
            <template #default="{ row }">
              <el-progress
                  :percentage="row.percentage || 0"
                  :stroke-width="10"
                  :show-text="false"
                  :color="getProgressColor(row.percentage)"
              />
              <span style="margin-left: 10px;">{{ row.percentage }}%</span>
            </template>
          </el-table-column>
          <el-table-column prop="leader" label="负责人" width="150" />
          <el-table-column prop="phone" label="联系电话" width="150" />
          <el-table-column prop="avgTenure" label="平均在职时间" width="150">
            <template #default="{ row }">
              {{ row.avgTenure || 0 }}年
            </template>
          </el-table-column>
          <el-table-column prop="turnoverRate" label="流失率" width="120">
            <template #default="{ row }">
              <span :class="getTrendClass(row.turnoverRate || 0)">{{ row.turnoverRate || 0 }}%</span>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="120">
            <template #default="{ row }">
              <el-button type="primary" size="small" @click="viewDeptDetails(row)">详情</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>

    <!-- 部门详情对话框 -->
    <el-dialog
        v-model="deptDetailVisible"
        :title="currentDeptName"
        width="80%"
        :before-close="handleDialogClose"
    >
      <el-table :data="deptDetailData" border stripe style="width: 100%" v-loading="detailLoading">
        <el-table-column prop="name" label="员工姓名" />
        <el-table-column prop="position" label="职位" />
        <el-table-column prop="age" label="年龄" width="80" />
        <el-table-column prop="gender" label="性别" width="80">
          <template #default="{ row }">
            {{ row.gender === 1 ? '男' : '女' }}
          </template>
        </el-table-column>
        <el-table-column prop="joinDate" label="入职日期" width="150" />
        <el-table-column prop="tenure" label="在职时间" width="120">
          <template #default="{ row }">
            {{ row.tenure || 0 }}年
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 0 ? 'success' : 'danger'">
              {{ row.status === 0 ? '活跃' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="performance" label="绩效" width="100">
          <template #default="{ row }">
            <el-rate v-model="row.performance" disabled />
          </template>
        </el-table-column>
      </el-table>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="deptDetailVisible = false">关闭</el-button>
          <el-button type="primary" @click="exportDeptDetails">导出详情</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 设置对话框 -->
    <el-dialog
        v-model="settingsVisible"
        title="看板设置"
        width="500px"
    >
      <el-form :model="settings" label-width="100px">
        <el-form-item label="默认时间范围">
          <el-select v-model="settings.defaultPeriod" style="width: 100%">
            <el-option label="近7天" value="7d" />
            <el-option label="近30天" value="30d" />
            <el-option label="近半年" value="180d" />
            <el-option label="近一年" value="365d" />
          </el-select>
        </el-form-item>
        <el-form-item label="自动刷新">
          <el-switch v-model="settings.autoRefresh" />
        </el-form-item>
        <el-form-item label="刷新间隔" v-if="settings.autoRefresh">
          <el-select v-model="settings.refreshInterval" style="width: 100%">
            <el-option label="1分钟" value="60000" />
            <el-option label="5分钟" value="300000" />
            <el-option label="10分钟" value="600000" />
            <el-option label="30分钟" value="1800000" />
          </el-select>
        </el-form-item>
        <el-form-item label="显示指标">
          <el-checkbox-group v-model="settings.visibleMetrics">
            <el-checkbox label="totalUsers">员工总数</el-checkbox>
            <el-checkbox label="newHires">本月入职</el-checkbox>
            <el-checkbox label="activeUsers">活跃用户</el-checkbox>
            <el-checkbox label="inactiveUsers">非活跃用户</el-checkbox>
            <el-checkbox label="avgTenure">平均在职时间</el-checkbox>
            <el-checkbox label="turnoverRate">员工流失率</el-checkbox>
            <el-checkbox label="deptCount">部门数量</el-checkbox>
            <el-checkbox label="pendingProcesses">待审批流程</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="settingsVisible = false">取消</el-button>
          <el-button type="primary" @click="saveSettings">保存</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 加载状态 -->
    <div v-if="loading" class="loading-container">
      <div class="loading-content">
        <el-loading :fullscreen="true" text="正在加载数据..." />
      </div>
    </div>

    <!-- 警报对话框 -->
    <el-dialog
        v-model="alertsVisible"
        title="系统警报"
        width="600px"
    >
      <div v-if="alerts.length === 0" class="no-alerts">
        <el-empty description="暂无警报" />
      </div>
      <div v-else class="alerts-list">
        <el-alert
            v-for="(alert, index) in alerts"
            :key="index"
            :title="alert.message"
            :type="alert.type"
            :description="alert.description"
            show-icon
            :closable="false"
            style="margin-bottom: 10px"
        />
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="alertsVisible = false">关闭</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { debounce } from 'lodash-es';
import { ref, reactive, computed, onMounted, onBeforeUnmount, watch, nextTick } from 'vue'
import * as echarts from 'echarts'
import { ElMessage, ElMessageBox, ElLoading } from 'element-plus'
import {
  Refresh,
  Download,
  User,
  UserFilled,
  SuccessFilled,
  WarningFilled,
  Timer,
  TrendCharts,
  OfficeBuilding,
  DocumentChecked,
  View,
  Setting,
  ArrowUp,
  ArrowDown,
  DataAnalysis
} from '@element-plus/icons-vue'
import request from '@/utils/request'

// 响应式数据
const loading = ref(true)
const refreshing = ref(false)
const statsData = ref({})
const processStats = ref({})
const dateRange = ref([])
const chartType = ref('pie')
const positionChartType = ref('pie')
const ageChartType = ref('bar')
const genderChartType = ref('pie')
const trendPeriod = ref('30d')
const processPeriod = ref('30d')
const skillChartType = ref('radar')
const costChartType = ref('bar')
const isMockData = ref(false)
const lastUpdateTime = ref('')
const alertsVisible = ref(false)
const alerts = ref([])

// 筛选和设置
const selectedDept = ref('')
const selectedPosition = ref('')
const dataGranularity = ref('month')
const settingsVisible = ref(false)
const currentDeptName = ref('部门详情')
const detailLoading = ref(false)

// 图表实例
let deptChart = null
let positionChart = null
let ageChart = null
let genderChart = null
let trendChart = null
let processChart = null
let skillChart = null
let costChart = null

// 图表引用
const deptChartRef = ref()
const positionChartRef = ref()
const ageChartRef = ref()
const genderChartRef = ref()
const trendChartRef = ref()
const processChartRef = ref()
const skillChartRef = ref()
const costChartRef = ref()

// 部门详情
const deptDetailVisible = ref(false)
const deptDetailData = ref([])

// 选项数据
const deptOptions = ref([
  { id: 1, name: '技术部' },
  { id: 2, name: '市场部' },
  { id: 3, name: '人力资源部' },
  { id: 4, name: '财务部' },
  { id: 5, name: '行政部' }
])

const positionOptions = ref([
  { id: 1, name: '经理' },
  { id: 2, name: '主管' },
  { id: 3, name: '专员' },
  { id: 4, name: '助理' },
  { id: 5, name: '实习生' }
])

// 看板设置
const settings = ref({
  defaultPeriod: '30d',
  autoRefresh: false,
  refreshInterval: 300000,
  visibleMetrics: [
    'totalUsers',
    'newHires',
    'activeUsers',
    'inactiveUsers',
    'avgTenure',
    'turnoverRate',
    'deptCount',
    'pendingProcesses'
  ]
})

// 计算属性
const activeUsers = computed(() => {
  return statsData.value.statusDistribution?.active || 0
})

const inactiveUsers = computed(() => {
  return statsData.value.statusDistribution?.inactive || 0
})

const employeeTrend = computed(() => {
  return 12.5
})

const turnoverRate = computed(() => {
  return 3.2
})

const turnoverTrend = computed(() => {
  return -0.5
})

const averageTenure = computed(() => {
  return 2.8
})

const deptCount = computed(() => {
  return statsData.value.deptDistribution?.length || 0
})

const deptTableData = computed(() => {
  if (!statsData.value.deptDistribution || statsData.value.deptDistribution.length === 0) {
    console.log('部门分布数据为空，使用模拟数据')
    // 返回模拟数据用于测试
    return [
      { deptName: '技术部', userCount: 45, percentage: 28.8, leader: '张三', phone: '13800138001', avgTenure: 3.2 },
      { deptName: '市场部', userCount: 35, percentage: 22.4, leader: '李四', phone: '13800138002', avgTenure: 2.5 },
      { deptName: '人力资源部', userCount: 25, percentage: 16.0, leader: '王五', phone: '13800138003', avgTenure: 3.8 },
      { deptName: '财务部', userCount: 20, percentage: 12.8, leader: '赵六', phone: '13800138004', avgTenure: 4.1 },
      { deptName: '行政部', userCount: 15, percentage: 9.6, leader: '钱七', phone: '13800138005', avgTenure: 2.9 }
    ]
  }

  const total = statsData.value.totalUsers || 1

  return statsData.value.deptDistribution.map(dept => ({
    deptName: dept.dept_name || dept.name || '未知部门',
    userCount: dept.user_count || dept.value || 0,
    percentage: ((dept.user_count || dept.value || 0) / total * 100).toFixed(1),
    leader: dept.leader || '部门负责人',
    phone: dept.phone || '13800138000',
    avgTenure: Math.random() * 3 + 1 // 模拟平均在职时间
  }))
})

// 方法
const getTrendClass = (trend) => {
  if (trend > 0) return 'trend-up'
  if (trend < 0) return 'trend-down'
  return 'trend-flat'
}

const getCountTagType = (count) => {
  if (count >= 50) return 'danger'
  if (count >= 30) return 'warning'
  if (count >= 10) return 'success'
  return 'info'
}

const getProgressColor = (percentage) => {
  if (percentage >= 30) return '#f56c6c'
  if (percentage >= 20) return '#e6a23c'
  if (percentage >= 10) return '#67c23a'
  return '#909399'
}

// 初始化图表（延迟到数据加载后）
const initCharts = () => {
  console.log('开始初始化图表...')

  // 使用 nextTick 确保 DOM 已渲染
  nextTick(() => {
    if (deptChartRef.value) {
      try {
        deptChart = echarts.init(deptChartRef.value)
        console.log('部门图表初始化成功')
      } catch (error) {
        console.error('部门图表初始化失败:', error)
      }
    } else {
      console.error('部门图表容器未找到')
    }

    if (positionChartRef.value) {
      try {
        positionChart = echarts.init(positionChartRef.value)
        console.log('职位图表初始化成功')
      } catch (error) {
        console.error('职位图表初始化失败:', error)
      }
    } else {
      console.error('职位图表容器未找到')
    }

    if (ageChartRef.value) {
      try {
        ageChart = echarts.init(ageChartRef.value)
        console.log('年龄图表初始化成功')
      } catch (error) {
        console.error('年龄图表初始化失败:', error)
      }
    } else {
      console.error('年龄图表容器未找到')
    }

    if (genderChartRef.value) {
      try {
        genderChart = echarts.init(genderChartRef.value)
        console.log('性别图表初始化成功')
      } catch (error) {
        console.error('性别图表初始化失败:', error)
      }
    } else {
      console.error('性别图表容器未找到')
    }

    if (trendChartRef.value) {
      try {
        trendChart = echarts.init(trendChartRef.value)
        console.log('趋势图表初始化成功')
      } catch (error) {
        console.error('趋势图表初始化失败:', error)
      }
    } else {
      console.error('趋势图表容器未找到')
    }

    if (processChartRef.value) {
      try {
        processChart = echarts.init(processChartRef.value)
        console.log('流程图表初始化成功')
      } catch (error) {
        console.error('流程图表初始化失败:', error)
      }
    } else {
      console.error('流程图表容器未找到')
    }

    // 立即更新图表
    updateDeptChart()
    updatePositionChart()
    updateAgeChart()
    updateGenderChart()
    fetchTrendData()
    fetchProcessData()
  })
}

// 更新部门分布图表
const updateDeptChart = () => {
  console.log('[updateDeptChart] 开始更新，图表类型:', chartType.value);

  // 1. 防御性检查：确保图表容器存在
  if (!deptChartRef.value) {
    console.error('图表容器未找到！尝试重新初始化图表...');
    // 尝试重新初始化图表
    nextTick(() => {
      if (deptChartRef.value) {
        deptChart = echarts.init(deptChartRef.value);
        console.log('图表容器重新初始化成功');
        // 重新调用updateDeptChart
        updateDeptChart();
      } else {
        console.error('图表容器仍然未找到，无法更新图表');
      }
    });
    return;
  }
  // 2. 确保图表实例存在
  if (!deptChart) {
    console.warn('图表实例不存在，尝试重新初始化。');
    deptChart = echarts.init(deptChartRef.value);
  }

  // 2. 准备图表数据
  const chartData = deptTableData.value.map(item => ({
    name: item.deptName,
    value: item.userCount
  }));

  // 3. 关键：为不同图表类型创建完全独立的配置
  let option;
  if (chartType.value === 'pie') {
    // 饼图配置 - 不含任何直角坐标系组件
    option = {
      tooltip: {
        trigger: 'item',
        formatter: '{a} <br/>{b}: {c}人 ({d}%)'
      },
      legend: {
        orient: 'vertical',
        left: 'left',
        top: 'center',
        data: chartData.map(item => item.name)
      },
      series: [{
        name: '部门分布',
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['50%', '50%'],
        data: chartData,
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        },
        label: {
          show: true,
          formatter: '{b}: {c}人\n({d}%)'
        }
      }]
    };
  } else if (chartType.value === 'bar') {
    // 柱状图配置 - 包含完整的直角坐标系
    option = {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' }
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        data: chartData.map(item => item.name),
        axisLabel: {
          rotate: 30 // 如果名称太长可以旋转
        }
      },
      yAxis: {
        type: 'value',
        name: '人数'
      },
      series: [{
        name: '员工数量',
        type: 'bar',
        barWidth: '60%',
        data: chartData,
        itemStyle: {
          borderRadius: [5, 5, 0, 0],
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#83bff6' },
            { offset: 0.5, color: '#188df0' },
            { offset: 1, color: '#188df0' }
          ])
        }
      }]
    };
  } else {
    console.error('未知的图表类型:', chartType.value);
    return;
  }

  // 4. 关键步骤：安全地设置新配置
  try {
    // 先清空实例，确保从干净状态开始（比setOption第二个参数更彻底）
    deptChart.clear();
    // 应用全新的配置
    deptChart.setOption(option, true); // 第二个参数true表示不合并旧配置
    console.log('[updateDeptChart] 图表更新成功');
  } catch (error) {
    console.error('[updateDeptChart] 设置图表选项时发生错误:', error);
    // 如果出错，尝试彻底销毁并重新初始化（终极恢复手段）
    deptChart.dispose();
    deptChart = echarts.init(deptChartRef.value);
    deptChart.setOption(option, true);
  }
};

// 更新职位分布图表
const updatePositionChart = () => {
  if (!positionChartRef.value || !positionChart) return;

  // 模拟职位分布数据
  const positionData = [
    { name: '经理', value: 15 },
    { name: '主管', value: 25 },
    { name: '专员', value: 60 },
    { name: '助理', value: 30 },
    { name: '实习生', value: 20 }
  ];

  let option;
  if (positionChartType.value === 'pie') {
    option = {
      tooltip: {
        trigger: 'item',
        formatter: '{a} <br/>{b}: {c}人 ({d}%)'
      },
      legend: {
        orient: 'vertical',
        left: 'left',
        top: 'center',
        data: positionData.map(item => item.name)
      },
      series: [{
        name: '职位分布',
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['50%', '50%'],
        data: positionData,
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        },
        label: {
          show: true,
          formatter: '{b}: {c}人\n({d}%)'
        }
      }]
    };
  } else if (positionChartType.value === 'bar') {
    option = {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' }
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        data: positionData.map(item => item.name),
        axisLabel: {
          rotate: 30
        }
      },
      yAxis: {
        type: 'value',
        name: '人数'
      },
      series: [{
        name: '职位数量',
        type: 'bar',
        barWidth: '60%',
        data: positionData,
        itemStyle: {
          borderRadius: [5, 5, 0, 0],
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#73d13d' },
            { offset: 0.5, color: '#409eff' },
            { offset: 1, color: '#409eff' }
          ])
        }
      }]
    };
  }

  positionChart.setOption(option, true);
};

// 更新年龄分布图表
const updateAgeChart = () => {
  if (!ageChartRef.value || !ageChart) return;

  // 模拟年龄分布数据
  const ageData = [
    { name: '20-25岁', value: 30 },
    { name: '26-30岁', value: 45 },
    { name: '31-35岁', value: 35 },
    { name: '36-40岁', value: 25 },
    { name: '41-45岁', value: 15 },
    { name: '45岁以上', value: 10 }
  ];

  let option;
  if (ageChartType.value === 'bar') {
    option = {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' }
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        data: ageData.map(item => item.name)
      },
      yAxis: {
        type: 'value',
        name: '人数'
      },
      series: [{
        name: '年龄分布',
        type: 'bar',
        barWidth: '60%',
        data: ageData,
        itemStyle: {
          borderRadius: [5, 5, 0, 0],
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#ff7a45' },
            { offset: 0.5, color: '#fa541c' },
            { offset: 1, color: '#fa541c' }
          ])
        }
      }]
    };
  } else if (ageChartType.value === 'line') {
    option = {
      tooltip: {
        trigger: 'axis'
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: ageData.map(item => item.name)
      },
      yAxis: {
        type: 'value',
        name: '人数'
      },
      series: [{
        name: '年龄分布',
        type: 'line',
        smooth: true,
        data: ageData.map(item => item.value),
        lineStyle: {
          color: '#fa541c',
          width: 3
        },
        itemStyle: {
          color: '#fa541c'
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(250, 84, 28, 0.5)' },
            { offset: 1, color: 'rgba(250, 84, 28, 0.1)' }
          ])
        }
      }]
    };
  }

  ageChart.setOption(option, true);
};

// 更新性别分布图表
const updateGenderChart = () => {
  if (!genderChartRef.value || !genderChart) return;

  // 模拟性别分布数据
  const genderData = [
    { name: '男性', value: 85 },
    { name: '女性', value: 70 }
  ];

  let option;
  if (genderChartType.value === 'pie') {
    option = {
      tooltip: {
        trigger: 'item',
        formatter: '{a} <br/>{b}: {c}人 ({d}%)'
      },
      legend: {
        orient: 'horizontal',
        bottom: 'bottom',
        data: genderData.map(item => item.name)
      },
      series: [{
        name: '性别分布',
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['50%', '50%'],
        data: genderData,
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        },
        label: {
          show: true,
          formatter: '{b}: {c}人\n({d}%)'
        }
      }]
    };
  } else if (genderChartType.value === 'bar') {
    option = {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' }
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        data: genderData.map(item => item.name)
      },
      yAxis: {
        type: 'value',
        name: '人数'
      },
      series: [{
        name: '性别数量',
        type: 'bar',
        barWidth: '60%',
        data: genderData,
        itemStyle: {
          borderRadius: [5, 5, 0, 0],
          color: function(params) {
            return params.dataIndex === 0 ? '#1890ff' : '#ff4d4f';
          }
        }
      }]
    };
  }

  genderChart.setOption(option, true);
};

// 获取趋势数据
const fetchTrendData = async () => {
  try {
    console.log('正在获取趋势数据，周期:', trendPeriod.value)

    // 调用新的趋势数据接口
    const trendData = await request.get('/dashboard/trend', {
      params: {
        period: trendPeriod.value
      }
    })

    console.log('趋势数据获取成功:', trendData)

    if (trendData) {
      isMockData.value = trendData.isMock || false
      renderTrendChart(trendData)
    } else {
      console.warn('趋势数据为空，使用模拟数据')
      isMockData.value = true
      renderMockTrendChart()
    }
  } catch (error) {
    console.error('获取趋势数据失败:', error)
    // 失败时使用模拟数据
    isMockData.value = true
    renderMockTrendChart()
  }
}

// 渲染真实趋势图表
const renderTrendChart = (trendData) => {
  if (!trendChart) {
    console.warn('趋势图表未初始化')
    return
  }

  const dates = trendData.dates || []
  const joinCounts = trendData.joinCounts || []
  const leaveCounts = trendData.leaveCounts || []
  const dataType = trendData.dataType || 'daily'

  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross',
        label: {
          backgroundColor: '#6a7985'
        }
      },
      formatter: function(params) {
        let result = params[0].name + '<br/>'
        params.forEach(function(item) {
          const marker = item.marker
          const seriesName = item.seriesName
          const value = item.value
          result += marker + seriesName + ': ' + value + '人<br/>'
        })
        return result
      }
    },
    legend: {
      data: ['入职人数', '离职人数'],
      top: '5%'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true,
      top: '15%'
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: dates,
      axisLabel: {
        rotate: dates.length > 10 ? 30 : 0
      }
    },
    yAxis: {
      type: 'value',
      name: '人数'
    },
    series: [
      {
        name: '入职人数',
        type: 'line',
        smooth: true,
        data: joinCounts,
        lineStyle: {
          color: '#5470c6',
          width: 3
        },
        itemStyle: {
          color: '#5470c6'
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(84, 112, 198, 0.5)' },
            { offset: 1, color: 'rgba(84, 112, 198, 0.1)' }
          ])
        },
        markPoint: {
          data: [
            { type: 'max', name: '最大值' },
            { type: 'min', name: '最小值' }
          ]
        }
      },
      {
        name: '离职人数',
        type: 'line',
        smooth: true,
        data: leaveCounts,
        lineStyle: {
          color: '#ee6666',
          width: 3
        },
        itemStyle: {
          color: '#ee6666'
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(238, 102, 102, 0.5)' },
            { offset: 1, color: 'rgba(238, 102, 102, 0.1)' }
          ])
        },
        markPoint: {
          data: [
            { type: 'max', name: '最大值' },
            { type: 'min', name: '最小值' }
          ]
        }
      }
    ]
  }

  trendChart.setOption(option, true)
}

// 模拟数据方法
const renderMockTrendChart = () => {
  if (!trendChart) {
    console.warn('趋势图表未初始化')
    return
  }

  // 模拟数据 - 可以根据 trendPeriod 调整
  let xAxisData, joinData, leaveData

  switch (trendPeriod.value) {
    case '7d':
      xAxisData = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
      joinData = [3, 2, 4, 1, 5, 2, 3]
      leaveData = [1, 0, 2, 1, 0, 1, 2]
      break
    case '30d':
      xAxisData = ['第1周', '第2周', '第3周', '第4周']
      joinData = [12, 8, 15, 10]
      leaveData = [4, 3, 6, 5]
      break
    case '180d':
      xAxisData = ['1月', '2月', '3月', '4月', '5月', '6月']
      joinData = [25, 18, 22, 30, 28, 35]
      leaveData = [8, 6, 10, 12, 9, 15]
      break
    default:
      xAxisData = ['1月', '2月', '3月', '4月', '5月', '6月', '7月']
      joinData = [5, 8, 7, 12, 9, 6, 11]
      leaveData = [2, 3, 1, 4, 3, 2, 5]
  }

  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross',
        label: {
          backgroundColor: '#6a7985'
        }
      }
    },
    legend: {
      data: ['入职人数', '离职人数'],
      top: '5%'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true,
      top: '15%'
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: xAxisData
    },
    yAxis: {
      type: 'value',
      name: '人数'
    },
    series: [
      {
        name: '入职人数',
        type: 'line',
        smooth: true,
        data: joinData,
        lineStyle: {
          color: '#5470c6',
          width: 3
        },
        itemStyle: {
          color: '#5470c6'
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(84, 112, 198, 0.5)' },
            { offset: 1, color: 'rgba(84, 112, 198, 0.1)' }
          ])
        },
        markPoint: {
          data: [
            { type: 'max', name: '最大值' },
            { type: 'min', name: '最小值' }
          ]
        }
      },
      {
        name: '离职人数',
        type: 'line',
        smooth: true,
        data: leaveData,
        lineStyle: {
          color: '#ee6666',
          width: 3
        },
        itemStyle: {
          color: '#ee6666'
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(238, 102, 102, 0.5)' },
            { offset: 1, color: 'rgba(238, 102, 102, 0.1)' }
          ])
        },
        markPoint: {
          data: [
            { type: 'max', name: '最大值' },
            { type: 'min', name: '最小值' }
          ]
        }
      }
    ]
  }

  trendChart.setOption(option, true)
}

// 获取流程数据
const fetchProcessData = async () => {
  try {
    console.log('正在获取流程数据，周期:', processPeriod.value)

    // 调用流程统计接口
    const data = await request.get('/process/stats', {
      noErrorMsg: true
    })

    console.log('流程数据获取成功:', data)
    processStats.value = data || {}
    renderProcessChart()
  } catch (error) {
    console.error('获取流程数据失败:', error)
    // 失败时使用模拟数据
    processStats.value = {
      total: 120,
      pending: 25,
      approved: 80,
      rejected: 15,
      averageTime: 2.5
    }
    renderProcessChart()
  }
}

// 渲染流程图表
const renderProcessChart = () => {
  if (!processChart) {
    console.warn('流程图表未初始化')
    return
  }

  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['待审批', '已通过', '已拒绝'],
      top: '5%'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true,
      top: '15%'
    },
    xAxis: {
      type: 'category',
      data: ['流程状态']
    },
    yAxis: {
      type: 'value',
      name: '数量'
    },
    series: [
      {
        name: '待审批',
        type: 'bar',
        stack: 'total',
        emphasis: {
          focus: 'series'
        },
        data: [processStats.value.pending || 0],
        itemStyle: {
          color: '#faad14'
        }
      },
      {
        name: '已通过',
        type: 'bar',
        stack: 'total',
        emphasis: {
          focus: 'series'
        },
        data: [processStats.value.approved || 0],
        itemStyle: {
          color: '#52c41a'
        }
      },
      {
        name: '已拒绝',
        type: 'bar',
        stack: 'total',
        emphasis: {
          focus: 'series'
        },
        data: [processStats.value.rejected || 0],
        itemStyle: {
          color: '#ff4d4f'
        }
      }
    ]
  }

  processChart.setOption(option, true)
}

// 获取仪表板数据
const fetchDashboardData = async () => {
  loading.value = true
  try {
    console.log('正在请求仪表板数据...')

    // 直接使用 request 调用接口
    const data = await request.get('/user/stats')
    console.log('收到统计数据:', data)

    // 检查数据结构
    if (!data) {
      console.warn('接口返回数据为空')
      throw new Error('接口返回数据为空')
    }

    // 将数据存入响应式变量
    statsData.value = data

  } catch (error) {
    console.error('获取仪表板数据失败:', error)
    ElMessage.error('加载看板数据失败，将使用模拟数据')

    // 使用模拟数据
    statsData.value = {
      totalUsers: 156,
      todayNewUsers: 5,
      statusDistribution: {
        active: 150,
        inactive: 6
      },
      deptDistribution: [
        { dept_name: '技术部', user_count: 45 },
        { dept_name: '市场部', user_count: 35 },
        { dept_name: '人力资源部', user_count: 25 },
        { dept_name: '财务部', user_count: 20 },
        { dept_name: '行政部', user_count: 15 }
      ]
    }
  } finally {
    loading.value = false

    // 延迟初始化图表，确保数据已加载
    setTimeout(() => {
      initCharts()
    }, 100)
  }
}

// 刷新数据
const refreshData = () => {
  refreshing.value = true
  Promise.all([
    fetchDashboardData(),
    fetchTrendData(),
    fetchProcessData()
  ]).then(() => {
    updateLastUpdateTime()
    checkAlerts()
    ElMessage.success('数据已刷新')
  }).finally(() => {
    refreshing.value = false
  })
}

// 更新最后更新时间
const updateLastUpdateTime = () => {
  const now = new Date()
  lastUpdateTime.value = now.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

// 显示警报
const showAlerts = () => {
  checkAlerts()
  alertsVisible.value = true
}

// 检查警报
const checkAlerts = () => {
  const newAlerts = []
  
  // 检查员工流失率
  if (turnoverRate.value > 5) {
    newAlerts.push({
      type: 'danger',
      message: `员工流失率过高: ${turnoverRate.value}%`,
      description: '流失率超过5%，需要关注'
    })
  }
  
  // 检查待审批流程
  if (processStats.value.pending > 20) {
    newAlerts.push({
      type: 'warning',
      message: `待审批流程过多: ${processStats.value.pending}个`,
      description: '待审批流程超过20个，需要及时处理'
    })
  }
  
  // 检查部门人员分布
  const deptData = deptTableData.value
  if (deptData.length > 0) {
    const maxUsers = Math.max(...deptData.map(d => d.userCount))
    const minUsers = Math.min(...deptData.map(d => d.userCount))
    if (maxUsers / minUsers > 5) {
      newAlerts.push({
        type: 'info',
        message: '部门人员分布不均',
        description: '最大部门人数是最小部门的5倍以上'
      })
    }
  }
  
  alerts.value = newAlerts
}

// 处理日期变化
const handleDateChange = (val) => {
  console.log('日期范围变化:', val)
  // 这里可以根据日期范围重新获取数据
  fetchDashboardData()
  fetchTrendData()
  fetchProcessData()
}

// 导出数据
const exportData = () => {
  ElMessageBox.confirm('确定要导出数据看板吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'info'
  }).then(() => {
    // 模拟导出功能
    setTimeout(() => {
      ElMessage.success('数据导出成功')
    }, 1000)
  }).catch(() => {
    // 取消导出
  })
}

// 显示部门详情
const showDeptDetail = () => {
  // 模拟部门详情数据
  deptDetailData.value = [
    { name: '张三', position: '经理', age: 35, gender: 1, joinDate: '2020-01-01', tenure: 4.5, status: 0 },
    { name: '李四', position: '主管', age: 30, gender: 1, joinDate: '2021-03-15', tenure: 3.2, status: 0 },
    { name: '王五', position: '专员', age: 25, gender: 0, joinDate: '2022-06-01', tenure: 2.0, status: 0 },
    { name: '赵六', position: '助理', age: 22, gender: 0, joinDate: '2023-09-01', tenure: 0.8, status: 0 }
  ]
  deptDetailVisible.value = true
}

// 监听图表类型变化
watch(chartType, () => {
  if (deptChartRef.value) {
    updateDeptChart()
  }
})

watch(positionChartType, () => {
  if (positionChartRef.value) {
    updatePositionChart()
  }
})

watch(ageChartType, () => {
  if (ageChartRef.value) {
    updateAgeChart()
  }
})

watch(genderChartType, () => {
  if (genderChartRef.value) {
    updateGenderChart()
  }
})

// 监听部门数据变化，自动更新图表
watch(() => deptTableData.value, () => {
  if (deptChartRef.value) {
    updateDeptChart()
  }
}, { deep: true })

// 窗口大小变化时重绘图表
// 使用防抖包装resize函数
const handleResize = debounce(() => {
  // 防止ResizeObserver循环错误
  if (document.hidden) return;
  
  // 使用requestAnimationFrame来避免ResizeObserver循环
  requestAnimationFrame(() => {
    try {
      if (deptChart && !deptChart._disposed) {
        deptChart.resize();
      }
      if (positionChart && !positionChart._disposed) {
        positionChart.resize();
      }
      if (ageChart && !ageChart._disposed) {
        ageChart.resize();
      }
      if (genderChart && !genderChart._disposed) {
        genderChart.resize();
      }
      if (trendChart && !trendChart._disposed) {
        trendChart.resize();
      }
      if (processChart && !processChart._disposed) {
        processChart.resize();
      }
    } catch (e) {
      console.warn('图表resize异常:', e);
    }
  });
}, 100); // 延迟100毫秒执行

// 生命周期钩子
onMounted(() => {
  console.log('EnhancedDashboard 组件挂载')

  // 先获取数据，数据加载完成后再初始化图表
  Promise.all([
    fetchDashboardData(),
    fetchProcessData()
  ]).then(() => {
    updateLastUpdateTime()
    checkAlerts()
  })

  // 监听窗口大小变化
  window.addEventListener('resize', handleResize)
})

onBeforeUnmount(() => {
  // 移除事件监听
  window.removeEventListener('resize', handleResize)

  // 销毁图表实例
  try {
    deptChart?.dispose()
    positionChart?.dispose()
    ageChart?.dispose()
    genderChart?.dispose()
    trendChart?.dispose()
    processChart?.dispose()
  } catch (e) {
    console.warn('销毁图表实例异常:', e);
  }
})
</script>

<style scoped>
.enhanced-dashboard {
  padding: 24px;
  min-height: 100vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
}

.dashboard-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 32px;
  padding: 24px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  backdrop-filter: blur(10px);
}

.header-brand {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 16px;
}

.brand-text h2 {
  margin: 0;
  color: #1a1a1a;
  font-size: 28px;
  font-weight: 700;
  letter-spacing: -0.5px;
}

.header-subtitle {
  margin: 4px 0 8px 0;
  color: #666;
  font-size: 14px;
  font-weight: 400;
}

.header-meta {
  display: flex;
  align-items: center;
  gap: 16px;
  font-size: 12px;
  color: #999;
}

.update-time {
  display: flex;
  align-items: center;
  font-family: 'Courier New', monospace;
}

.data-source {
  display: flex;
  align-items: center;
}

.header-actions {
  display: flex;
  gap: 12px;
  align-items: center;
}

.badge-alerts {
  position: absolute;
  top: -5px;
  right: -5px;
}

.overview-section {
  margin-bottom: 32px;
}

.overview-card {
  border: none;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  overflow: hidden;
}

.overview-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 20px;
  padding: 24px;
}

.overview-item {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 24px;
  background: rgba(255, 255, 255, 0.8);
  border-radius: 12px;
  transition: all 0.3s ease;
  border: 1px solid rgba(0, 0, 0, 0.05);
}

.overview-item:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.12);
  background: rgba(255, 255, 255, 1);
}

.overview-icon {
  width: 64px;
  height: 64px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.overview-content {
  flex: 1;
}

.overview-label {
  font-size: 14px;
  color: #666;
  font-weight: 500;
  margin-bottom: 8px;
}

.overview-value {
  font-size: 32px;
  font-weight: 700;
  color: #1a1a1a;
  margin-bottom: 4px;
  line-height: 1;
}

.overview-sub {
  font-size: 12px;
  color: #999;
}

.overview-trend {
  font-size: 12px;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 4px;
}

.trend-up {
  color: #f56c6c;
}

.trend-down {
  color: #67c23a;
}

.trend-flat {
  color: #909399;
}

.filter-section {
  margin-bottom: 32px;
}

.filter-card {
  border: none;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  padding: 24px;
  background: rgba(255, 255, 255, 0.95);
}

.filter-content {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

.chart-card {
  border: none;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  overflow: hidden;
  transition: all 0.3s ease;
  background: rgba(255, 255, 255, 0.95);
}

.chart-card:hover {
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.12);
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 24px 16px 24px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
}

.chart-header span {
  font-size: 16px;
  font-weight: 600;
  color: #1a1a1a;
}

/* 确保图表容器有固定高度 */
.el-card :deep(.el-card__body) {
  padding: 24px;
}

/* 图表容器样式 */
.el-card :deep(.el-card__body > div[style*="height"]) {
  min-height: 400px;
}

.advanced-section {
  margin-bottom: 32px;
}

.section-title {
  font-size: 20px;
  font-weight: 600;
  color: #1a1a1a;
  margin-bottom: 16px;
  padding-left: 8px;
  border-left: 4px solid #1890ff;
}

.table-section {
  margin-bottom: 32px;
}

.table-card {
  border: none;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  overflow: hidden;
  background: rgba(255, 255, 255, 0.95);
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
}

.table-header span {
  font-size: 16px;
  font-weight: 600;
  color: #1a1a1a;
}

.table-actions {
  display: flex;
  gap: 12px;
}

.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
  margin-top: 24px;
}

.alerts-list {
  max-height: 400px;
  overflow-y: auto;
}

.no-alerts {
  padding: 40px 0;
  text-align: center;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .overview-grid {
    grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  }
}

@media (max-width: 768px) {
  .enhanced-dashboard {
    padding: 16px;
  }

  .dashboard-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
    padding: 20px;
  }

  .header-actions {
    width: 100%;
    flex-wrap: wrap;
  }

  .overview-grid {
    grid-template-columns: 1fr;
    gap: 16px;
    padding: 20px;
  }

  .overview-item {
    padding: 20px;
  }

  .filter-content {
    flex-direction: column;
    align-items: stretch;
  }

  .filter-content > * {
    width: 100%;
  }

  /* 移动端调整图表容器 */
  .el-card :deep(.el-card__body > div[style*="height"]) {
    min-height: 300px;
  }

  .table-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .table-actions {
    width: 100%;
    justify-content: space-between;
  }
}

/* 自定义滚动条 */
::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 4px;
}

::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}
</style>