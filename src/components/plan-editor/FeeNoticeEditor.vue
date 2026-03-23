<script setup>
defineProps({
  title: {
    type: String,
    required: true,
  },
  value: {
    type: String,
    default: '',
  },
});

defineEmits(['update']);
</script>

<template>
  <el-card class="notice-card">
    <template #header>
      <strong>{{ title }}</strong>
    </template>
    <el-input
      type="textarea"
      :autosize="{ minRows: 3 }"
      :model-value="value"
      placeholder="请输入内容，每行一条"
      @update:model-value="$emit('update', $event)"
    />
  </el-card>
</template>

<style scoped>
.notice-card {
  margin-bottom: 16px;
}
</style>
