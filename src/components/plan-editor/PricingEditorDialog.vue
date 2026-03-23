<script setup>
const props = defineProps({
  modelValue: {
    type: Object,
    required: true,
  },
});

const emit = defineEmits(['update:modelValue']);

function updateField(key, value) {
  emit('update:modelValue', {
    ...props.modelValue,
    [key]: value,
  });
}
</script>

<template>
  <el-form label-position="left" label-width="72px" size="small" class="pricing-form">
    <el-row :gutter="12">
      <el-col :span="8">
        <el-form-item label="类别">
          <el-select :model-value="modelValue.category" @update:model-value="updateField('category', $event)">
            <el-option label="机票" value="flight" />
            <el-option label="酒店" value="hotel" />
            <el-option label="用车" value="car" />
            <el-option label="门票" value="ticket" />
            <el-option label="保险" value="insurance" />
            <el-option label="导游" value="guide" />
            <el-option label="服务费" value="service" />
            <el-option label="其他" value="custom" />
          </el-select>
        </el-form-item>
      </el-col>
      <el-col :span="16">
        <el-form-item label="项目名称">
          <el-input :model-value="modelValue.name" @update:model-value="updateField('name', $event)" />
        </el-form-item>
      </el-col>
    </el-row>
    <el-row :gutter="12">
      <el-col :span="8">
        <el-form-item label="成本价">
          <el-input-number :model-value="modelValue.costPrice" :min="0" @update:model-value="updateField('costPrice', $event)" />
        </el-form-item>
      </el-col>
      <el-col :span="8">
        <el-form-item label="销售价">
          <el-input-number :model-value="modelValue.sellPrice" :min="0" @update:model-value="updateField('sellPrice', $event)" />
        </el-form-item>
      </el-col>
      <el-col :span="8">
        <el-form-item label="数量">
          <el-input-number :model-value="modelValue.quantity" :min="1" @update:model-value="updateField('quantity', $event)" />
        </el-form-item>
      </el-col>
    </el-row>
    <el-form-item label="报价描述">
      <el-input type="textarea" :rows="2" :model-value="modelValue.description" @update:model-value="updateField('description', $event)" />
    </el-form-item>
    <el-row :gutter="12">
      <el-col :span="12">
        <el-form-item label="费用说明">
          <el-input type="textarea" :rows="2" :model-value="modelValue.feeNotes" @update:model-value="updateField('feeNotes', $event)" />
        </el-form-item>
      </el-col>
      <el-col :span="12">
        <el-form-item label="退改说明">
          <el-input type="textarea" :rows="2" :model-value="modelValue.refundPolicy" @update:model-value="updateField('refundPolicy', $event)" />
        </el-form-item>
      </el-col>
    </el-row>
  </el-form>
</template>

<style scoped>
.pricing-form :deep(.el-form-item) {
  margin-bottom: 10px;
}
</style>
