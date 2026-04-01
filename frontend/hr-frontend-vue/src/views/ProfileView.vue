<template>
  <div class="profile-page">
    <!-- 头部信息卡片 -->
    <div class="profile-header">
      <div class="user-info">
        <div class="avatar-section">
          <el-avatar :size="80" :src="userInfo.avatar">
            {{ userInfo.nickName?.charAt(0) }}
          </el-avatar>
          <div class="user-status">
            <el-tag :type="userInfo.status === 0 ? 'success' : 'danger'" size="small">
              {{ userInfo.status === 0 ? '在职' : '离职' }}
            </el-tag>
          </div>
        </div>
        <div class="user-details">
          <h2>{{ userInfo.nickName }}</h2>
          <div class="user-meta">
            <span v-if="userInfo.deptName" class="badge badge-primary">{{ userInfo.deptName }}</span>
            <span v-if="employeeInfo.position" class="badge badge-secondary">{{ employeeInfo.position }}</span>
            <span v-if="employeeInfo.employeeNo" class="badge badge-success">{{ employeeInfo.employeeNo }}</span>
            <span v-if="userRoles.length > 0" class="badge badge-info">{{ userRoles[0]?.roleName }}</span>
          </div>
          <div class="user-stats">
            <div v-if="workYears > 0" class="stat-item">
              <span class="stat-value">{{ workYears }}年</span>
              <span class="stat-label">工龄</span>
            </div>
            <div v-if="employeeInfo.annualLeave" class="stat-item">
              <span class="stat-value">{{ employeeInfo.annualLeave }}天</span>
              <span class="stat-label">年假</span>
            </div>
            <div v-if="employeeInfo.sickLeave" class="stat-item">
              <span class="stat-value">{{ employeeInfo.sickLeave }}天</span>
              <span class="stat-label">病假</span>
            </div>
            <div v-if="employeeInfo.attendanceRate" class="stat-item">
              <span class="stat-value">{{ employeeInfo.attendanceRate }}%</span>
              <span class="stat-label">出勤率</span>
            </div>
          </div>
        </div>
      </div>
      <div class="header-actions">
        <el-button type="primary" @click="showEditDialog">编辑资料</el-button>
        <el-button @click="showChangePassword">修改密码</el-button>
        <el-button @click="exportProfileData" icon="el-icon-download">导出资料</el-button>
      </div>
    </div>

    <!-- 主内容区 -->
    <div class="profile-content">
      <el-row :gutter="20">
        <!-- 左侧个人信息 -->
        <el-col :span="16">
          <el-card class="info-card">
            <template #header>
              <div class="card-header">
                <span>个人信息</span>
              </div>
            </template>

            <el-descriptions :column="2" border>
              <el-descriptions-item label="用户名">{{ userInfo.username }}</el-descriptions-item>
              <el-descriptions-item v-if="employeeInfo.employeeNo" label="员工编号">{{ employeeInfo.employeeNo }}</el-descriptions-item>
              <el-descriptions-item label="姓名">{{ userInfo.nickName }}</el-descriptions-item>
              <el-descriptions-item label="性别">{{ formatGender(employeeInfo.gender) }}</el-descriptions-item>
              <el-descriptions-item v-if="employeeInfo.birthday" label="出生日期">{{ formatDate(employeeInfo.birthday) }}</el-descriptions-item>
              <el-descriptions-item v-if="employeeInfo.idCard" label="身份证号">{{ employeeInfo.idCard }}</el-descriptions-item>
              <el-descriptions-item v-if="employeeInfo.education" label="最高学历">{{ employeeInfo.education }}</el-descriptions-item>
              <el-descriptions-item label="邮箱">{{ userInfo.email }}</el-descriptions-item>
              <el-descriptions-item label="手机号">{{ userInfo.phone }}</el-descriptions-item>
              <el-descriptions-item v-if="userInfo.deptName" label="部门">{{ userInfo.deptName }}</el-descriptions-item>
              <el-descriptions-item v-if="employeeInfo.position" label="职位">{{ employeeInfo.position }}</el-descriptions-item>
              <el-descriptions-item v-if="employeeInfo.entryDate" label="入职日期">{{ formatDate(employeeInfo.entryDate) }}</el-descriptions-item>
              <el-descriptions-item v-if="employeeInfo.workDate" label="参加工作时间">{{ formatDate(employeeInfo.workDate) }}</el-descriptions-item>
              <el-descriptions-item v-if="employeeInfo.contractType" label="合同类型">{{ employeeInfo.contractType }}</el-descriptions-item>
              <el-descriptions-item v-if="employeeInfo.contractStartDate && employeeInfo.contractEndDate" label="合同期限">
                {{ formatDate(employeeInfo.contractStartDate) }} 至 {{ formatDate(employeeInfo.contractEndDate) }}
              </el-descriptions-item>
              <el-descriptions-item v-if="employeeInfo.workLocation" label="工作地点">{{ employeeInfo.workLocation }}</el-descriptions-item>
              <el-descriptions-item v-if="employeeInfo.address" label="家庭住址">{{ employeeInfo.address }}</el-descriptions-item>
              <el-descriptions-item v-if="employeeInfo.emergencyContact" label="紧急联系人">{{ employeeInfo.emergencyContact }}</el-descriptions-item>
              <el-descriptions-item v-if="employeeInfo.emergencyPhone" label="紧急电话">{{ employeeInfo.emergencyPhone }}</el-descriptions-item>
              <el-descriptions-item v-if="employeeInfo.bankName" label="开户银行">{{ employeeInfo.bankName }}</el-descriptions-item>
              <el-descriptions-item v-if="employeeInfo.bankAccount" label="银行账号">{{ maskBankAccount(employeeInfo.bankAccount) }}</el-descriptions-item>
            </el-descriptions>
          </el-card>

          <!-- 最近申请记录 -->
          <el-card v-if="recentApplications.length > 0" class="recent-applications-card">
            <template #header>
              <div class="card-header">
                <span>最近申请记录</span>
                <el-button type="text" @click="goToProcessView">查看全部</el-button>
              </div>
            </template>
            <el-table :data="recentApplications" style="width: 100%" size="small">
              <el-table-column prop="processNo" label="流程编号" width="140" />
              <el-table-column prop="title" label="标题" />
              <el-table-column prop="processType" label="类型" width="80">
                <template #default="{ row }">
                  {{ formatProcessType(row.processType) }}
                </template>
              </el-table-column>
              <el-table-column prop="status" label="状态" width="80">
                <template #default="{ row }">
                  <el-tag :type="getStatusTagType(row.status)" size="small">
                    {{ formatProcessStatus(row.status) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="submitTime" label="提交时间" width="150">
                <template #default="{ row }">
                  {{ formatDateTime(row.submitTime) }}
                </template>
              </el-table-column>
              <el-table-column label="操作" width="80">
                <template #default="{ row }">
                  <el-button type="text" size="small" @click="viewProcessDetail(row.id)">查看</el-button>
                </template>
              </el-table-column>
            </el-table>
          </el-card>
        </el-col>

        <!-- 右侧功能区 -->
        <el-col :span="8">
          <!-- 快捷操作 -->
          <el-card class="quick-actions-card">
            <template #header>
              <div class="card-header">
                <span>快捷操作</span>
              </div>
            </template>
            <div class="quick-actions">
              <el-button type="primary" icon="el-icon-edit" @click="showEditDialog">修改信息</el-button>
              <el-button icon="el-icon-lock" @click="showChangePassword">修改密码</el-button>
              <el-button icon="el-icon-download" @click="exportProfileData">导出资料</el-button>
              <el-button icon="el-icon-refresh" @click="refreshData">刷新数据</el-button>
            </div>
          </el-card>

          <!-- 假期余额 -->
          <el-card v-if="employeeInfo.annualLeave || employeeInfo.sickLeave" class="leave-card">
            <template #header>
              <div class="card-header">
                <span>假期余额</span>
              </div>
            </template>
            <div class="leave-balance">
              <div v-if="employeeInfo.annualLeave" class="leave-item">
                <span class="leave-label">年假余额</span>
                <span class="leave-value">{{ employeeInfo.annualLeave }}天</span>
              </div>
              <div v-if="employeeInfo.sickLeave" class="leave-item">
                <span class="leave-label">病假余额</span>
                <span class="leave-value">{{ employeeInfo.sickLeave }}天</span>
              </div>
            </div>
          </el-card>

          <!-- 系统信息 -->
          <el-card class="system-info-card">
            <template #header>
              <div class="card-header">
                <span>系统信息</span>
              </div>
            </template>
            <div class="system-info">
              <div class="info-item">
                <span class="info-label">用户ID</span>
                <span class="info-value">{{ userInfo.id }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">账号状态</span>
                <span class="info-value">
                  <el-tag :type="userInfo.status === 0 ? 'success' : 'danger'" size="small">
                    {{ userInfo.status === 0 ? '正常' : '禁用' }}
                  </el-tag>
                </span>
              </div>
              <div class="info-item">
                <span class="info-label">创建时间</span>
                <span class="info-value">{{ formatDateTime(userInfo.createTime) }}</span>
              </div>
              <div v-if="userInfo.updateTime" class="info-item">
                <span class="info-label">更新时间</span>
                <span class="info-value">{{ formatDateTime(userInfo.updateTime) }}</span>
              </div>
              <div v-if="userInfo.isLeft === 1" class="info-item">
                <span class="info-label">离职时间</span>
                <span class="info-value">{{ formatDateTime(userInfo.leaveTime) }}</span>
              </div>
            </div>
          </el-card>

          <!-- 角色权限 -->
          <el-card v-if="userRoles.length > 0" class="roles-card">
            <template #header>
              <div class="card-header">
                <span>角色权限</span>
              </div>
            </template>
            <div class="roles-list">
              <el-tag v-for="role in userRoles" :key="role.roleId" type="info" class="role-tag">
                {{ role.roleName }}
              </el-tag>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 编辑资料对话框 -->
    <el-dialog v-model="editDialogVisible" title="编辑个人信息" width="500px">
      <el-form :model="editForm" label-width="100px">
        <el-form-item label="姓名">
          <el-input v-model="editForm.nickName" placeholder="请输入姓名" />
        </el-form-item>
        <el-form-item label="性别">
          <el-select v-model="editForm.gender" placeholder="请选择性别" style="width: 100%">
            <el-option label="男" :value="1" />
            <el-option label="女" :value="2" />
            <el-option label="未知" :value="0" />
          </el-select>
        </el-form-item>
        <el-form-item label="手机号">
          <el-input v-model="editForm.phone" placeholder="请输入手机号" />
        </el-form-item>
        <el-form-item label="邮箱">
          <el-input v-model="editForm.email" placeholder="请输入邮箱" />
        </el-form-item>
        <el-form-item label="出生日期">
          <el-date-picker
              v-model="editForm.birthday"
              type="date"
              placeholder="选择出生日期"
              style="width: 100%"
              format="YYYY-MM-DD"
              value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item label="家庭住址">
          <el-input v-model="editForm.address" placeholder="请输入家庭住址" type="textarea" :rows="2" />
        </el-form-item>
        <el-form-item label="紧急联系人">
          <el-input v-model="editForm.emergencyContact" placeholder="请输入紧急联系人姓名" />
        </el-form-item>
        <el-form-item label="紧急电话">
          <el-input v-model="editForm.emergencyPhone" placeholder="请输入紧急联系人电话" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="editDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveProfile">保存</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 修改密码对话框 -->
    <el-dialog v-model="passwordDialogVisible" title="修改密码" width="400px">
      <el-form :model="passwordForm" :rules="passwordRules" ref="passwordFormRef" label-width="100px">
        <el-form-item label="原密码" prop="oldPassword">
          <el-input v-model="passwordForm.oldPassword" type="password" show-password placeholder="请输入原密码" />
        </el-form-item>
        <el-form-item label="新密码" prop="newPassword">
          <el-input v-model="passwordForm.newPassword" type="password" show-password placeholder="请输入新密码" />
        </el-form-item>
        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input v-model="passwordForm.confirmPassword" type="password" show-password placeholder="请再次输入新密码" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="passwordDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="changePassword">确定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage} from 'element-plus'
import { useUserStore } from '@/stores/userStore'
import { userApi } from '@/api/user'
import { processApi } from '@/api/process'
import ProcessDetail from '@/views/process/components/ProcessDetail.vue'
import dayjs from 'dayjs'

const router = useRouter()
const userStore = useUserStore()
const passwordFormRef = ref()

const processDetailDialogVisible = ref(false)
const selectedProcess = ref({})

// 用户信息
const userInfo = reactive({ ...userStore.userInfo })

// 员工信息
const employeeInfo = reactive({})

// 用户角色
const userRoles = reactive([...userStore.roles])

// 最近申请
const recentApplications = ref([])

// 对话框控制
const editDialogVisible = ref(false)
const passwordDialogVisible = ref(false)



// 编辑表单
const editForm = reactive({
  nickName: '',
  gender: null,
  phone: '',
  email: '',
  birthday: '',
  address: '',
  emergencyContact: '',
  emergencyPhone: ''
})

// 密码表单
const passwordForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

// 密码验证规则
const passwordRules = {
  oldPassword: [
    { required: true, message: '请输入原密码', trigger: 'blur' }
  ],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能小于6位', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认密码', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== passwordForm.newPassword) {
          callback(new Error('两次输入密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
}

// 格式化函数
const formatDate = (date) => {
  if (!date) return ''
  return dayjs(date).format('YYYY-MM-DD')
}

const formatDateTime = (date) => {
  if (!date) return ''
  return dayjs(date).format('YYYY-MM-DD HH:mm:ss')
}

const formatGender = (gender) => {
  const genderMap = { 1: '男', 2: '女', 0: '未知' }
  return genderMap[gender] || '未知'
}

const formatProcessType = (type) => {
  const typeMap = {
    'leave': '请假',
    'expense': '报销',
    'overtime': '加班',
    'purchase': '采购',
    'resign': '离职'
  }
  return typeMap[type] || type
}

// 根据数据库 process_application 表的状态值格式化
const formatProcessStatus = (status) => {
  const statusMap = {
    0: '待提交',
    1: '审批中',
    2: '已完成',
    3: '已拒绝',
    4: '已取消'
  }
  return statusMap[status] || '未知'
}

const getStatusTagType = (status) => {
  const typeMap = {
    0: 'info',     // 待提交
    1: 'warning',  // 审批中
    2: 'success',  // 已完成
    3: 'danger',   // 已拒绝
    4: 'info'      // 已取消
  }
  return typeMap[status] || 'info'
}

const maskBankAccount = (account) => {
  if (!account) return ''
  if (account.length <= 8) return account
  const prefix = account.substring(0, 4)
  const suffix = account.substring(account.length - 4)
  return `${prefix} **** **** ${suffix}`
}

// 计算工龄
const workYears = computed(() => {
  if (!employeeInfo.entryDate) return 0
  const entryDate = dayjs(employeeInfo.entryDate)
  const now = dayjs()
  return now.diff(entryDate, 'year')
})

// 加载个人详情数据
const loadMyDetail = async () => {
  try {
    console.log('开始加载个人详情...')
    const response = await userApi.getMyDetail()
    console.log('API返回数据:', response)

    // 根据后端返回的数据结构处理
    // 后端返回格式：Result.success({userInfo: {...}, employeeInfo: {...}})
    // 前端通过request拦截器处理后，直接返回data部分

    if (response && (response.userInfo || response.id)) {
      // 情况1：返回包含userInfo和employeeInfo
      if (response.userInfo) {
        // 合并用户信息
        Object.assign(userInfo, response.userInfo)

        // 如果有部门名称，确保它被设置
        if (response.userInfo.deptName) {
          userInfo.deptName = response.userInfo.deptName
        }

        // 更新store
        userStore.updateUserInfo(response.userInfo)

        // 合并员工信息
        if (response.employeeInfo) {
          Object.assign(employeeInfo, response.employeeInfo)
        }
      }
      // 情况2：直接返回用户信息
      else if (response.id) {
        Object.assign(userInfo, response)
        userStore.updateUserInfo(response)
      }

      console.log('处理后userInfo:', userInfo)
      console.log('处理后employeeInfo:', employeeInfo)
    } else {
      console.warn('返回的数据格式不正确:', response)
      ElMessage.warning('获取个人信息失败，返回数据格式错误')
    }

  } catch (error) {
    console.error('加载个人详情失败:', error)

    // 如果接口失败，尝试从store中获取
    if (userStore.userInfo && Object.keys(userStore.userInfo).length > 0) {
      Object.assign(userInfo, userStore.userInfo)
      console.log('使用store中的用户信息:', userInfo)
    }

    ElMessage.error('加载个人信息失败，请检查网络连接')
  }
}

// 加载最近申请记录
const loadRecentApplications = async () => {
  try {
    const response = await processApi.getMyApply({ page: 1, size: 5 })
    if (response.records && Array.isArray(response.records)) {
      recentApplications.value = response.records
    } else {
      recentApplications.value = []
    }
  } catch (error) {
    console.error('加载最近申请记录失败:', error)
    recentApplications.value = []
  }
}

// 刷新数据
const refreshData = async () => {
  loadRecentApplications()
  // await loadMyDetail()
  // await loadRecentApplications()
  // ElMessage.success('数据已刷新')
}

// 显示编辑对话框
const showEditDialog = () => {
  editForm.nickName = userInfo.nickName || ''
  editForm.gender = employeeInfo.gender || null
  editForm.phone = userInfo.phone || ''
  editForm.email = userInfo.email || ''
  editForm.birthday = employeeInfo.birthday || ''
  editForm.address = employeeInfo.address || ''
  editForm.emergencyContact = employeeInfo.emergencyContact || ''
  editForm.emergencyPhone = employeeInfo.emergencyPhone || ''
  editDialogVisible.value = true
}

// 保存个人资料
const saveProfile = async () => {
  try {
    // 构建更新数据 - 需要符合后端接口格式
    const updateData = {
      nickName: editForm.nickName || userInfo.nickName,
      phone: editForm.phone || userInfo.phone,
      email: editForm.email || userInfo.email,
      gender: editForm.gender,
      birthday: editForm.birthday,
      address: editForm.address,
      emergencyContact: editForm.emergencyContact,
      emergencyPhone: editForm.emergencyPhone
    }

    console.log('发送更新数据:', updateData)

    // 调用API
    const response = await userApi.updateMyInfo(updateData)
    console.log('更新响应:', response)

    // 更新本地数据
    if (editForm.nickName) userInfo.nickName = editForm.nickName
    if (editForm.phone) userInfo.phone = editForm.phone
    if (editForm.email) userInfo.email = editForm.email

    // 更新员工信息
    const employeeUpdates = {
      gender: editForm.gender,
      birthday: editForm.birthday,
      address: editForm.address,
      emergencyContact: editForm.emergencyContact,
      emergencyPhone: editForm.emergencyPhone
    }

    Object.keys(employeeUpdates).forEach(key => {
      if (employeeUpdates[key] !== null && employeeUpdates[key] !== undefined) {
        employeeInfo[key] = employeeUpdates[key]
      }
    })

    // 更新store
    userStore.updateUserInfo({
      nickName: userInfo.nickName,
      phone: userInfo.phone,
      email: userInfo.email
    })

    editDialogVisible.value = false
    ElMessage.success('个人信息更新成功')
  } catch (error) {
    console.error('更新个人信息失败:', error)
    ElMessage.error(error.message || '更新失败，请稍后重试')
  }
}

// 显示修改密码对话框
const showChangePassword = () => {
  passwordForm.oldPassword = ''
  passwordForm.newPassword = ''
  passwordForm.confirmPassword = ''
  passwordDialogVisible.value = true
}

// 修改密码
const changePassword = async () => {
  try {
    // 验证表单
    if (!passwordFormRef.value) {
      ElMessage.error('表单验证失败')
      return
    }

    await passwordFormRef.value.validate()

    // 检查两次输入是否一致
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      ElMessage.error('两次输入的密码不一致')
      return
    }

    // 根据后端接口，只需要传入 oldPassword 和 newPassword
    const passwordData = {
      oldPassword: passwordForm.oldPassword,
      newPassword: passwordForm.newPassword
    }

    console.log('修改密码请求:', passwordData)

    // 调用API - 注意：这里不需要检查response.code
    // 因为request.js已经处理了响应，如果出错会直接抛出异常
    const response = await userApi.changePassword(passwordData)

    // 如果代码执行到这里，说明请求成功了（没有抛出异常）
    // request.js已经处理了响应，并返回了处理后的数据
    // 对于修改密码接口，后端可能返回的是字符串，也可能返回的是Result对象
    console.log('修改密码响应:', response)

    ElMessage.success(response.message || response || '密码修改成功')
    passwordDialogVisible.value = false

    // 清空表单
    passwordForm.oldPassword = ''
    passwordForm.newPassword = ''
    passwordForm.confirmPassword = ''

  } catch (error) {
    console.error('修改密码失败:', error)
    console.error('完整错误对象:', error)

    // 更详细的错误处理
    let errorMessage = '密码修改失败'

    if (error.response && error.response.data) {
      // 如果响应中有data字段
      const errorData = error.response.data
      errorMessage = errorData.message || errorData.msg || errorData || '密码修改失败'
    } else if (error.data) {
      // 如果错误对象本身有data字段
      const errorData = error.data
      errorMessage = errorData.message || errorData.msg || '密码修改失败'
    } else if (error.message) {
      // 如果有错误消息
      errorMessage = error.message
    }

    // 去除可能的前缀
    if (errorMessage.includes('旧密码错误')) {
      errorMessage = '旧密码错误'
    }

    ElMessage.error(errorMessage)
  }
}

// 导出个人资料
const exportProfileData = () => {
  const exportData = {
    userInfo,
    employeeInfo,
    userRoles,
    exportTime: dayjs().format('YYYY-MM-DD HH:mm:ss')
  }

  const dataStr = JSON.stringify(exportData, null, 2)
  const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr)
  const exportFileDefaultName = `个人资料_${userInfo.nickName || userInfo.username}_${dayjs().format('YYYYMMDD')}.json`

  const linkElement = document.createElement('a')
  linkElement.setAttribute('href', dataUri)
  linkElement.setAttribute('download', exportFileDefaultName)
  linkElement.click()

  ElMessage.success('资料导出成功')
}

// 查看流程详情
const viewProcessDetail = async (processId) => {
  try {
    const response = await processApi.getDetail(processId)
    if (response) {
      selectedProcess.value = response
      processDetailDialogVisible.value = true
    } else {
      ElMessage.error('获取流程详情失败')
    }
  } catch (error) {
    console.error('获取流程详情失败:', error)
    ElMessage.error('获取流程详情失败')
  }
}

// 跳转到流程管理页面
const goToProcessView = () => {
  router.push('/main/process')
}

// 页面加载时获取数据
onMounted(() => {
  loadMyDetail()
  loadRecentApplications()
})
</script>

<style scoped>
.profile-page {
  padding: 20px;
  background: #f5f7fa;
  min-height: calc(100vh - 60px);
}

.profile-header {
  background: white;
  border-radius: 8px;
  padding: 24px;
  margin-bottom: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.user-info {
  display: flex;
  align-items: center;
  gap: 24px;
}

.avatar-section {
  position: relative;
}

.avatar-section .el-avatar {
  border: 3px solid #f0f0f0;
}

.user-status {
  position: absolute;
  bottom: 0;
  right: 0;
  transform: translate(50%, 50%);
}

.user-details h2 {
  margin: 0 0 12px 0;
  font-size: 24px;
  color: #303133;
}

.user-meta {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}

.badge {
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.badge-primary {
  background: #ecf5ff;
  color: #409eff;
  border: 1px solid #d9ecff;
}

.badge-secondary {
  background: #fdf6ec;
  color: #e6a23c;
  border: 1px solid #faecd8;
}

.badge-success {
  background: #f0f9eb;
  color: #67c23a;
  border: 1px solid #e1f3d8;
}

.badge-info {
  background: #f4f4f5;
  color: #909399;
  border: 1px solid #e9e9eb;
}

.user-stats {
  display: flex;
  gap: 24px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.stat-value {
  font-size: 20px;
  font-weight: bold;
  color: #409eff;
}

.stat-label {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.profile-content {
  margin-top: 20px;
}

.info-card,
.recent-applications-card,
.quick-actions-card,
.leave-card,
.system-info-card,
.roles-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: bold;
}

.quick-actions {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.quick-actions .el-button {
  justify-content: flex-start;
}

.leave-balance {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.leave-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background: #f9f9f9;
  border-radius: 4px;
}

.leave-label {
  font-size: 14px;
  color: #606266;
}

.leave-value {
  font-size: 16px;
  font-weight: bold;
  color: #409eff;
}

.system-info {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #f0f0f0;
}

.info-item:last-child {
  border-bottom: none;
}

.info-label {
  font-size: 14px;
  color: #606266;
}

.info-value {
  font-size: 14px;
  color: #303133;
  font-weight: 500;
}

.roles-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.role-tag {
  margin: 2px;
}

@media (max-width: 768px) {
  .profile-header {
    flex-direction: column;
    gap: 20px;
  }

  .user-info {
    flex-direction: column;
    text-align: center;
  }

  .el-col {
    width: 100%;
  }
}
</style>