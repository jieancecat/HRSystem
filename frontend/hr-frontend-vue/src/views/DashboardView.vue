<template>
  <div class="dashboard">
    <div class="dashboard-header">
      <h2>数据看板</h2>
      <div class="header-actions">
        <el-button type="primary" :icon="Refresh" @click="refreshData">刷新数据</el-button>
        <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            @change="handleDateChange"
        />
      </div>
    </div>

    <!-- 加载状态 -->
    <div v-if="loading" class="loading-container">
      <el-skeleton :rows="5" animated />
    </div>

    <!-- 关键指标卡片区域 -->
    <el-row :gutter="20" style="margin-top: 20px;" v-if="!loading">
      <el-col :xs="24" :sm="12" :md="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background-color: #e6f7ff;">
              <el-icon :size="24" color="#1890ff"><User /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-title">员工总数</div>
              <div class="stat-value">{{ statsData.totalUsers || 0 }}</div>
              <div class="stat-trend">
                较上月 <span :class="getTrendClass(employeeTrend)">
                  {{ employeeTrend >= 0 ? '+' : '' }}{{ employeeTrend || 0 }}%
                </span>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :xs="24" :sm="12" :md="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background-color: #f6ffed;">
              <el-icon :size="24" color="#52c41a"><UserFilled /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-title">本月入职</div>
              <div class="stat-value">{{ statsData.todayNewUsers || 0 }}</div>
              <div class="stat-sub">今日新增: {{ statsData.todayNewUsers || 0 }}</div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :xs="24" :sm="12" :md="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background-color: #fff7e6;">
              <el-icon :size="24" color="#fa8c16"><SuccessFilled /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-title">活跃用户</div>
              <div class="stat-value">{{ activeUsers || 0 }}</div>
              <div class="stat-sub">正常状态</div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :xs="24" :sm="12" :md="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background-color: #fff2f0;">
              <el-icon :size="24" color="#ff4d4f"><WarningFilled /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-title">非活跃用户</div>
              <div class="stat-value">{{ inactiveUsers || 0 }}</div>
              <div class="stat-sub">已禁用</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 图表区域 -->
    <el-row :gutter="20" style="margin-top: 20px;" v-if="!loading">
      <el-col :xs="24" :md="12">
        <el-card shadow="hover">
          <template #header>
            <div class="chart-header">
              <span>部门人员分布</span>
              <el-select v-model="chartType" size="small" style="width: 120px;">
                <el-option label="饼状图" value="pie" />
                <el-option label="柱状图" value="bar" />
              </el-select>
            </div>
          </template>
          <div ref="deptChartRef" style="height: 300px;"></div>
        </el-card>
      </el-col>

      <el-col :xs="24" :md="12">
        <el-card shadow="hover">
          <template #header>
            <div class="chart-header">
              <span>人员流动趋势</span>
              <div style="display: flex; align-items: center; gap: 8px;">
                <el-select v-model="trendPeriod" size="small" style="width: 120px;" @change="fetchTrendData">
                  <el-option label="近7天" value="7d" />
                  <el-option label="近30天" value="30d" />
                  <el-option label="近半年" value="180d" />
                </el-select>
                <el-tag v-if="isMockData" size="small" type="warning">模拟数据</el-tag>
                <el-tag v-else size="small" type="success">真实数据</el-tag>
              </div>
            </div>
          </template>
          <div ref="trendChartRef" style="height: 300px;"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 表格区域 -->
    <el-row :gutter="20" style="margin-top: 20px;" v-if="!loading">
      <el-col :span="24">
        <el-card shadow="hover">
          <template #header>
            <span>部门用户统计</span>
          </template>
          <el-table :data="deptTableData" border stripe style="width: 100%">
            <el-table-column prop="deptName" label="部门名称" />
            <el-table-column prop="userCount" label="员工数量" width="120">
              <template #default="{ row }">
                <el-tag :type="getCountTagType(row.userCount)">{{ row.userCount }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="percentage" label="占比" width="120">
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
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { debounce } from 'lodash-es';
import { ref, reactive, computed, onMounted, onBeforeUnmount, watch, nextTick } from 'vue'
import * as echarts from 'echarts'
import { ElMessage } from 'element-plus'
import {
  Refresh,
  User,
  UserFilled,
  SuccessFilled,
  WarningFilled
} from '@element-plus/icons-vue'
import request from '@/utils/request'

// 响应式数据
const loading = ref(true)
const statsData = ref({})
const deptChartRef = ref()
const trendChartRef = ref()
const dateRange = ref([])
const chartType = ref('pie')
const trendPeriod = ref('30d')
const isMockData = ref(false)

// 图表实例
let deptChart = null
let trendChart = null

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

const deptTableData = computed(() => {
  if (!statsData.value.deptDistribution || statsData.value.deptDistribution.length === 0) {
    console.log('部门分布数据为空，使用模拟数据')
    // 返回模拟数据用于测试
    return [
      { deptName: '技术部', userCount: 45, percentage: 28.8, leader: '张三', phone: '13800138001' },
      { deptName: '市场部', userCount: 35, percentage: 22.4, leader: '李四', phone: '13800138002' },
      { deptName: '人力资源部', userCount: 25, percentage: 16.0, leader: '王五', phone: '13800138003' },
      { deptName: '财务部', userCount: 20, percentage: 12.8, leader: '赵六', phone: '13800138004' },
      { deptName: '行政部', userCount: 15, percentage: 9.6, leader: '钱七', phone: '13800138005' }
    ]
  }

  const total = statsData.value.totalUsers || 1

  return statsData.value.deptDistribution.map(dept => ({
    deptName: dept.dept_name || dept.name || '未知部门',
    userCount: dept.user_count || dept.value || 0,
    percentage: ((dept.user_count || dept.value || 0) / total * 100).toFixed(1),
    leader: dept.leader || '部门负责人',
    phone: dept.phone || '13800138000'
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

    // 立即更新图表
    updateDeptChart()
    fetchTrendData()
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

// 获取趋势数据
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
  fetchDashboardData()
  fetchTrendData()
  ElMessage.success('数据已刷新')
}

// 处理日期变化
const handleDateChange = (val) => {
  console.log('日期范围变化:', val)
  if (val && val.length === 2) {
    refreshData()
    ElMessage.info(`已筛选 ${formatDate(val[0])} 至 ${formatDate(val[1])} 的数据`)
  }
}

const formatDate = (date) => {
  if (!date) return ''
  const d = new Date(date)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// 监听图表类型变化
watch(chartType, () => {
  if (deptChartRef.value) {
    updateDeptChart()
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
  if (deptChart && !deptChart._disposed) {
    try {
      deptChart.resize();
    } catch (e) {
      console.warn('图表resize异常（可能正在更新）:', e);
    }
  }
  if (trendChart && !trendChart._disposed) {
    try {
      trendChart.resize();
    } catch (e) {
      console.warn('趋势图表resize异常:', e);
    }
  }
}, 100); // 延迟100毫秒执行

// 生命周期钩子
onMounted(() => {
  console.log('Dashboard 组件挂载')

  // 先获取数据，数据加载完成后再初始化图表
  fetchDashboardData()

  // 监听窗口大小变化
  window.addEventListener('resize', handleResize)
})

onBeforeUnmount(() => {
  // 移除事件监听
  window.removeEventListener('resize', handleResize)

  // 销毁图表实例
  deptChart?.dispose()
  trendChart?.dispose()
})
</script>

<style scoped>
.dashboard {
  padding: 24px;
  min-height: calc(100vh - 94px);
  background: linear-gradient(135deg, #f5f7fa 0%, #e4e8ec 100%);
}

.dashboard-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding: 20px 24px;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.dashboard-header h2 {
  margin: 0;
  color: #1f2937;
  font-size: 20px;
  font-weight: 600;
}

.header-actions {
  display: flex;
  gap: 12px;
  align-items: center;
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

.loading-container {
  margin-top: 20px;
}

.stat-card {
  margin-bottom: 20px;
  border-radius: 16px;
  border: none;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
  transition: all 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
}

.stat-content {
  display: flex;
  align-items: center;
}

.stat-icon {
  width: 56px;
  height: 56px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 16px;
}

.stat-info {
  flex: 1;
}

.stat-title {
  font-size: 14px;
  color: #6b7280;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 36px;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 6px;
  line-height: 1.1;
}

.stat-sub {
  font-size: 13px;
  color: #9ca3af;
}

.stat-trend {
  font-size: 13px;
  color: #9ca3af;
}

.trend-up {
  color: #ef4444;
}

.trend-down {
  color: #10b981;
}

.trend-flat {
  color: #9ca3af;
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chart-header span {
  font-weight: 600;
  color: #1f2937;
}

.el-card {
  border-radius: 16px;
  border: none;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
  transition: all 0.3s ease;
}

.el-card:hover {
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
}

.el-card :deep(.el-card__header) {
  border-bottom: none;
  padding: 20px 20px 12px;
}

.el-card :deep(.el-card__body) {
  padding: 20px;
}

.el-card :deep(.el-card__body > div[style*="height"]) {
  min-height: 300px;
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

@media (max-width: 768px) {
  .dashboard {
    padding: 16px;
  }

  .dashboard-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
    padding: 16px;
  }

  .dashboard-header h2 {
    font-size: 18px;
  }

  .header-actions {
    width: 100%;
    flex-wrap: wrap;
    gap: 8px;
  }

  .stat-content {
    flex-direction: column;
    text-align: center;
  }

  .stat-icon {
    margin-right: 0;
    margin-bottom: 12px;
  }

  .stat-value {
    font-size: 28px;
  }

  .el-card :deep(.el-card__body > div[style*="height"]) {
    min-height: 250px;
  }
}
</style>