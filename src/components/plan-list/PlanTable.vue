<script setup>
import { formatDateTimeDisplay } from '../../utils/dateTime.js';

defineProps({
  items: {
    type: Array,
    required: true,
  },
  loading: {
    type: Boolean,
    default: false,
  },
});

defineEmits(['edit', 'preview', 'duplicate', 'remove', 'export-json']);
</script>

<template>
  <el-table :data="items" :loading="loading" border>
    <el-table-column prop="id" label="需求单号" min-width="160" />
    <el-table-column prop="title" label="方案名称" min-width="220" />
    <el-table-column label="往返日期" min-width="180">
      <template #default="{ row }">
        {{ row.startDate }} - {{ row.endDate }}
      </template>
    </el-table-column>
    <el-table-column label="出游人数" min-width="150">
      <template #default="{ row }">
        {{ row.adults || 0 }}/{{ row.elderly || 0 }}/{{ row.children || 0 }}
      </template>
    </el-table-column>
    <el-table-column label="总销售价" min-width="120">
      <template #default="{ row }">¥{{ Number(row.totalSellPrice || 0).toFixed(2) }}</template>
    </el-table-column>
    <el-table-column label="总利润" min-width="120">
      <template #default="{ row }">¥{{ Number(row.totalProfit || 0).toFixed(2) }}</template>
    </el-table-column>
    <el-table-column label="更新时间" min-width="180">
      <template #default="{ row }">
        {{ formatDateTimeDisplay(row.updatedAt) }}
      </template>
    </el-table-column>
    <el-table-column label="操作" width="280" fixed="right">
      <template #default="{ row }">
        <el-space wrap>
          <el-button size="small" @click="$emit('edit', row)">编辑</el-button>
          <el-button size="small" @click="$emit('preview', row)">预览</el-button>
          <el-button size="small" @click="$emit('duplicate', row)">复制</el-button>
          <el-button size="small" @click="$emit('export-json', row)">导出 JSON</el-button>
          <el-button size="small" type="danger" @click="$emit('remove', row)">删除</el-button>
        </el-space>
      </template>
    </el-table-column>
  </el-table>
</template>
