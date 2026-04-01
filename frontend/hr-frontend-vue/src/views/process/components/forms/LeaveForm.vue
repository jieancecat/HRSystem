<template>
  <div>
    <el-form-item label="请假类型" prop="leaveType" required>
      <el-select v-model="modelValue.leaveType" placeholder="请选择请假类型" style="width: 100%;">
        <el-option label="年假" value="annual" />
        <el-option label="事假" value="affair" />
        <el-option label="病假" value="sick" />
        <el-option label="婚假" value="marriage" />
        <el-option label="产假" value="maternity" />
        <el-option label="陪产假" value="paternity" />
        <el-option label="调休假" value="compensatory" />
      </el-select>
    </el-form-item>

    <el-form-item label="请假时间" required>
      <el-date-picker
          v-model="modelValue.dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="YYYY-MM-DD"
          style="width: 100%;"
          @change="calculateDays"
      />
    </el-form-item>

    <el-form-item label="请假天数" prop="days">
      <el-input-number v-model="modelValue.days" :min="0.5" :step="0.5" />
      <span style="margin-left: 10px; color: #909399; font-size: 12px;">
        可用年假: 10天，已用: 3天
      </span>
    </el-form-item>

    <el-form-item label="请假事由" prop="reason" required>
      <el-input
          v-model="modelValue.reason"
          type="textarea"
          :rows="3"
          placeholder="请详细说明请假原因"
          maxlength="500"
          show-word-limit
      />
    </el-form-item>

    <el-form-item label="紧急联系人" v-if="modelValue.leaveType === 'sick'">
      <el-input
          v-model="modelValue.emergencyContact"
          placeholder="请输入紧急联系人及电话"
          style="width: 100%;"
      />
    </el-form-item>

    <el-form-item label="证明材料" v-if="modelValue.leaveType === 'sick'">
      <el-upload
          action="/api/upload"
          :headers="{ Authorization: `Bearer ${localStorage.getItem('token')}` }"
          :on-success="handleUploadSuccess"
          :file-list="modelValue.files"
      >
        <el-button type="primary">上传病假证明</el-button>
        <template #tip>
          <div class="el-upload__tip">请上传医生证明或病历照片</div>
        </template>
      </el-upload>
    </el-form-item>
  </div>
</template>

<script setup>
import { defineProps, defineEmits, computed } from 'vue'
import { ElMessage } from 'element-plus'

const props = defineProps({
  modelValue: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['update:modelValue'])

const formData = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

const calculateDays = (dates) => {
  if (dates && dates.length === 2) {
    const [start, end] = dates
    const startDate = new Date(start)
    const endDate = new Date(end)
    const diffTime = Math.abs(endDate - startDate)
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1
    formData.value.days = diffDays
  }
}

const handleUploadSuccess = (response, file) => {
  if (!formData.value.files) {
    formData.value.files = []
  }
  formData.value.files.push({
    name: file.name,
    url: response.url
  })
  ElMessage.success('文件上传成功')
}
</script>