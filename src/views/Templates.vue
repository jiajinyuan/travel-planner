<script setup>
import { onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';

import { useTemplateStore } from '../stores/templateStore.js';
import { templateService } from '../services/templates.js';
import { formatDateTimeDisplay } from '../utils/dateTime.js';

const router = useRouter();
const store = useTemplateStore();

async function refreshTemplates() {
  try {
    await store.fetchTemplates();
  } catch (error) {
    ElMessage.error(error.message);
  }
}

async function createPlanFromTemplate(row) {
  const plan = await templateService.createPlan(row.templateId);
  ElMessage.success('已创建方案');
  router.push(`/plans/${plan.id}/edit`);
}

async function removeTemplate(row) {
  await ElMessageBox.confirm(`确认删除模板「${row.templateName}」吗？`, '删除确认', {
    type: 'warning',
  });
  await templateService.remove(row.templateId);
  ElMessage.success('模板已删除');
  await refreshTemplates();
}

onMounted(refreshTemplates);
</script>

<template>
  <div class="page">
    <div class="page-header">
      <h1>模板管理</h1>
    </div>

    <el-table :data="store.items" :loading="store.loading" border>
      <el-table-column prop="templateName" label="模板名称" min-width="220" />
      <el-table-column label="行程天数" width="120">
        <template #default="{ row }">{{ row.days?.length || 0 }}</template>
      </el-table-column>
      <el-table-column label="报价项数量" width="120">
        <template #default="{ row }">{{ row.pricingItems?.length || 0 }}</template>
      </el-table-column>
      <el-table-column label="更新时间" min-width="180">
        <template #default="{ row }">{{ formatDateTimeDisplay(row.updatedAt) }}</template>
      </el-table-column>
      <el-table-column label="操作" width="220">
        <template #default="{ row }">
          <el-space>
            <el-button size="small" @click="createPlanFromTemplate(row)">用此模板创建方案</el-button>
            <el-button size="small" type="danger" @click="removeTemplate(row)">删除</el-button>
          </el-space>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<style scoped>
.page {
  padding: 24px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}
</style>
