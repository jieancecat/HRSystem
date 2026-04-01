<template>
  <div>
    <el-form-item label="加班日期" prop="date" required>
      <el-date-picker
          v-model="formData.date"
          type="date"
          placeholder="选择加班日期"
          value-format="YYYY-MM-DD"
          style="width: 100%;"
      />
    </el-form-item>

    <el-form-item label="加班时间" required>
      <el-time-picker
          v-model="formData.timeRange"
          is-range
          range-separator="至"
          start-placeholder="开始时间"
          end-placeholder="结束时间"
          format="HH:mm"
          style="width: 100%;"
      />
    </el-form-item>

    <el-form-item label="加班时长" prop="hours">
      <el-input-number
          v-model="formData.hours"
          :min="0.5"
          :step="0.5"
          style="width: 100%;"
      >
        <template #append>小时</template>
      </el-input-number>
    </el-form-item>

    <el-form-item label="加班类型" prop="overtimeType" required>
      <el-select v-model="formData.overtimeType" placeholder="请选择加班类型" style="width: 100%;">
        <el-option label="工作日加班" value="weekday" />
        <el-option label="周末加班" value="weekend" />
        <el-option label="节假日加班" value="holiday" />
        <el-option label="项目紧急加班" value="emergency" />
      </el-select>
    </el-form-item>

    <el-form-item label="加班事由" prop="reason" required>
      <el-input
          v-model="formData.reason"
          type="textarea"
          :rows="3"
          placeholder="请详细说明加班原因和工作内容"
          maxlength="500"
          show-word-limit
      />
    </el-form-item>

    <el-form-item label="工作成果">
      <el-input
          v-model="formData.achievement"
          type="textarea"
          :rows="2"
          placeholder="加班完成的工作成果"
          maxlength="200"
          show-word-limit
      />
    </el-form-item>

    <el-form-item label="补偿方式" prop="compensation">
      <el-radio-group v-model="formData.compensation">
        <el-radio label="调休">调休</el-radio>
        <el-radio label="加班费">加班费</el-radio>
      </el-radio-group>
    </el-form-item>

    <el-form-item label="相关项目" v-if="formData.overtimeType === 'emergency'">
      <el-input
          v-model="formData.project"
          placeholder="请输入相关项目名称"
          style="width: 100%;"
      />
    </el-form-item>

    <el-form-item label="证明人" v-if="formData.overtimeType === 'emergency'">
      <el-select
          v-model="formData.witnesses"
          multiple
          placeholder="请选择证明人"
          style="width: 100%;"
      >
        <el-option
            v-for="user in witnessList"
            :key="user.id"
            :label="`${user.name} (${user.dept})`"
            :value="user.id"
        />
      </el-select>
    </el-form-item>
  </div>
</template>

<script setup>
import { defineProps, defineEmits, computed, ref } from 'vue'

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

// 默认值
if (!formData.value.date) {
  formData.value.date = ''
}
if (!formData.value.timeRange) {
  formData.value.timeRange = []
}
if (!formData.value.hours) {
  formData.value.hours = 0
}
if (!formData.value.overtimeType) {
  formData.value.overtimeType = 'weekday'
}
if (!formData.value.reason) {
  formData.value.reason = ''
}
if (!formData.value.achievement) {
  formData.value.achievement = ''
}
if (!formData.value.compensation) {
  formData.value.compensation = '调休'
}
if (!formData.value.project) {
  formData.value.project = ''
}
if (!formData.value.witnesses) {
  formData.value.witnesses = []
}

// 模拟证明人列表
const witnessList = ref([
  { id: 1, name: '张经理', dept: '技术部' },
  { id: 2, name: '李主管', dept: '产品部' },
  { id: 3, name: '王组长', dept: '技术部' },
  { id: 4, name: '刘同事', dept: '技术部' }
])
</script>