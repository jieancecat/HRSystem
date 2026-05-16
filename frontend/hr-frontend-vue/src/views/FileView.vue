<template>
  <div class="file-management">
    <!-- 头部区域 -->
    <div class="file-header">
      <h2>文件共享</h2>
      <div class="header-actions">
        <el-button type="primary" @click="showUploadDialog">
          <el-icon><Upload /></el-icon>上传文件
        </el-button>
        <el-button @click="refreshData(true)">
          <el-icon><Refresh /></el-icon>刷新
        </el-button>
      </div>
    </div>

    <!-- 文件统计 -->
    <el-row :gutter="20" style="margin-bottom: 20px;">
      <el-col :xs="12" :sm="6" v-for="stat in fileStats" :key="stat.label">
        <el-card shadow="hover">
          <div class="stat-item">
            <div class="stat-icon" :style="{ backgroundColor: stat.bgColor }">
              <el-icon :size="24" :color="stat.color"><component :is="stat.icon" /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stat.value }}</div>
              <div class="stat-label">{{ stat.label }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 搜索和筛选区域 -->
    <el-card shadow="never" style="margin-bottom: 20px;">
      <div class="filter-container">
        <el-input
            v-model="searchKeyword"
            placeholder="搜索文件名、标签或描述"
            style="width: 300px; margin-right: 15px;"
            @keyup.enter="handleSearch"
            clearable
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>

        <el-select
            v-model="filterFileType"
            placeholder="文件类型"
            style="width: 150px; margin-right: 15px;"
            clearable
        >
          <el-option label="图片" value="image" />
          <el-option label="文档" value="document" />
          <el-option label="压缩包" value="archive" />
          <el-option label="其他" value="other" />
        </el-select>

        <el-select
            v-model="filterStatus"
            placeholder="共享范围"
            style="width: 150px; margin-right: 15px;"
            clearable
        >
          <el-option label="私有" :value="0" />
          <el-option label="部门共享" :value="1" />
          <el-option label="全员共享" :value="2" />
        </el-select>

        <el-button type="primary" @click="handleSearch">
          <el-icon><Search /></el-icon>搜索
        </el-button>
        <el-button @click="resetFilters">
          <el-icon><Refresh /></el-icon>重置
        </el-button>
      </div>
    </el-card>

    <!-- 文件列表 -->
    <el-card shadow="never">
      <template #header>
        <div class="table-header">
          <span>文件列表</span>
          <el-tag type="info">共 {{ fileList.total }} 个文件</el-tag>
        </div>
      </template>

      <!-- 文件表格 -->
      <el-table
          v-loading="loading"
          :data="fileList.records"
          style="width: 100%"
          row-key="id"
      >
        <el-table-column label="文件名" width="300">
          <template #default="{ row }">
            <div class="file-info">
              <el-icon :size="24" :color="getFileIconColor(row.fileType)" class="file-icon">
                <component :is="getFileIcon(row.fileType)" />
              </el-icon>
              <div class="file-details">
                <div class="file-name" @click="handlePreview(row)">
                  {{ row.originalName }}
                </div>
                <div class="file-meta">
                  <span class="file-size">{{ formatFileSize(row.fileSize) }}</span>
                  <span class="file-type">{{ getFileTypeText(row.fileType) }}</span>
                  <el-tag v-if="row.status === 0" size="small" type="info">私有</el-tag>
                  <el-tag v-else-if="row.status === 1" size="small" type="warning">部门共享</el-tag>
                  <el-tag v-else size="small" type="success">全员共享</el-tag>
                </div>
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="上传者" width="150">
          <template #default="{ row }">
            {{ row.uploadUserName || '未知' }}
          </template>
        </el-table-column>

        <el-table-column label="部门" width="120">
          <template #default="{ row }">
            {{ row.departmentName || '未分类' }}
          </template>
        </el-table-column>

        <el-table-column label="上传时间" width="180">
          <template #default="{ row }">
            {{ formatDate(row.createTime) }}
          </template>
        </el-table-column>

        <el-table-column label="统计" width="150">
          <template #default="{ row }">
            <div class="file-stats">
              <span title="下载次数"><el-icon><Download /></el-icon> {{ row.downloadCount || 0 }}</span>
              <span style="margin-left: 10px;" title="查看次数"><el-icon><View /></el-icon> {{ row.viewCount || 0 }}</span>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button-group>
              <el-button
                  type="primary"
                  size="small"
                  @click="handleDownload(row)"
                  :loading="row.downloading"
              >
                <el-icon><Download /></el-icon>
              </el-button>
              <el-button
                  size="small"
                  @click="handlePreview(row)"
                  :loading="row.previewing"
              >
                <el-icon><View /></el-icon>
              </el-button>
              <el-button
                  size="small"
                  @click="handleEdit(row)"
              >
                <el-icon><Edit /></el-icon>
              </el-button>
              <el-button
                  type="danger"
                  size="small"
                  @click="handleDelete(row)"
                  v-if="canDelete(row)"
              >
                <el-icon><Delete /></el-icon>
              </el-button>
              <!-- 调试 -->
<!--              <el-button-->
<!--                  size="small"-->
<!--                  @click="checkFileLocation(row.id)"-->
<!--                  type="info"-->
<!--                  title="检查文件位置"-->
<!--              >-->
<!--                <el-icon><InfoFilled /></el-icon>-->
<!--              </el-button>-->
<!--              <el-button type="info" @click="testFileUpload" style="margin-left: 10px;">-->
<!--                <el-icon><Check /></el-icon>测试上传-->
<!--              </el-button>-->
<!--              <el-button-->
<!--                  size="small"-->
<!--                  @click="directPreview(row)"-->
<!--                  type="warning"-->
<!--                  title="直接预览"-->
<!--              >-->
<!--                <el-icon><VideoPlay /></el-icon>-->
<!--              </el-button>-->
            </el-button-group>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
            v-model:current-page="currentPage"
            v-model:page-size="pageSize"
            :total="fileList.total"
            :page-sizes="[10, 20, 50, 100]"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 上传文件对话框 -->
    <el-dialog
        v-model="uploadDialogVisible"
        title="上传文件"
        width="600px"
        :close-on-click-modal="false"
    >
      <el-upload
          ref="uploadRef"
          class="upload-demo"
          drag
          multiple
          :action="uploadUrl"
          :headers="uploadHeaders"
          :data="uploadData"
          :on-success="handleUploadSuccess"
          :on-error="handleUploadError"
          :on-progress="handleUploadProgress"
          :before-upload="beforeUpload"
          :show-file-list="true"
          :auto-upload="false"
          :limit="10"
          :on-change="handleFileChange"
      >
        <el-icon class="el-icon--upload"><upload-filled /></el-icon>
        <div class="el-upload__text">
          将文件拖到此处，或<em>点击上传</em>
        </div>
        <template #tip>
          <div class="el-upload__tip">
            支持上传图片、文档、压缩包等文件，单个文件不超过10MB
          </div>
        </template>
      </el-upload>

      <!-- 上传选项 -->
      <div class="upload-options" style="margin-top: 20px;">
        <el-form :model="uploadForm" label-width="80px">
          <el-form-item label="共享范围">
            <el-radio-group v-model="uploadForm.status">
              <el-radio :label="0">私有</el-radio>
              <el-radio :label="1">部门共享</el-radio>
              <el-radio :label="2">全员共享</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="标签">
            <el-input
                v-model="uploadForm.tags"
                placeholder="多个标签用逗号分隔"
                clearable
            />
          </el-form-item>
          <el-form-item label="描述">
            <el-input
                v-model="uploadForm.description"
                type="textarea"
                :rows="3"
                placeholder="请输入文件描述"
                maxlength="200"
                show-word-limit
            />
          </el-form-item>
        </el-form>
      </div>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="uploadDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitUpload">开始上传</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 编辑文件对话框 -->
    <el-dialog
        v-model="editDialogVisible"
        title="编辑文件信息"
        width="500px"
        :close-on-click-modal="false"
    >
      <el-form :model="editForm" label-width="80px" ref="editFormRef">
        <el-form-item label="文件名">
          <el-input v-model="editForm.originalName" disabled />
        </el-form-item>
        <el-form-item label="共享范围">
          <el-radio-group v-model="editForm.status">
            <el-radio :label="0">私有</el-radio>
            <el-radio :label="1">部门共享</el-radio>
            <el-radio :label="2">全员共享</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="标签">
          <el-input
              v-model="editForm.tags"
              placeholder="多个标签用逗号分隔"
              clearable
          />
        </el-form-item>
        <el-form-item label="描述">
          <el-input
              v-model="editForm.description"
              type="textarea"
              :rows="3"
              placeholder="请输入文件描述"
              maxlength="200"
              show-word-limit
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="editDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitEdit" :loading="editing">保存</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Upload, Refresh, Search, Download, View,
  Edit, Delete, Folder, Document, Picture,
  VideoCamera, Files, UploadFilled,Check,InfoFilled
} from '@element-plus/icons-vue'
import { fileApi } from '@/api/file.js'

// 状态管理
const loading = ref(false)
const uploadDialogVisible = ref(false)
const editDialogVisible = ref(false)
const editing = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)

// 搜索和筛选
const searchKeyword = ref('')
const filterFileType = ref('')
const filterStatus = ref('')

// 文件列表数据
const fileList = reactive({
  records: [],
  total: 0
})

// 文件统计
const fileStats = ref([
  { label: '总文件数', value: '0', icon: Folder, color: '#409EFF', bgColor: '#ecf5ff' },
  { label: '图片文件', value: '0', icon: Picture, color: '#e6a23c', bgColor: '#fdf6ec' },
  { label: '文档文件', value: '0', icon: Document, color: '#67c23a', bgColor: '#f0f9eb' },
  { label: '其他文件', value: '0', icon: Files, color: '#909399', bgColor: '#f4f4f5' }
])

// 上传相关
const uploadRef = ref()
const uploadForm = reactive({
  status: 2, // 默认全员共享
  tags: '',
  description: ''
})

const uploadUrl = computed(() => {
  // 根据实际API地址调整
  return '/api/file/upload'
})

const uploadHeaders = computed(() => {
  // 添加认证头
  const token = localStorage.getItem('token')
  return token ? { Authorization: `Bearer ${token}` } : {}
})

const uploadData = reactive({
  status: 2,
  tags: '',
  description: ''
})

// 编辑表单
const editForm = reactive({
  id: null,
  originalName: '',
  status: 2,
  tags: '',
  description: ''
})
const editFormRef = ref()

// 方法定义
const showUploadDialog = () => {
  uploadDialogVisible.value = true

  // 重置表单
  uploadForm.status = 2
  uploadForm.tags = ''
  uploadForm.description = ''

  // 重置上传参数
  uploadData.status = 2
  uploadData.tags = ''
  uploadData.description = ''

  // 使用 nextTick 确保 DOM 已更新
  nextTick(() => {
    if (uploadRef.value) {
      // 清空文件列表
      uploadRef.value.clearFiles()
      console.log('对话框已打开，文件列表已清空')
    }
  })
}

const refreshData = async (showMessage = false) => {
  await Promise.all([
    fetchFileList(),
    fetchFileStatistics()
  ])
  if (showMessage) {
    ElMessage.success('数据已刷新')
  }
}

const fetchFileList = async () => {
  loading.value = true
  try {
    // 构建查询参数，确保空值不传递
    const params = {
      page: currentPage.value,
      size: pageSize.value
    }

    // 只有有值时才添加筛选参数
    if (searchKeyword.value.trim()) {
      params.keyword = searchKeyword.value.trim()
    }
    if (filterFileType.value) {
      params.fileType = filterFileType.value
    }
    if (filterStatus.value !== '' && filterStatus.value !== null && filterStatus.value !== undefined) {
      params.status = filterStatus.value
    }

    console.log('请求文件列表参数:', params)

    const response = await fileApi.getFileList(params)
    console.log('文件列表响应数据:', response)

    if (response && response.records !== undefined) {
      fileList.records = response.records
      fileList.total = response.total
      console.log('成功获取文件列表，记录数:', response.records.length)
    } else {
      console.warn('文件列表响应格式异常:', response)
      fileList.records = []
      fileList.total = 0
    }
  } catch (error) {
    console.error('获取文件列表失败:', error)
    ElMessage.error('获取文件列表失败')
    fileList.records = []
    fileList.total = 0
  } finally {
    loading.value = false
  }
}

const fetchFileStatistics = async () => {
  try {
    const stats = await fileApi.getFileStatistics()
    console.log('文件统计原始数据:', stats)

    // 重置统计值
    fileStats.value[0].value = '0' // 总文件数
    fileStats.value[1].value = '0' // 图片文件
    fileStats.value[2].value = '0' // 文档文件
    fileStats.value[3].value = '0' // 其他文件

    if (stats && Array.isArray(stats)) {
      let total = 0

      // 处理统计结果
      stats.forEach(stat => {
        if (stat.file_type && stat.count) {
          const count = parseInt(stat.count)
          total += count

          // 根据文件类型更新对应的统计项
          if (stat.file_type === 'image') {
            fileStats.value[1].value = count.toString()
          } else if (stat.file_type === 'document') {
            fileStats.value[2].value = count.toString()
          } else if (stat.file_type === 'archive') {
            // 压缩文件显示在其他文件统计中
            fileStats.value[3].value = (parseInt(fileStats.value[3].value) + count).toString()
          } else if (stat.file_type === 'other') {
            fileStats.value[3].value = (parseInt(fileStats.value[3].value) + count).toString()
          }
        }
      })

      // 更新总文件数
      fileStats.value[0].value = total.toString()
    }
  } catch (error) {
    console.error('获取文件统计失败:', error)
  }
}

const handleSearch = () => {
  currentPage.value = 1
  fetchFileList()
}

const resetFilters = () => {
  searchKeyword.value = ''
  filterFileType.value = ''
  filterStatus.value = ''
  currentPage.value = 1
  fetchFileList()
}

const handleSizeChange = (size) => {
  pageSize.value = size
  currentPage.value = 1
  fetchFileList()
}

const handleCurrentChange = (page) => {
  currentPage.value = page
  fetchFileList()
}

const getFileIcon = (fileType) => {
  const iconMap = {
    image: Picture,
    document: Document,
    video: VideoCamera,
    archive: Files,
    other: Files
  }
  return iconMap[fileType] || Files
}

const getFileIconColor = (fileType) => {
  const colorMap = {
    image: '#e6a23c',
    document: '#67c23a',
    video: '#f56c6c',
    archive: '#909399',
    other: '#909399'
  }
  return colorMap[fileType] || '#909399'
}

const getFileTypeText = (fileType) => {
  const textMap = {
    image: '图片',
    document: '文档',
    video: '视频',
    archive: '压缩包',
    other: '其他'
  }
  return textMap[fileType] || '文件'
}

const formatFileSize = (size) => {
  if (!size) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  let fileSize = size
  let index = 0
  while (fileSize >= 1024 && index < units.length - 1) {
    fileSize /= 1024
    index++
  }
  return `${fileSize.toFixed(2)} ${units[index]}`
}

const formatDate = (dateString) => {
  if (!dateString) return ''
  try {
    const date = new Date(dateString)
    return date.toLocaleString('zh-CN')
  } catch (e) {
    return dateString
  }
}

const handleDownload = async (row) => {
  try {
    row.downloading = true
    await fileApi.downloadFile(row.id)
    ElMessage.success('下载已开始')
  } catch (error) {
    console.error('下载失败:', error)
    ElMessage.error('下载失败')
  } finally {
    row.downloading = false
  }
}

const handlePreview = async (row) => {
  try {
    row.previewing = true
    console.log('开始预览文件:', row.id, row.originalName)

    // 对于文本文件，尝试直接显示内容
    if (row.originalName.endsWith('.md') || row.originalName.endsWith('.txt')) {
      try {
        // 使用下载接口获取文件内容
        const response = await fetch(`/api/file/download/${row.id}`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('hr_token') || localStorage.getItem('token')}`
          }
        })

        if (response.ok) {
          const text = await response.text()

          // 在新窗口显示内容
          const previewWindow = window.open('', '_blank')
          previewWindow.document.write(`
            <html>
              <head>
                <title>${row.originalName}</title>
                <style>
                  body { font-family: Arial, sans-serif; padding: 20px; line-height: 1.6; }
                  pre { white-space: pre-wrap; word-wrap: break-word; }
                </style>
              </head>
              <body>
                <h2>${row.originalName}</h2>
                <hr>
                <pre>${text}</pre>
              </body>
            </html>
          `)
          previewWindow.document.close()
          return
        }
      } catch (fetchError) {
        console.log('直接显示内容失败，尝试其他方式:', fetchError)
      }
    }

    // 使用原来的预览方法
    await fileApi.previewFile(row.id)

  } catch (error) {
    console.error('预览失败:', error)

    // 显示更详细的错误信息
    if (error.message.includes('404') || error.message.includes('不存在')) {
      ElMessage.error('文件不存在或已被删除')
    } else if (error.message.includes('403') || error.message.includes('权限')) {
      ElMessage.error('没有权限预览此文件')
    } else if (error.message.includes('不支持')) {
      ElMessage.error('该文件类型不支持预览')
    } else {
      ElMessage.error('预览失败: ' + (error.message || '未知错误'))
    }
  } finally {
    row.previewing = false
  }
}

const handleEdit = (row) => {
  editForm.id = row.id
  editForm.originalName = row.originalName
  editForm.status = row.status
  editForm.tags = row.tags || ''
  editForm.description = row.description || ''
  editDialogVisible.value = true
}

const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm(
        `确定要删除文件 "${row.originalName}" 吗？`,
        '确认删除',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning',
        }
    )

    const result = await fileApi.deleteFile(row.id)
    console.log('删除结果:', result)

    // 修复：兼容两种返回格式
    // 1. 直接返回 true（从响应拦截器提取的 data 字段）
    // 2. 返回完整的 Result 对象 {code: 200, data: true, ...}
    if (result === true || (result && (result.code === 200 || result.success === true))) {
      ElMessage.success('删除成功')
      // 重新获取数据
      await refreshData()
    } else {
      // 处理错误信息
      const errorMsg = result?.message || result?.msg || '删除失败'
      ElMessage.error(errorMsg)
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除失败:', error)
      ElMessage.error('删除失败: ' + (error.message || '未知错误'))
    }
  }
}

const canDelete = (row) => {
  // 从localStorage获取当前用户信息
  try {
    const userInfoStr = localStorage.getItem('user_info')
    if (userInfoStr) {
      const userInfo = JSON.parse(userInfoStr)
      // 只有上传者可以删除
      return row.uploadUserId === userInfo.id
    }
  } catch (e) {
    console.error('解析用户信息失败:', e)
  }
  return false
}

const handleManualUpload = async (file) => {
  console.log('=== 手动上传方法 ===')
  console.log('文件:', file)

  if (!file) {
    ElMessage.warning('没有找到文件数据')
    return
  }

  try {
    // 创建 FormData
    const formData = new FormData()
    formData.append('file', file)
    formData.append('status', uploadForm.status.toString())

    // 可选参数
    if (uploadForm.tags) {
      formData.append('tags', uploadForm.tags)
    }
    if (uploadForm.description) {
      formData.append('description', uploadForm.description)
    }

    console.log('FormData 内容:')
    for (let [key, value] of formData.entries()) {
      console.log(`${key}:`, value)
    }

    // 显示上传中提示
    ElMessage.info('文件上传中...')

    // 调用上传接口
    const response = await fileApi.uploadFile(formData)
    console.log('上传完整响应:', response)

    // 修复：更灵活的成功判断逻辑
    let success = false
    let errorMsg = ''

    if (response) {
      // 情况1: response本身就是文件对象（有id字段）
      if (response.id) {
        success = true
        console.log('成功：response包含文件对象')
      }
      // 情况2: response有code且为200
      else if (response.code === 200) {
        success = true
        console.log('成功：response.code === 200')
      }
      // 情况3: response有data且data有id
      else if (response.data && response.data.id) {
        success = true
        console.log('成功：response.data包含文件对象')
      }
      // 情况4: response是Result格式
      else if (response.success === true) {
        success = true
        console.log('成功：response.success === true')
      }
      // 获取错误消息
      else if (response.message) {
        errorMsg = response.message
      } else if (response.msg) {
        errorMsg = response.msg
      }
    }

    if (success) {
      ElMessage.success('文件上传成功')

      // 刷新数据
      await refreshData()

      // 关闭对话框
      uploadDialogVisible.value = false

      // 清空文件列表
      if (uploadRef.value) {
        uploadRef.value.clearFiles()
      }
    } else {
      const finalErrorMsg = errorMsg || '上传失败，未知错误'
      ElMessage.error(`上传失败: ${finalErrorMsg}`)
    }
  } catch (error) {
    console.error('手动上传失败:', error)
    const errorMessage = error.message || error.response?.data?.message || '未知错误'
    ElMessage.error(`上传失败: ${errorMessage}`)
  }
}

const beforeUpload = (rawFile) => {
  console.log('=== beforeUpload 被调用 ===')
  console.log('原始文件对象:', rawFile)
  console.log('文件名:', rawFile.name)
  console.log('文件大小:', rawFile.size)
  console.log('文件类型:', rawFile.type)

  // 检查文件大小 (10MB)
  const maxSize = 10 * 1024 * 1024
  if (rawFile.size > maxSize) {
    ElMessage.error('文件大小不能超过10MB')
    return false
  }

  return true
}

const submitUpload = () => {
  console.log('=== submitUpload 开始 ===')
  console.log('uploadRef.value:', uploadRef.value)

  // 尝试不同的属性名来获取文件列表
  const possibleKeys = [
    'uploadFiles',
    'fileList',
    'files',
    '_uploadFiles',
    'uploadRefs',
    'uploadList'
  ]

  let fileList = []
  let foundKey = ''

  // 尝试查找包含文件的属性
  for (const key of possibleKeys) {
    if (uploadRef.value[key] && Array.isArray(uploadRef.value[key])) {
      console.log(`找到属性 ${key}:`, uploadRef.value[key])
      fileList = uploadRef.value[key]
      foundKey = key
      break
    }
  }

  // 如果没找到，尝试从 DOM 获取
  if (fileList.length === 0) {
    console.log('尝试从DOM获取文件...')
    const fileInput = document.querySelector('.el-upload input[type="file"]')
    if (fileInput && fileInput.files && fileInput.files.length > 0) {
      console.log('从DOM获取到文件:', fileInput.files)
      // 使用手动上传方式
      handleManualUpload(fileInput.files[0])
      return
    }
  }

  console.log('最终文件列表:', fileList)
  console.log('使用属性名:', foundKey)

  if (fileList.length === 0) {
    ElMessage.warning('请选择要上传的文件')
    return
  }

  // 检查文件状态
  const readyFiles = fileList.filter(file => {
    // Element Plus 文件状态：'ready', 'uploading', 'success', 'fail'
    return file.status === 'ready' || file.status === undefined
  })

  console.log('准备上传的文件:', readyFiles)

  if (readyFiles.length === 0) {
    ElMessage.warning('没有可上传的文件')
    return
  }

  // 更新上传参数
  uploadData.status = uploadForm.status
  uploadData.tags = uploadForm.tags
  uploadData.description = uploadForm.description

  console.log('上传参数:', uploadData)

  try {
    // 尝试触发上传
    if (uploadRef.value && uploadRef.value.submit) {
      uploadRef.value.submit()
      console.log('已调用 submit() 方法')
    } else {
      // 如果 submit 方法不存在，尝试手动上传
      handleManualUpload(readyFiles[0].raw)
    }
  } catch (error) {
    console.error('submit() 方法调用失败:', error)
    // 如果 submit 失败，尝试手动上传
    handleManualUpload(readyFiles[0].raw)
  }
}

const handleUploadSuccess = (response, file) => {
  console.log('上传成功响应:', response)
  console.log('文件信息:', file)

  // 修复：更灵活的成功判断逻辑
  let success = false

  if (response) {
    // 情况1: response本身就是文件对象（有id字段）
    if (response.id) {
      success = true
      console.log('成功：response包含文件对象')
    }
    // 情况2: response有code且为200
    else if (response.code === 200) {
      success = true
      console.log('成功：response.code === 200')
    }
    // 情况3: response有data且data有id
    else if (response.data && response.data.id) {
      success = true
      console.log('成功：response.data包含文件对象')
    }
    // 情况4: response是Result格式
    else if (response.success === true) {
      success = true
      console.log('成功：response.success === true')
    }
  }

  if (success) {
    ElMessage.success(`${file.name} 上传成功`)
    // 刷新列表
    refreshData()
    // 关闭对话框
    uploadDialogVisible.value = false
  } else {
    const errorMsg = response?.message || response?.msg || '上传失败'
    ElMessage.error(`${file.name} 上传失败: ${errorMsg}`)
  }
}

const handleUploadError = (error, file) => {
  console.error('上传失败:', error)
  ElMessage.error(`${file.name} 上传失败: ${error.message || '未知错误'}`)
}

const handleUploadProgress = (event, file) => {
  console.log('上传进度:', event.percent)
}

const submitEdit = async () => {
  try {
    editing.value = true
    const result = await fileApi.updateFile(editForm.id, {
      status: editForm.status,
      tags: editForm.tags,
      description: editForm.description
    })

    // 修复：兼容两种返回格式
    // 1. 直接返回 true（从响应拦截器提取的 data 字段）
    // 2. 返回完整的 Result 对象 {code: 200, data: true, ...}
    if (result === true || (result && (result.code === 200 || result.success === true))) {
      ElMessage.success('修改成功')
      editDialogVisible.value = false
      // 刷新列表
      fetchFileList()
    } else {
      // 处理错误信息
      const errorMsg = result?.message || result?.msg || '修改失败'
      ElMessage.error(errorMsg)
    }
  } catch (error) {
    console.error('修改失败:', error)
    ElMessage.error('修改失败: ' + (error.message || '未知错误'))
  } finally {
    editing.value = false
  }
}

const checkUploadPath = async () => {
  try {
    const response = await fileApi.checkUploadPath()
    console.log('上传路径检查结果:', response)
    // 移除成功提示，只在出错时显示提示
  } catch (error) {
    console.error('检查上传路径失败:', error)
    ElMessage.error('检查上传路径失败')
  }
}

const handleFileChange = (file, fileList) => {
  console.log('=== handleFileChange ===')
  console.log('当前选择的文件:', file)
  console.log('文件状态:', file.status)
  console.log('是否有raw:', !!file.raw)
  console.log('整个文件列表:', fileList)
}
// 生命周期
onMounted(() => {
  console.log('文件管理页面已加载')
  refreshData()
  // 检查上传路径
  checkUploadPath()
})

// 添加检查文件位置的方法
const checkFileLocation = async (fileId) => {
  try {
    const response = await fileApi.checkFileLocation(fileId)
    console.log('文件位置检查结果:', response)

    // 显示详细信息
    let message = `文件ID: ${fileId}\n`
    if (response && response.data) {
      const data = response.data
      message += `文件名: ${data.originalName || '未知'}\n`
      message += `数据库路径: ${data.dbFilePath || '未设置'}\n`
      message += `是否存在: ${data.anyFileExists ? '是' : '否'}\n`

      if (data.possiblePaths && data.possiblePaths.length > 0) {
        message += '\n尝试的路径:\n'
        data.possiblePaths.forEach((path, index) => {
          message += `${index + 1}. ${path}: ${data.existsList[index] ? '存在' : '不存在'}\n`
          message += `   绝对路径: ${data.absolutePaths[index]}\n`
        })
      }
    }

    ElMessageBox.alert(message, '文件位置检查', {
      confirmButtonText: '确定',
      customClass: 'file-check-dialog',
      closeOnClickModal: true
    })
  } catch (error) {
    console.error('检查文件位置失败:', error)
    ElMessage.error('检查文件位置失败: ' + (error.message || '未知错误'))
  }
}
const testFileUpload = async () => {
  try {
    // 创建一个简单的测试文件
    const testContent = '这是一个测试文件\n创建时间: ' + new Date().toLocaleString()
    const blob = new Blob([testContent], { type: 'text/plain' })
    const testFile = new File([blob], 'test-file.txt', { type: 'text/plain' })

    console.log('测试文件:', testFile)

    const formData = new FormData()
    formData.append('file', testFile)
    formData.append('status', '2')
    formData.append('description', '测试文件上传')

    console.log('开始测试上传...')
    const response = await fileApi.uploadFile(formData)
    console.log('测试上传响应:', response)

    if (response && response.id) {
      ElMessage.success('测试上传成功！文件ID: ' + response.id)
      await refreshData()
    } else {
      ElMessage.error('测试上传失败: ' + (response?.message || '未知错误'))
    }
  } catch (error) {
    console.error('测试上传失败:', error)
    ElMessage.error('测试上传失败: ' + (error.message || '未知错误'))
  }
}

const directPreview = async (row) => {
  try {
    const token = localStorage.getItem('hr_token') || localStorage.getItem('token')
    console.log('Token:', token ? '存在' : '不存在')

    // 使用原生 fetch 来预览
    const response = await fetch(`/api/file/preview/${row.id}`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })

    console.log('预览响应状态:', response.status)
    console.log('预览响应头:', response.headers)

    if (response.ok) {
      const blob = await response.blob()
      console.log('Blob 大小:', blob.size, '类型:', blob.type)

      const url = window.URL.createObjectURL(blob)
      window.open(url, '_blank')

      // 清理
      setTimeout(() => {
        window.URL.revokeObjectURL(url)
      }, 1000)
    } else {
      const text = await response.text()
      console.error('预览失败，错误信息:', text)
      ElMessage.error('预览失败: ' + text)
    }
  } catch (error) {
    console.error('直接预览失败:', error)
    ElMessage.error('直接预览失败: ' + error.message)
  }
}
</script>

<style scoped>
.file-management {
  padding: 20px;
}

.file-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.file-header h2 {
  margin: 0;
  color: #303133;
  font-size: 24px;
  font-weight: 600;
}

.stat-item {
  display: flex;
  align-items: center;
}

.stat-icon {
  width: 50px;
  height: 50px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 15px;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  line-height: 1;
  margin-bottom: 5px;
}

.stat-label {
  font-size: 14px;
  color: #909399;
}

.filter-container {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.file-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.file-icon {
  flex-shrink: 0;
}

.file-details {
  flex: 1;
  min-width: 0;
}

.file-name {
  font-weight: 500;
  color: #303133;
  cursor: pointer;
  transition: color 0.3s;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.file-name:hover {
  color: #409EFF;
}

.file-meta {
  margin-top: 4px;
  font-size: 12px;
  color: #909399;
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.file-size, .file-type {
  padding-right: 8px;
  border-right: 1px solid #e4e7ed;
}

.file-stats {
  font-size: 12px;
  color: #909399;
  display: flex;
  align-items: center;
}

.file-stats .el-icon {
  margin-right: 4px;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.upload-demo {
  width: 100%;
}

.upload-options {
  border-top: 1px solid #e4e7ed;
  padding-top: 20px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .filter-container {
    flex-direction: column;
    align-items: stretch;
  }

  .filter-container .el-input,
  .filter-container .el-select,
  .filter-container .el-button {
    width: 100%;
    margin-right: 0 !important;
    margin-bottom: 10px;
  }

  .file-info {
    flex-direction: column;
    align-items: flex-start;
  }

  .file-icon {
    margin-bottom: 8px;
  }

  .file-check-dialog {
    max-width: 800px;
  }

  .file-check-dialog .el-message-box__message {
    white-space: pre-wrap;
    font-family: monospace;
    font-size: 12px;
    line-height: 1.5;
    max-height: 500px;
    overflow-y: auto;
  }
}
</style>