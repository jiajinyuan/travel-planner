<script setup>
import { computed } from 'vue';
import PricingEditorDialog from './PricingEditorDialog.vue';

const CATEGORY_LABELS = {
  flight: '机票',
  hotel: '酒店',
  car: '用车',
  ticket: '门票',
  insurance: '保险',
  guide: '导游',
  service: '服务费',
  custom: '其他',
};

const props = defineProps({
  items: {
    type: Array,
    default: () => [],
  },
  summary: {
    type: Object,
    required: true,
  },
  totalPax: {
    type: Number,
    default: 0,
  },
  feeInclusions: {
    type: String,
    default: '',
  },
  feeExclusions: {
    type: String,
    default: '',
  },
});

const perPersonPrice = computed(() => {
  if (!props.totalPax || props.totalPax <= 0) return null;
  return Number(props.summary.totalSellPrice || 0) / props.totalPax;
});

defineEmits(['add', 'update', 'remove', 'update-fee-inclusions', 'update-fee-exclusions']);
</script>

<template>
  <el-table :data="items" border>
    <el-table-column label="类别" width="120">
      <template #default="{ row }">{{ CATEGORY_LABELS[row.category] || row.category }}</template>
    </el-table-column>
    <el-table-column prop="name" label="项目名称" min-width="220" />
    <el-table-column label="成本价" width="120">
      <template #default="{ row }">
        <span style="display:block;text-align:right;font-variant-numeric:tabular-nums">
          ¥{{ Number(row.costPrice || 0).toFixed(2) }}
        </span>
      </template>
    </el-table-column>
    <el-table-column label="销售价" width="120">
      <template #default="{ row }">
        <span style="display:block;text-align:right;font-variant-numeric:tabular-nums">
          ¥{{ Number(row.sellPrice || 0).toFixed(2) }}
        </span>
      </template>
    </el-table-column>
    <el-table-column prop="quantity" label="数量" width="90" />
    <el-table-column label="小计" width="120">
      <template #default="{ row }">
        <span style="display:block;text-align:right;font-variant-numeric:tabular-nums">
          ¥{{ (Number(row.sellPrice || 0) * Number(row.quantity || 1)).toFixed(2) }}
        </span>
      </template>
    </el-table-column>
    <el-table-column label="编辑" min-width="360">
      <template #default="{ row, $index }">
        <PricingEditorDialog :model-value="row" @update:model-value="$emit('update', $index, $event)" />
        <el-button size="small" type="danger" @click="$emit('remove', $index)">删除</el-button>
      </template>
    </el-table-column>
  </el-table>

  <div class="pricing-toolbar">
    <el-button class="btn-add btn-add--day" @click="$emit('add')">＋ 新增报价项</el-button>
  </div>

  <div class="summary-banner">
    <div class="summary-item">
      <span class="summary-label">总成本</span>
      <span class="summary-value cost">¥{{ Number(summary.totalCost || 0).toFixed(2) }}</span>
    </div>
    <div class="summary-item">
      <span class="summary-label">总销售价</span>
      <span class="summary-value sell">¥{{ Number(summary.totalSellPrice || 0).toFixed(2) }}</span>
    </div>
    <div v-if="perPersonPrice !== null" class="summary-item">
      <span class="summary-label">人均销售价</span>
      <span class="summary-value per-person">¥{{ perPersonPrice.toFixed(2) }}</span>
    </div>
    <div class="summary-item">
      <span class="summary-label">总利润</span>
      <span class="summary-value profit">¥{{ Number(summary.totalProfit || 0).toFixed(2) }}</span>
    </div>
  </div>

  <el-card class="fee-notice-card">
    <template #header>报价说明</template>
    <div class="fee-notice-section">
      <div class="fee-notice-label">费用包含</div>
      <el-input
        type="textarea"
        :autosize="{ minRows: 3 }"
        :model-value="feeInclusions"
        placeholder="请输入内容，每行一条"
        @update:model-value="$emit('update-fee-inclusions', $event)"
      />
    </div>
    <div class="fee-notice-section">
      <div class="fee-notice-label">费用不含</div>
      <el-input
        type="textarea"
        :autosize="{ minRows: 3 }"
        :model-value="feeExclusions"
        placeholder="请输入内容，每行一条"
        @update:model-value="$emit('update-fee-exclusions', $event)"
      />
    </div>
  </el-card>
</template>

<style scoped>
.pricing-toolbar {
  display: flex;
  justify-content: center;
  margin-top: 16px;
  margin-bottom: 16px;
}

.summary-banner {
  display: flex;
  gap: 40px;
  border-left: 4px solid #C9A55A;
  padding: 16px 24px;
  margin-top: 16px;
  background: #fff;
  border-radius: 0 8px 8px 0;
}

.summary-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.summary-label {
  font-size: 12px;
  color: #6B7280;
}

.summary-value {
  font-size: 18px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.summary-value.cost       { color: #6B7280; }
.summary-value.sell       { color: #0F2B5B; }
.summary-value.per-person { color: #0F2B5B; }
.summary-value.profit     { color: #22C55E; }

.fee-notice-card {
  margin-top: 16px;
}

.fee-notice-section {
  margin-bottom: 16px;
}

.fee-notice-section:last-child {
  margin-bottom: 0;
}

.fee-notice-label {
  font-size: 13px;
  font-weight: 600;
  color: #374151;
  margin-bottom: 6px;
}
</style>
