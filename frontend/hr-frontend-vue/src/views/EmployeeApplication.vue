<template>
  <div class="application-container">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <h2>📄 提交申请</h2>
          <el-button type="primary" @click="goToList">我的申请记录</el-button>
        </div>
      </template>

      <el-form ref="formRef" :model="form" :rules="rules" label-width="120px">
        <!-- 申请类型 -->
        <el-form-item label="申请类型" prop="type">
          <el-select v-model="form.type" placeholder="请选择申请类型" style="width: 100%">
            <el-option label="请假申请" :value="1" />
            <el-option label="费用报销" :value="2" />
            <el-option label="物品采购" :value="3" />
            <el-option label="通用申请" :value="4" />
          </el-select>
        </el-form-item>

        <!-- 申请标题 -->
        <el-form-item label="申请标题" prop="title">
          <el-input
              v-model="form.title"
              placeholder="请输入明确的申请标题，如：2024年第一季度项目奖金申请"
              maxlength="100"
              show-word-limit
          />
        </el-form-item>

        <!-- 详细内容 (富文本编辑器) -->
        <el-form-item label="申请详情" prop="content">
          <div style="border: 1px solid #dcdfe6; border-radius: 4px;">
            <Toolbar
                style="border-bottom: 1px solid #dcdfe6"
                :editor="editorRef"
                :mode="'default'"
            />
            <Editor
                style="height: 300px; overflow-y: hidden"
                v-model="form.content"
                :mode="'default'"
                @onCreated="handleEditorCreated"
            />
          </div>
        </el-form-item>

        <!-- 附件上传 -->
        <el-form-item label="相关附件">
          <el-upload
              class="upload-demo"
              action="/api/upload"
              :on-success="handleUploadSuccess"
              :before-upload="beforeUpload"
              :limit="3"
              :on-exceed="handleExceed"
              :file-list="fileList"
          >
            <el-button type="primary">点击上传附件</el-button>
            <template #tip>
              <div class="el-upload__tip">
                支持上传不超过 10MB 的 PDF、Word、Excel、图片文件
              </div>
            </template>
          </el-upload>
        </el-form-item>

        <!-- 提交按钮 -->
        <el-form-item>
          <el-button type="primary" :loading="submitting" @click="submitForm">
            {{ submitting ? '提交中...' : '提交申请' }}
          </el-button>
          <el-button @click="resetForm">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onBeforeUnmount } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import '@wangeditor/editor/dist/css/style.css'
import { Editor, Toolbar } from '@wangeditor/editor-for-vue'
import request from '@/utils/request'

// 表单数据
const form = reactive({
  type: '',
  title: '',
  content: '<p>请在此详细描述您的申请事由、具体需求及相关说明...</p>',
  attachment: ''
})

// 表单验证规则
const rules = {
  type: [{ required: true, message: '请选择申请类型', trigger: 'change' }],
  title: [
    { required: true, message: '请输入申请标题', trigger: 'blur' },
    { min: 5, max: 100, message: '长度在 5 到 100 个字符', trigger: 'blur' }
  ],
  content: [
    { required: true, message: '请输入申请详情', trigger: 'blur' },
    { validator: (rule, value, callback) => {
        const text = value.replace(/<[^>]+>/g, '').trim()
        if (text.length < 10) {
          callback(new Error('申请详情至少10个字符'))
        } else {
          callback()
        }
      }, trigger: 'blur' }
  ]
}

// 富文本编辑器
const editorRef = ref()
const handleEditorCreated = (editor) => {
  editorRef.value = editor
}
onBeforeUnmount(() => {
  const editor = editorRef.value
  if (editor == null) return
  editor.destroy()
})

// 附件上传
const fileList = ref([])
const handleUploadSuccess = (response, file) => {
  form.attachment = response.data.url
  ElMessage.success(`附件 ${file.name} 上传成功`)
}
const beforeUpload = (file) => {
  const isLt10M = file.size / 1024 / 1024 < 10
  if (!isLt10M) {
    ElMessage.error('文件大小不能超过 10MB!')
    return false
  }
  return true
}
const handleExceed = () => {
  ElMessage.warning('最多只能上传 3 个文件')
}

// 表单提交
const formRef = ref()
const submitting = ref(false)
const submitForm = async () => {
  if (!formRef.value) return

  try {
    await formRef.value.validate()

    submitting.value = true
    await request.post('/application/submit', form)

    ElMessage.success('申请提交成功！已发送至审批流程')
    resetForm()
  } catch (error) {
    console.error('提交失败:', error)
  } finally {
    submitting.value = false
  }
}

const resetForm = () => {
  formRef.value?.resetFields()
  fileList.value = []
  form.content = '<p>请在此详细描述您的申请事由、具体需求及相关说明...</p>'
}

const goToList = () => {
  // 路由跳转到我的申请列表页
  // router.push('/application/my-list')
}
</script>

<style scoped>
.application-container {
  padding: 20px;
  max-width: 1000px;
  margin: 0 auto;
}
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.upload-demo {
  width: 100%;
}
</style>