<template>
  <div>
    <el-form-item label="报销类型" prop="expenseType" required>
      <el-select v-model="modelValue.expenseType" placeholder="请选择报销类型" style="width: 100%;">
        <el-option label="差旅费" value="travel" />
        <el-option label="餐饮费" value="meal" />
        <el-option label="办公用品" value="office" />
        <el-option label="交通费" value="transport" />
        <el-option label="会议费" value="meeting" />
        <el-option label="招待费" value="entertainment" />
        <el-option label="其他" value="other" />
      </el-select>
    </el-form-item>

    <el-form-item label="报销金额" prop="amount" required>
      <el-input-number
          v-model="modelValue.amount"
          :min="0"
          :precision="2"
          :step="0.01"
          style="width: 100%;"
      >
        <template #prepend>¥</template>
      </el-input-number>
      <span style="margin-left: 10px; color: #909399; font-size: 12px;">
        本月已报销: ¥2,450.00
      </span>
    </el-form-item>

    <el-form-item label="报销事由" prop="reason" required>
      <el-input
          v-model="modelValue.reason"
          type="textarea"
          :rows="3"
          placeholder="请详细说明报销事由，包括时间、地点、人员、事项等"
          maxlength="500"
          show-word-limit
      />
    </el-form-item>

    <el-form-item label="费用明细" v-if="modelValue.expenseType === 'travel'">
      <div style="margin-bottom: 10px;">
        <el-button type="primary" size="small" @click="addExpenseItem">添加明细</el-button>
      </div>
      <div v-for="(item, index) in modelValue.items" :key="index" style="margin-bottom: 10px;">
        <el-row :gutter="10">
          <el-col :span="6">
            <el-input v-model="item.date" placeholder="日期" />
          </el-col>
          <el-col :span="6">
            <el-input v-model="item.type" placeholder="类型" />
          </el-col>
          <el-col :span="6">
            <el-input-number v-model="item.amount" :min="0" :precision="2" placeholder="金额" />
          </el-col>
          <el-col :span="5">
            <el-input v-model="item.note" placeholder="备注" />
          </el-col>
          <el-col :span="1">
            <el-button type="danger" size="small" @click="removeExpenseItem(index)">
              <el-icon><Close /></el-icon>
            </el-button>
          </el-col>
        </el-row>
      </div>
    </el-form-item>

    <el-form-item label="附件" required>
      <el-upload
          action="/api/upload"
          :headers="{ Authorization: `Bearer ${localStorage.getItem('token')}` }"
          multiple
          :on-success="handleUploadSuccess"
          :on-remove="handleRemove"
          :file-list="modelValue.files"
      >
        <el-button type="primary">上传附件</el-button>
        <template #tip>
          <div class="el-upload__tip">
            支持上传发票、收据等图片或PDF文件，单个文件不超过5MB
          </div>
        </template>
      </el-upload>
    </el-form-item>
  </div>
</template>

<script setup>
import { defineProps, defineEmits, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { Close } from '@element-plus/icons-vue'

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

const addExpenseItem = () => {
  if (!formData.value.items) {
    formData.value.items = []
  }
  formData.value.items.push({
    date: '',
    type: '',
    amount: 0,
    note: ''
  })
}

const removeExpenseItem = (index) => {
  formData.value.items.splice(index, 1)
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

const handleRemove = (file, fileList) => {
  formData.value.files = fileList
}
</script>