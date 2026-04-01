<template>
  <div>
    <el-form-item label="离职类型" prop="resignType" required>
      <el-select v-model="formData.resignType" placeholder="请选择离职类型" style="width: 100%;">
        <el-option label="主动离职" value="voluntary" />
        <el-option label="合同到期" value="contract" />
        <el-option label="协商离职" value="negotiated" />
        <el-option label="公司辞退" value="dismissed" />
        <el-option label="退休" value="retirement" />
      </el-select>
    </el-form-item>

    <el-form-item label="最后工作日" prop="lastWorkDate" required>
      <el-date-picker
          v-model="formData.lastWorkDate"
          type="date"
          placeholder="选择最后工作日"
          value-format="YYYY-MM-DD"
          style="width: 100%;"
      />
    </el-form-item>

    <el-form-item label="离职原因" prop="reason" required>
      <el-input
          v-model="formData.reason"
          type="textarea"
          :rows="3"
          placeholder="请详细说明离职原因"
          maxlength="500"
          show-word-limit
      />
    </el-form-item>

    <el-form-item label="是否交接" prop="handoverRequired">
      <el-radio-group v-model="formData.handoverRequired">
        <el-radio :label="true">需要</el-radio>
        <el-radio :label="false">不需要</el-radio>
      </el-radio-group>
    </el-form-item>

    <template v-if="formData.handoverRequired">
      <el-form-item label="交接人" prop="handoverUser" required>
        <el-select
            v-model="formData.handoverUser"
            placeholder="请选择交接人"
            style="width: 100%;"
        >
          <el-option
              v-for="user in handoverUserList"
              :key="user.id"
              :label="`${user.name} (${user.dept})`"
              :value="user.id"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="交接事项">
        <div class="handover-items">
          <div v-for="(item, index) in formData.handoverItems" :key="index" class="handover-item">
            <el-input
                v-model="item.content"
                :placeholder="`交接事项 ${index + 1}`"
                style="margin-bottom: 5px;"
            />
            <el-input
                v-model="item.note"
                placeholder="备注"
                type="textarea"
                :rows="2"
            />
            <el-button
                v-if="index > 0"
                type="danger"
                size="small"
                @click="removeHandoverItem(index)"
                style="margin-top: 5px;"
            >
              删除
            </el-button>
          </div>

          <el-button type="primary" size="small" @click="addHandoverItem">
            添加交接事项
          </el-button>
        </div>
      </el-form-item>

      <el-form-item label="预计交接完成时间">
        <el-date-picker
            v-model="formData.handoverDate"
            type="date"
            placeholder="选择交接完成时间"
            value-format="YYYY-MM-DD"
            style="width: 100%;"
        />
      </el-form-item>
    </template>

    <el-form-item label="离职面谈" prop="exitInterview">
      <el-radio-group v-model="formData.exitInterview">
        <el-radio :label="true">需要</el-radio>
        <el-radio :label="false">不需要</el-radio>
      </el-radio-group>
    </el-form-item>

    <el-form-item label="社保截止" v-if="formData.resignType !== 'retirement'">
      <el-date-picker
          v-model="formData.socialSecurityDate"
          type="month"
          placeholder="选择社保缴纳截止月份"
          value-format="YYYY-MM"
          style="width: 100%;"
      />
    </el-form-item>

    <el-form-item label="公积金截止" v-if="formData.resignType !== 'retirement'">
      <el-date-picker
          v-model="formData.housingFundDate"
          type="month"
          placeholder="选择公积金缴纳截止月份"
          value-format="YYYY-MM"
          style="width: 100%;"
      />
    </el-form-item>

    <el-form-item label="工资结算日" v-if="formData.resignType !== 'retirement'">
      <el-date-picker
          v-model="formData.salaryDate"
          type="date"
          placeholder="选择工资结算日"
          value-format="YYYY-MM-DD"
          style="width: 100%;"
      />
    </el-form-item>

    <el-form-item label="公司资产">
      <div class="company-assets">
        <div v-for="(asset, index) in formData.assets" :key="index" class="asset-item">
          <el-row :gutter="10" style="margin-bottom: 10px;">
            <el-col :span="8">
              <el-input v-model="asset.name" placeholder="资产名称" />
            </el-col>
            <el-col :span="8">
              <el-input v-model="asset.number" placeholder="编号/型号" />
            </el-col>
            <el-col :span="5">
              <el-select v-model="asset.status" placeholder="状态" style="width: 100%;">
                <el-option label="已归还" value="returned" />
                <el-option label="待归还" value="pending" />
                <el-option label="已交接" value="handover" />
                <el-option label="已损坏" value="damaged" />
              </el-select>
            </el-col>
            <el-col :span="3">
              <el-button type="danger" size="small" @click="removeAsset(index)">
                删除
              </el-button>
            </el-col>
          </el-row>
        </div>

        <el-button type="primary" size="small" @click="addAsset">
          添加公司资产
        </el-button>
      </div>
    </el-form-item>

    <el-form-item label="附件">
      <el-upload
          action="/api/upload"
          :headers="uploadHeaders"
          multiple
          :on-success="handleUploadSuccess"
          :on-remove="handleRemove"
          :file-list="formData.files"
      >
        <el-button type="primary">上传附件</el-button>
        <template #tip>
          <div class="el-upload__tip">
            支持上传工作交接清单、离职证明等文件，单个文件不超过10MB
          </div>
        </template>
      </el-upload>
    </el-form-item>
  </div>
</template>

<script setup>
import { defineProps, defineEmits, computed, ref } from 'vue'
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

// 默认值
if (!formData.value.resignType) {
  formData.value.resignType = 'voluntary'
}
if (!formData.value.lastWorkDate) {
  formData.value.lastWorkDate = ''
}
if (!formData.value.reason) {
  formData.value.reason = ''
}
if (!formData.value.handoverRequired) {
  formData.value.handoverRequired = true
}
if (!formData.value.handoverUser) {
  formData.value.handoverUser = ''
}
if (!formData.value.handoverItems) {
  formData.value.handoverItems = [{
    content: '',
    note: ''
  }]
}
if (!formData.value.handoverDate) {
  formData.value.handoverDate = ''
}
if (!formData.value.exitInterview) {
  formData.value.exitInterview = true
}
if (!formData.value.socialSecurityDate) {
  formData.value.socialSecurityDate = ''
}
if (!formData.value.housingFundDate) {
  formData.value.housingFundDate = ''
}
if (!formData.value.salaryDate) {
  formData.value.salaryDate = ''
}
if (!formData.value.assets) {
  formData.value.assets = [{
    name: '',
    number: '',
    status: 'pending'
  }]
}
if (!formData.value.files) {
  formData.value.files = []
}

// 模拟交接人列表
const handoverUserList = ref([
  { id: 1, name: '李经理', dept: '技术部' },
  { id: 2, name: '王主管', dept: '技术部' },
  { id: 3, name: '张同事', dept: '技术部' },
  { id: 4, name: '刘同事', dept: '技术部' }
])

// 上传配置
const uploadHeaders = {
  Authorization: `Bearer ${localStorage.getItem('hr_token')}`
}

const addHandoverItem = () => {
  formData.value.handoverItems.push({
    content: '',
    note: ''
  })
}

const removeHandoverItem = (index) => {
  if (formData.value.handoverItems.length > 1) {
    formData.value.handoverItems.splice(index, 1)
  }
}

const addAsset = () => {
  formData.value.assets.push({
    name: '',
    number: '',
    status: 'pending'
  })
}

const removeAsset = (index) => {
  if (formData.value.assets.length > 1) {
    formData.value.assets.splice(index, 1)
  }
}

const handleUploadSuccess = (response, file) => {
  formData.value.files.push(file)
  ElMessage.success('文件上传成功')
}

const handleRemove = (file, fileList) => {
  formData.value.files = fileList
}
</script>

<style scoped>
.handover-item {
  margin-bottom: 15px;
  padding: 10px;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  background-color: #fafafa;
}

.asset-item {
  margin-bottom: 10px;
  padding: 10px;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  background-color: #fafafa;
}
</style>