<script setup>
import { computed, onMounted, ref } from 'vue';
import { ElMessage } from 'element-plus';

import { RESOURCE_CATEGORY_OPTIONS, useResourceStore } from '../stores/resourceStore.js';
import { resourceService } from '../services/resources.js';

const CATEGORY_LABELS = {
  hotels: '酒店',
  attractions: '景点',
  vehicles: '用车',
  insurances: '保险',
};

const store = useResourceStore();
const activeCategory = ref('hotels');
const draft = ref({ name: '', description: '', refPrice: 0 });

const currentResources = computed(() => store.categories[activeCategory.value] || []);

async function refreshCategory(category = activeCategory.value) {
  try {
    await store.fetchCategory(category);
  } catch (error) {
    ElMessage.error(error.message);
  }
}

async function createResource() {
  if (!draft.value.name.trim()) {
    ElMessage.warning('请输入资源名称');
    return;
  }
  await resourceService.create(activeCategory.value, draft.value);
  draft.value = { name: '', description: '', refPrice: 0 };
  ElMessage.success('资源已创建');
  await refreshCategory();
}

async function removeResource(row) {
  await resourceService.remove(activeCategory.value, row.id);
  ElMessage.success('资源已删除');
  await refreshCategory();
}

onMounted(() => refreshCategory());
</script>

<template>
  <div class="page">
    <div class="page-header">
      <h1>资源库</h1>
    </div>

    <el-tabs v-model="activeCategory" @tab-change="refreshCategory">
      <el-tab-pane
        v-for="category in RESOURCE_CATEGORY_OPTIONS"
        :key="category"
        :label="CATEGORY_LABELS[category] ?? category"
        :name="category"
      />
    </el-tabs>

    <el-card class="create-card">
      <el-row :gutter="12">
        <el-col :span="6">
          <el-input v-model="draft.name" placeholder="资源名称" />
        </el-col>
        <el-col :span="12">
          <el-input v-model="draft.description" placeholder="资源描述" />
        </el-col>
        <el-col :span="4">
          <el-input-number v-model="draft.refPrice" :min="0" />
        </el-col>
        <el-col :span="2">
          <el-button type="primary" @click="createResource">新增</el-button>
        </el-col>
      </el-row>
    </el-card>

    <el-table :data="currentResources" :loading="store.loading" border>
      <el-table-column prop="name" label="名称" min-width="220" />
      <el-table-column prop="description" label="描述" min-width="260" />
      <el-table-column prop="refPrice" label="参考价" width="120" />
      <el-table-column label="操作" width="120">
        <template #default="{ row }">
          <el-button size="small" type="danger" @click="removeResource(row)">删除</el-button>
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

.create-card {
  margin-bottom: 16px;
}
</style>
