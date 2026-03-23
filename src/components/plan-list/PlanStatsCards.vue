<script setup>
defineProps({
  stats: {
    type: Object,
    required: true,
  },
});

const cards = [
  { label: '方案总数',  valueKey: 'count',          format: (v) => v || 0,              color: '#C9A55A' },
  { label: '总销售额',  valueKey: 'totalSellPrice',  format: (v) => `¥${Number(v || 0).toFixed(2)}`, color: '#0F2B5B' },
  { label: '总利润',    valueKey: 'totalProfit',     format: (v) => `¥${Number(v || 0).toFixed(2)}`, color: '#22C55E' },
];
</script>

<template>
  <el-row :gutter="24">
    <el-col v-for="card in cards" :key="card.label" :span="8">
      <div class="stats-card">
        <span class="stats-bar" :style="{ background: card.color }" />
        <div class="stats-content">
          <span class="stats-label">{{ card.label }}</span>
          <strong class="stats-value">{{ card.format(stats[card.valueKey]) }}</strong>
        </div>
      </div>
    </el-col>
  </el-row>
</template>

<style scoped>
.stats-card {
  position: relative;
  overflow: hidden;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(15,43,91,0.06);
}

.stats-bar {
  position: absolute;
  top: 0;
  left: 0;
  bottom: 0;
  width: 4px;
  border-radius: 4px 0 0 4px;
}

.stats-content {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 20px 20px 20px 24px;
}

.stats-label {
  color: #6B7280;
  font-size: 12px;
}

.stats-value {
  color: #C9A55A;
  font-size: 28px;
  font-weight: 700;
  line-height: 1;
}
</style>
