<!-- NoPermissionView.vue -->
<template>
  <div class="no-permission-container">
    <div class="error-content">
      <div class="error-icon">
        <el-icon :size="100" color="#f56c6c">
          <Lock />
        </el-icon>
      </div>
      <h1 class="error-title">403 禁止访问</h1>
      <p class="error-desc">抱歉，您没有权限访问此页面</p>
      <div class="error-action">
        <el-button type="primary" @click="goBack">返回上一页</el-button>
        <el-button @click="goHome">返回首页</el-button>
      </div>
      <div v-if="requiredPermissions.length > 0" class="permission-info">
        <p class="info-title">所需权限：</p>
        <ul class="permission-list">
          <li v-for="permission in requiredPermissions" :key="permission">
            <el-tag size="small">{{ permission }}</el-tag>
          </li>
        </ul>
        <p class="info-tip">请联系管理员获取相应权限</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { Lock } from '@element-plus/icons-vue'
import { useRouter, useRoute } from 'vue-router'
import { computed } from 'vue'

const router = useRouter()
const route = useRoute()

const requiredPermissions = computed(() => {
  const permissions = route.query.requiredPermissions
  if (permissions) {
    return permissions.split(',')
  }
  return []
})

const goBack = () => {
  router.back()
}

const goHome = () => {
  router.push('/main/dashboard')
}
</script>

<style scoped>
.no-permission-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: calc(100vh - 60px);
  background-color: #f0f2f5;
}

.error-content {
  text-align: center;
  padding: 40px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  max-width: 600px;
}

.error-icon {
  margin-bottom: 24px;
}

.error-title {
  font-size: 24px;
  color: #303133;
  margin-bottom: 16px;
}

.error-desc {
  font-size: 14px;
  color: #606266;
  margin-bottom: 32px;
}

.error-action {
  display: flex;
  justify-content: center;
  gap: 16px;
  margin-bottom: 32px;
}

.permission-info {
  border-top: 1px solid #e4e7ed;
  padding-top: 24px;
}

.info-title {
  font-size: 14px;
  color: #909399;
  margin-bottom: 12px;
  text-align: left;
}

.permission-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: center;
  margin-bottom: 16px;
  padding: 0;
  list-style: none;
}

.info-tip {
  font-size: 12px;
  color: #c0c4cc;
  margin-top: 8px;
}
</style>