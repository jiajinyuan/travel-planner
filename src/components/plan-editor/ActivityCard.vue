<script setup>
import { ref, watch } from 'vue';
import { ElMessageBox } from 'element-plus';
import ActivityEditorDrawer from './ActivityEditorDrawer.vue';

const ACTIVITY_TYPE_LABELS = {
  flight: '机票',
  hotel: '酒店',
  car: '用车',
  attraction: '景点',
  guide: '导游',
  custom: '自定义',
};

const props = defineProps({
  activity: {
    type: Object,
    required: true,
  },
});

const emit = defineEmits(['update', 'remove', 'generate-pricing', 'remove-with-pricing']);

const localActivity = ref({ ...props.activity });

watch(
  () => props.activity,
  (value) => {
    localActivity.value = { ...value };
  },
  { deep: true },
);

async function handleDelete() {
  const ids = props.activity.pricingItemIds || [];
  if (ids.length === 0) {
    emit('remove');
    return;
  }

  try {
    await ElMessageBox.confirm(
      `该活动已关联 ${ids.length} 个报价项，请选择删除方式`,
      '删除活动',
      {
        type: 'warning',
        confirmButtonText: '同时删除报价项',
        confirmButtonClass: 'el-button--danger',
        cancelButtonText: '仅删除活动',
        distinguishCancelAndClose: true,
      },
    );
    // 点击"同时删除报价项"
    emit('remove-with-pricing');
  } catch (action) {
    if (action === 'cancel') {
      // 点击"仅删除活动"
      emit('remove');
    }
    // action === 'close'（X 或 ESC）：不做任何操作
  }
}
</script>

<template>
  <el-card class="activity-card">
    <template #header>
      <div class="activity-header">
        <div class="activity-header-left">
          <strong>{{ activity.title || activity.name || ACTIVITY_TYPE_LABELS[activity.type] || activity.type }}</strong>
          <el-tag
            v-if="(activity.pricingItemIds || []).length === 0"
            type="warning"
            size="small"
            style="margin-left: 8px;"
          >未报价</el-tag>
        </div>
        <el-space>
          <el-button
            v-if="(activity.pricingItemIds || []).length === 0"
            size="small"
            @click="$emit('generate-pricing')"
          >
            生成报价项
          </el-button>
          <el-button
            v-else
            size="small"
            disabled
          >
            已生成报价项（{{ (activity.pricingItemIds || []).length }} 项）
          </el-button>
          <el-button size="small" type="danger" @click="handleDelete">删除</el-button>
        </el-space>
      </div>
    </template>
    <ActivityEditorDrawer
      :model-value="localActivity"
      @update:model-value="
        localActivity = $event;
        $emit('update', $event);
      "
    />
  </el-card>
</template>

<style scoped>
.activity-card {
  margin-top: 12px;
}

.activity-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.activity-header-left {
  display: flex;
  align-items: center;
}
</style>
