<template>
  <div>
    <el-form-item label="采购物品" required>
      <div class="purchase-items">
        <div v-for="(item, index) in formData.items" :key="index" class="purchase-item">
          <el-row :gutter="10" style="margin-bottom: 10px;">
            <el-col :span="8">
              <el-input
                  v-model="item.name"
                  placeholder="物品名称"
                  @blur="calculateTotal"
              />
            </el-col>
            <el-col :span="4">
              <el-input-number
                  v-model="item.quantity"
                  :min="1"
                  placeholder="数量"
                  @change="calculateTotal"
              />
            </el-col>
            <el-col :span="4">
              <el-select v-model="item.unit" placeholder="单位" style="width: 100%;">
                <el-option label="个" value="piece" />
                <el-option label="台" value="unit" />
                <el-option label="套" value="set" />
                <el-option label="批" value="batch" />
                <el-option label="其他" value="other" />
              </el-select>
            </el-col>
            <el-col :span="4">
              <el-input-number
                  v-model="item.price"
                  :min="0"
                  :precision="2"
                  placeholder="单价"
                  @change="calculateTotal"
              >
                <template #prepend>¥</template>
              </el-input-number>
            </el-col>
            <el-col :span="3">
              <div class="item-total">¥{{ (item.quantity * item.price).toFixed(2) }}</div>
            </el-col>
            <el-col :span="1">
              <el-button type="danger" size="small" @click="removeItem(index)">
                <el-icon><Delete /></el-icon>
              </el-button>
            </el-col>
          </el-row>
        </div>

        <el-button type="primary" size="small" @click="addItem">添加物品</el-button>
      </div>
    </el-form-item>

    <el-form-item label="总金额" prop="totalAmount" required>
      <el-input-number
          v-model="formData.totalAmount"
          :min="0"
          :precision="2"
          disabled
          style="width: 100%;"
      >
        <template #prepend>¥</template>
      </el-input-number>
    </el-form-item>

    <el-form-item label="采购类型" prop="purchaseType" required>
      <el-select v-model="formData.purchaseType" placeholder="请选择采购类型" style="width: 100%;">
        <el-option label="固定资产" value="fixed" />
        <el-option label="办公耗材" value="consumable" />
        <el-option label="软件服务" value="software" />
        <el-option label="设备维修" value="maintenance" />
        <el-option label="其他" value="other" />
      </el-select>
    </el-form-item>

    <el-form-item label="供应商" prop="supplier">
      <el-input
          v-model="formData.supplier"
          placeholder="请输入供应商名称"
          style="width: 100%;"
      />
    </el-form-item>

    <el-form-item label="需求部门" prop="needDept" required>
      <el-select v-model="formData.needDept" placeholder="请选择需求部门" style="width: 100%;">
        <el-option label="技术部" value="tech" />
        <el-option label="产品部" value="product" />
        <el-option label="设计部" value="design" />
        <el-option label="市场部" value="marketing" />
        <el-option label="行政部" value="admin" />
      </el-select>
    </el-form-item>

    <el-form-item label="采购原因" prop="reason" required>
      <el-input
          v-model="formData.reason"
          type="textarea"
          :rows="3"
          placeholder="请详细说明采购原因、用途和必要性"
          maxlength="500"
          show-word-limit
      />
    </el-form-item>

    <el-form-item label="紧急程度" prop="urgency">
      <el-radio-group v-model="formData.urgency">
        <el-radio label="normal">常规采购</el-radio>
        <el-radio label="urgent">紧急采购</el-radio>
        <el-radio label="critical">特急采购</el-radio>
      </el-radio-group>
    </el-form-item>

    <el-form-item label="预计使用时间">
      <el-date-picker
          v-model="formData.expectedDate"
          type="date"
          placeholder="选择预计使用时间"
          value-format="YYYY-MM-DD"
          style="width: 100%;"
      />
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
        <el-button type="primary">上传报价单/规格说明</el-button>
        <template #tip>
          <div class="el-upload__tip">
            支持上传报价单、产品规格书、合同模板等文件，单个文件不超过10MB
          </div>
        </template>
      </el-upload>
    </el-form-item>
  </div>
</template>

<script setup>
import { defineProps, defineEmits, computed, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { Delete } from '@element-plus/icons-vue'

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
if (!formData.value.items) {
  formData.value.items = [{
    name: '',
    quantity: 1,
    unit: 'piece',
    price: 0
  }]
}
if (!formData.value.totalAmount) {
  formData.value.totalAmount = 0
}
if (!formData.value.purchaseType) {
  formData.value.purchaseType = 'fixed'
}
if (!formData.value.supplier) {
  formData.value.supplier = ''
}
if (!formData.value.needDept) {
  formData.value.needDept = 'tech'
}
if (!formData.value.reason) {
  formData.value.reason = ''
}
if (!formData.value.urgency) {
  formData.value.urgency = 'normal'
}
if (!formData.value.expectedDate) {
  formData.value.expectedDate = ''
}
if (!formData.value.files) {
  formData.value.files = []
}

// 上传配置
const uploadHeaders = {
  Authorization: `Bearer ${localStorage.getItem('hr_token')}`
}

const addItem = () => {
  formData.value.items.push({
    name: '',
    quantity: 1,
    unit: 'piece',
    price: 0
  })
}

const removeItem = (index) => {
  if (formData.value.items.length > 1) {
    formData.value.items.splice(index, 1)
    calculateTotal()
  }
}

const calculateTotal = () => {
  formData.value.totalAmount = formData.value.items.reduce((total, item) => {
    return total + (item.quantity * item.price)
  }, 0)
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
.purchase-item {
  margin-bottom: 10px;
  padding: 10px;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  background-color: #fafafa;
}

.item-total {
  padding: 8px 0;
  text-align: center;
  font-weight: bold;
  color: #409eff;
}
</style>