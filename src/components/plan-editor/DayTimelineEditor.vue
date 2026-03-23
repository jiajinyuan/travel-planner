<script setup>
import DayCard from './DayCard.vue';

defineProps({
  days: {
    type: Array,
    default: () => [],
  },
});

const emit = defineEmits([
  'add-day',
  'remove-day',
  'update-day',
  'add-activity',
  'update-activity',
  'remove-activity',
  'generate-pricing',
  'remove-activity-with-pricing',
]);

function handleUpdateDay(...args) {
  emit('update-day', ...args);
}

function handleUpdateActivity(...args) {
  emit('update-activity', ...args);
}

function handleRemoveActivity(...args) {
  emit('remove-activity', ...args);
}

function handleGeneratePricing(...args) {
  emit('generate-pricing', ...args);
}

function handleRemoveActivityWithPricing(...args) {
  emit('remove-activity-with-pricing', ...args);
}
</script>

<template>
  <div>
    <DayCard
      v-for="(day, dayIndex) in days"
      :key="`${day.dayNumber}-${dayIndex}`"
      :day="day"
      :day-index="dayIndex"
      @update-day="handleUpdateDay"
      @remove-day="$emit('remove-day', $event)"
      @add-activity="$emit('add-activity', $event)"
      @update-activity="handleUpdateActivity"
      @remove-activity="handleRemoveActivity"
      @generate-pricing="handleGeneratePricing"
      @remove-activity-with-pricing="handleRemoveActivityWithPricing"
    />

    <div class="timeline-toolbar">
      <el-button class="btn-add btn-add--day" @click="$emit('add-day')">＋ 新的一天</el-button>
    </div>
  </div>
</template>

<style scoped>
.timeline-toolbar {
  margin-top: 16px;
  text-align: center;
}
</style>
