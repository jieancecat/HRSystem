<template>
  <el-card class="notice-panel">
    <template #header>
      <div class="panel-header">
        <div class="header-left">
          <h3><i class="el-icon-megaphone"></i> 最新公告</h3>
          <el-tag v-if="unreadCount > 0" type="danger" size="small">
            {{ unreadCount }}条未读
          </el-tag>
        </div>
        <el-button
            v-if="hasPublishPermission"
            type="primary"
            size="small"
            @click="handlePublish"
        >
          <i class="el-icon-plus"></i> 发布公告
        </el-button>
      </div>
    </template>

    <!-- 公告列表 -->
    <div class="notice-list" v-loading="loading">
      <div v-if="noticeList.length === 0" class="empty-state">
        <i class="el-icon-document"></i>
        <p>暂无公告</p>
      </div>

      <div
          v-for="notice in noticeList"
          :key="notice.id"
          class="notice-item"
          :class="{ 'unread': !notice.hasRead, 'important': notice.priority > 1 }"
          @click="handleViewNotice(notice)"
      >
        <div class="notice-icon">
          <i v-if="notice.priority === 3" class="el-icon-warning-outline urgent-icon"></i>
          <i v-else-if="notice.priority === 2" class="el-icon-info important-icon"></i>
          <i v-else class="el-icon-document normal-icon"></i>
        </div>
        <div class="notice-content">
          <div class="notice-title">
            <span class="title-text">{{ notice.title }}</span>
            <span class="notice-meta">
              <el-tag
                  v-if="notice.priority === 3"
                  size="mini"
                  type="danger"
              >紧急</el-tag>
              <el-tag
                  v-else-if="notice.priority === 2"
                  size="mini"
                  type="warning"
              >重要</el-tag>
              <span class="publish-time">{{ formatTime(notice.publishTime) }}</span>
              <span class="publisher">{{ notice.publisherName }}</span>
              <span class="read-count">
                <i class="el-icon-view"></i> {{ notice.readCount }}
              </span>
            </span>
          </div>
          <div class="notice-summary">
            {{ truncateText(notice.content, 80) }}
          </div>
        </div>
        <div class="notice-actions">
          <el-button
              v-if="!notice.hasRead"
              type="text"
              size="small"
              @click.stop="markAsRead(notice)"
          >
            标记已读
          </el-button>
        </div>
      </div>
    </div>

    <!-- 查看全部 -->
    <div class="panel-footer">
      <el-button type="text" @click="goToNoticeCenter">
        查看全部公告 <i class="el-icon-arrow-right"></i>
      </el-button>
    </div>

    <!-- 公告详情对话框 -->
    <el-dialog
        v-model="detailDialog.visible"
        :title="detailDialog.title"
        width="800px"
        top="5vh"
    >
      <NoticeDetail
          v-if="detailDialog.visible"
          :notice-id="detailDialog.id"
          @close="detailDialog.visible = false"
      />
    </el-dialog>
  </el-card>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import NoticeDetail from './NoticeDetail.vue'
import request from '@/utils/request'
import { formatRelativeTime } from '@/utils/date'

const router = useRouter()

// 数据
const loading = ref(false)
const noticeList = ref([])
const unreadCount = ref(0)
const hasPublishPermission = ref(true) // 根据用户权限判断

// 对话框
const detailDialog = reactive({
  visible: false,
  id: null,
  title: ''
})

// 加载最新公告
const loadLatestNotices = async () => {
  loading.value = true
  try {
    const data = await request.get('/notice/latest')
    noticeList.value = data.list || []
    unreadCount.value = data.unreadCount || 0
  } catch (error) {
    console.error('加载公告失败:', error)
  } finally {
    loading.value = false
  }
}

// 工具函数
const formatTime = (timeStr) => {
  return formatRelativeTime(timeStr)
}

const truncateText = (html, length) => {
  const text = html.replace(/<[^>]+>/g, '').trim()
  return text.length > length ? text.substring(0, length) + '...' : text
}

// 交互处理
const handleViewNotice = (notice) => {
  detailDialog.id = notice.id
  detailDialog.title = notice.title
  detailDialog.visible = true

  // 如果未读，标记为已读
  if (!notice.hasRead) {
    markAsRead(notice)
  }
}

const markAsRead = async (notice) => {
  try {
    await request.put(`/notice/read/${notice.id}`)
    notice.hasRead = true
    unreadCount.value = Math.max(0, unreadCount.value - 1)
  } catch (error) {
    console.error('标记已读失败:', error)
  }
}

const handlePublish = () => {
  router.push('/main/announcement')
}

const goToNoticeCenter = () => {
  router.push('/main/announcement')
}

// 生命周期
onMounted(() => {
  loadLatestNotices()
})
</script>

<style scoped>
.notice-panel {
  height: 100%;
}
.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}
.notice-list {
  min-height: 300px;
}
.empty-state {
  text-align: center;
  padding: 60px 0;
  color: #909399;
}
.empty-state i {
  font-size: 48px;
  margin-bottom: 16px;
  opacity: 0.5;
}
.notice-item {
  display: flex;
  padding: 16px 0;
  border-bottom: 1px solid #ebeef5;
  cursor: pointer;
  transition: background-color 0.2s;
}
.notice-item:hover {
  background-color: #f5f7fa;
}
.notice-item.unread {
  background-color: #f0f9ff;
  border-left: 3px solid #409eff;
}
.notice-item.important {
  background-color: #fff7e6;
}
.notice-icon {
  display: flex;
  align-items: flex-start;
  padding: 0 16px;
}
.urgent-icon {
  color: #f56c6c;
  font-size: 20px;
}
.important-icon {
  color: #e6a23c;
  font-size: 20px;
}
.normal-icon {
  color: #909399;
  font-size: 20px;
}
.notice-content {
  flex: 1;
  min-width: 0;
}
.notice-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}
.title-text {
  font-weight: 600;
  color: #303133;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.notice-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
  font-size: 12px;
  color: #909399;
}
.notice-summary {
  font-size: 14px;
  color: #606266;
  line-height: 1.6;
}
.notice-actions {
  display: flex;
  align-items: center;
  padding: 0 16px;
}
.panel-footer {
  text-align: center;
  padding-top: 16px;
  border-top: 1px solid #ebeef5;
}
</style>