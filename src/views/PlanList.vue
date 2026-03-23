<script setup>
import { onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';

import PlanStatsCards from '../components/plan-list/PlanStatsCards.vue';
import PlanTable from '../components/plan-list/PlanTable.vue';
import { usePlanListStore } from '../stores/planListStore.js';
import { planService } from '../services/plans.js';
import { pdfService } from '../services/pdf.js';

const router = useRouter();
const store = usePlanListStore();

async function refreshList() {
  try {
    await store.fetchPlans();
  } catch (error) {
    ElMessage.error(error.message);
  }
}

async function createPlan() {
  const plan = await planService.create();
  router.push(`/plans/${plan.id}/edit`);
}

function editPlan(row) {
  router.push(`/plans/${row.id}/edit`);
}

function previewPlan(row) {
  window.open(pdfService.previewUrl(row.id), '_blank');
}

async function duplicatePlan(row) {
  await planService.duplicate(row.id);
  ElMessage.success('复制成功');
  await refreshList();
}

async function removePlan(row) {
  await ElMessageBox.confirm(`确认删除方案「${row.title}」吗？`, '删除确认', {
    type: 'warning',
  });
  await planService.remove(row.id);
  ElMessage.success('删除成功');
  await refreshList();
}

function exportJson(row) {
  window.open(planService.exportJsonUrl(row.id), '_blank');
}

async function importJson(event) {
  const [file] = event.target.files || [];
  if (!file) {
    return;
  }
  try {
    await planService.importJson(file, 'newId');
    ElMessage.success('导入成功');
    await refreshList();
  } catch (error) {
    ElMessage.error(error.message);
  } finally {
    event.target.value = '';
  }
}

onMounted(refreshList);
</script>

<template>
  <div class="page" data-testid="plan-list-page">
    <div class="page-header">
      <div class="page-title">
        <h1>旅行方案列表</h1>
        <span class="plan-count">共 {{ store.stats.count || 0 }} 个方案</span>
      </div>
      <div class="toolbar-actions">
        <el-button data-testid="create-plan-button" type="primary" @click="createPlan">
          新建方案
        </el-button>
        <label class="upload-button">
          <input type="file" accept=".json" hidden @change="importJson" />
          导入 JSON
        </label>
      </div>
    </div>

    <PlanStatsCards :stats="store.stats" />

    <el-card class="table-card">
      <PlanTable
        :items="store.items"
        :loading="store.loading"
        @edit="editPlan"
        @preview="previewPlan"
        @duplicate="duplicatePlan"
        @remove="removePlan"
        @export-json="exportJson"
      />
    </el-card>
  </div>
</template>

<style scoped>
.page {
  padding: 24px;
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
}

.table-card {
  margin-top: 24px;
}

.toolbar-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.upload-button {
  display: inline-flex;
  align-items: center;
  border: 1px solid #DCDFE6;
  border-radius: 8px;
  padding: 8px 15px;
  color: #606266;
  background: #fff;
  cursor: pointer;
  font-size: 14px;
  line-height: 1;
}

.page-title {
  display: flex;
  align-items: baseline;
  gap: 0;
}

.plan-count {
  color: #6B7280;
  font-size: 13px;
  margin-left: 12px;
}
</style>
