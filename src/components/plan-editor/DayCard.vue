<script setup>
import ActivityCard from './ActivityCard.vue';

defineProps({
  day: {
    type: Object,
    required: true,
  },
  dayIndex: {
    type: Number,
    required: true,
  },
});

defineEmits([
  'update-day',
  'remove-day',
  'add-activity',
  'update-activity',
  'remove-activity',
  'generate-pricing',
  'remove-activity-with-pricing',
]);
</script>

<template>
  <el-card class="day-card">
    <template #header>
      <div class="day-header">
        <div class="day-header-left">
          <span class="day-badge">DAY {{ day.dayNumber }}</span>
          <span class="day-title">{{ day.title || '未命名行程' }}</span>
        </div>
        <el-space>
          <el-button size="small" type="danger" @click="$emit('remove-day', dayIndex)">删除当天</el-button>
        </el-space>
      </div>
    </template>
    <el-form label-position="left" label-width="80px">
      <el-row :gutter="12">
        <el-col :span="8">
          <el-form-item label="日期">
            <el-date-picker
              type="date"
              value-format="YYYY-MM-DD"
              :model-value="day.date"
              @update:model-value="$emit('update-day', dayIndex, { date: $event })"
            />
          </el-form-item>
        </el-col>
        <el-col :span="16">
          <el-form-item label="标题">
            <el-input
              :model-value="day.title"
              @update:model-value="$emit('update-day', dayIndex, { title: $event })"
            />
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="当日备注">
        <el-input
          type="textarea"
          :rows="2"
          :model-value="day.note"
          @update:model-value="$emit('update-day', dayIndex, { note: $event })"
        />
      </el-form-item>
    </el-form>

    <ActivityCard
      v-for="(activity, activityIndex) in day.activities"
      :key="activity.id"
      :activity="activity"
      @update="$emit('update-activity', dayIndex, activityIndex, $event)"
      @remove="$emit('remove-activity', dayIndex, activityIndex)"
      @generate-pricing="$emit('generate-pricing', dayIndex, activityIndex)"
      @remove-with-pricing="$emit('remove-activity-with-pricing', dayIndex, activityIndex)"
    />

    <div class="add-activity-toolbar">
      <el-button class="btn-add btn-add--activity" @click="$emit('add-activity', dayIndex)">＋ 添加活动</el-button>
    </div>
  </el-card>
</template>

<style scoped>
.day-card {
  margin-bottom: 16px;
  border-radius: 10px;
  box-shadow: 0 2px 8px rgba(15,43,91,0.08);
}

.day-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.day-header-left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.day-badge {
  background: #0F2B5B;
  color: #fff;
  border-radius: 6px;
  padding: 2px 10px;
  font-size: 12px;
  font-weight: 600;
}

.day-title {
  font-weight: 600;
}

.add-activity-toolbar {
  margin-top: 12px;
  text-align: center;
}

/* 嵌套的 ActivityCard：灰底无边框 */
:deep(.activity-card) {
  background: #F7F8FA;
  border: none;
  box-shadow: none;
}
</style>
