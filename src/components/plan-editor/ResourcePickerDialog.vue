<script setup>
const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  resources: {
    type: Array,
    default: () => [],
  },
});

const emit = defineEmits(['update:modelValue', 'select']);

function closeDialog() {
  emit('update:modelValue', false);
}
</script>

<template>
  <el-dialog :model-value="modelValue" title="选择资源" width="720px" @close="closeDialog">
    <el-table :data="resources" border>
      <el-table-column prop="name" label="名称" min-width="180" />
      <el-table-column prop="description" label="描述" min-width="220" />
      <el-table-column prop="refPrice" label="参考价" width="120" />
      <el-table-column label="操作" width="120">
        <template #default="{ row }">
          <el-button
            size="small"
            type="primary"
            @click="
              $emit('select', row);
              closeDialog();
            "
          >
            选入
          </el-button>
        </template>
      </el-table-column>
    </el-table>
  </el-dialog>
</template>
