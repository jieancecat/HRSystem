<template>
  <div class="announcement-container">
    <div class="page-header">
      <div class="header-left">
        <h2>公司公告</h2>
        <p class="page-subtitle">查看公司最新通知和公告信息</p>
      </div>
      <el-button 
        v-if="canPublish"
        type="primary" 
        size="small" 
        class="publish-btn"
        @click="showPublishDialog = true"
      >
        <el-icon><Plus /></el-icon> 发布公告
      </el-button>
    </div>

    <div class="announcement-list">
      <div 
        v-for="announcement in announcements" 
        :key="announcement.id" 
        class="announcement-card"
        :class="announcement.type"
      >
        <div class="card-header">
          <div class="badge-wrapper">
            <span class="badge" :class="announcement.type">
              {{ announcement.type === 'warning' ? '紧急' : announcement.type === 'important' ? '重要' : '普通' }}
            </span>
          </div>
          <span class="publish-time">{{ announcement.time }}</span>
          <el-button 
            v-if="canPublish"
            type="danger" 
            size="small" 
            icon="Delete"
            class="delete-btn"
            @click="handleDelete(announcement.id)"
          >
            删除
          </el-button>
        </div>
        <h3 class="card-title">{{ announcement.title }}</h3>
        <div class="card-content" v-html="announcement.content"></div>
      </div>
    </div>

    <div v-if="announcements.length === 0" class="empty-state">
      <el-icon :size="64" color="#ccc"><Document /></el-icon>
      <p>暂无公告</p>
    </div>

    <!-- 发布公告弹窗 -->
    <el-dialog 
      title="发布公告" 
      v-model="showPublishDialog" 
      width="600px"
      @close="resetForm"
    >
      <el-form :model="publishForm" label-width="100px">
        <el-form-item label="公告标题" prop="title" required>
          <el-input v-model="publishForm.title" placeholder="请输入公告标题" size="large" />
        </el-form-item>
        <el-form-item label="紧急程度" prop="priority">
          <el-select v-model="publishForm.priority" placeholder="请选择紧急程度" size="large">
            <el-option label="普通" :value="1" />
            <el-option label="重要" :value="2" />
            <el-option label="紧急" :value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="公告内容" prop="content" required>
          <textarea 
            v-model="publishForm.content" 
            placeholder="请输入公告内容" 
            rows="8"
            class="form-textarea"
          />
        </el-form-item>
        <el-form-item label="有效期">
          <el-date-picker 
            v-model="publishForm.expireTime" 
            type="date" 
            placeholder="选择有效期（可选）" 
            size="large"
          />
        </el-form-item>
        <el-form-item label="置顶显示">
          <el-switch v-model="publishForm.top" active-text="是" inactive-text="否" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showPublishDialog = false">取消</el-button>
        <el-button type="primary" @click="handlePublish">发布公告</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, reactive, computed } from 'vue'
import { Document, Plus } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/userStore'
import request from '@/utils/request'

const userStore = useUserStore()

const announcements = ref([])
const showPublishDialog = ref(false)

const canPublish = computed(() => {
  const roles = userStore.roles || []
  return roles.some(r => r.roleKey === 'admin' || r.roleKey === 'manager')
})

const publishForm = reactive({
  title: '',
  content: '',
  priority: 1,
  expireTime: '',
  top: false
})

const getAnnouncementType = (priority) => {
  switch (priority) {
    case 3: return 'warning'
    case 2: return 'important'
    default: return 'normal'
  }
}

const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

const loadAnnouncements = async () => {
  try {
    const response = await request.get('/notice/list')
    if (response && response.list) {
      announcements.value = response.list.map(item => ({
        id: item.id,
        title: item.title,
        content: item.content || '暂无内容',
        type: getAnnouncementType(item.priority),
        time: formatDate(item.publishTime)
      }))
    }
  } catch (error) {
    console.error('获取公告列表失败:', error)
  }
}

const resetForm = () => {
  publishForm.title = ''
  publishForm.content = ''
  publishForm.priority = 1
  publishForm.expireTime = ''
  publishForm.top = false
}

const handlePublish = async () => {
  if (!publishForm.title || !publishForm.content) {
    ElMessage.warning('请填写完整的公告信息')
    return
  }

  try {
    await request.post('/notice/publish', {
      title: publishForm.title,
      content: publishForm.content,
      priority: publishForm.priority,
      expireTime: publishForm.expireTime,
      top: publishForm.top
    })
    ElMessage.success('公告发布成功')
    showPublishDialog.value = false
    resetForm()
    loadAnnouncements()
  } catch (error) {
    console.error('发布公告失败:', error)
    ElMessage.error('发布公告失败')
  }
}

const handleDelete = async (id) => {
  if (!confirm('确定要删除这条公告吗？')) {
    return
  }

  try {
    const response = await request.delete(`/notice/${id}`)
    console.log('删除公告响应:', response)
    ElMessage.success('公告删除成功')
    loadAnnouncements()
  } catch (error) {
    console.error('删除公告失败:', error)
    ElMessage.error('删除公告失败')
  }
}

onMounted(() => {
  loadAnnouncements()
})
</script>

<style scoped>
.announcement-container {
  padding: 24px;
  min-height: 100%;
  background: #f5f7fa;
}

.form-textarea {
  width: 100%;
  min-height: 200px;
  padding: 12px 14px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  font-size: 14px;
  line-height: 1.5;
  color: #606266;
  background-color: #fff;
  resize: vertical;
  box-sizing: border-box;
}

.form-textarea:focus {
  outline: none;
  border-color: #409eff;
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.2);
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 24px;
}

.header-left {
  flex: 1;
}

.page-header h2 {
  margin: 0;
  font-size: 24px;
  color: #1a1a2e;
  font-weight: 600;
}

.page-subtitle {
  margin: 8px 0 0;
  color: #6b7280;
  font-size: 14px;
}

.publish-btn {
  flex-shrink: 0;
}

.announcement-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.announcement-card {
  background: #fff;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  border-left: 4px solid transparent;
  transition: all 0.3s ease;
}

.announcement-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
}

.announcement-card.warning {
  border-left-color: #f59e0b;
}

.announcement-card.important {
  border-left-color: #fc8181;
}

.announcement-card.normal {
  border-left-color: #667eea;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.badge {
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;
}

.badge.warning {
  background: #fffbeb;
  color: #f59e0b;
}

.badge.important {
  background: #fff5f5;
  color: #fc8181;
}

.badge.normal {
  background: #eef2ff;
  color: #667eea;
}

.publish-time {
  font-size: 13px;
  color: #9ca3af;
}

.delete-btn {
  margin-left: 12px;
}

.card-title {
  margin: 0 0 12px;
  font-size: 18px;
  color: #1f2937;
  font-weight: 600;
}

.card-content {
  margin: 0;
  font-size: 14px;
  color: #4b5563;
  line-height: 1.8;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 0;
  color: #9ca3af;
}

.empty-state p {
  margin: 16px 0 0;
  font-size: 14px;
}
</style>