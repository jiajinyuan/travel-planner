<script setup>
defineProps({
  title: {
    type: String,
    default: '',
  },
});
</script>

<template>
  <div class="header">
    <h1>{{ title || '方案编辑' }}</h1>
  </div>
</template>

<style scoped>
.header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
}

h1 {
  margin: 0;
}
</style>
