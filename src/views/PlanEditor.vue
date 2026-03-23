<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { onBeforeRouteLeave, useRoute, useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';

import PlanEditorHeader from '../components/plan-editor/PlanEditorHeader.vue';
import BasicInfoForm from '../components/plan-editor/BasicInfoForm.vue';
import DayTimelineEditor from '../components/plan-editor/DayTimelineEditor.vue';
import PricingTable from '../components/plan-editor/PricingTable.vue';
import FeeNoticeEditor from '../components/plan-editor/FeeNoticeEditor.vue';
import { usePlanEditorStore } from '../stores/planEditorStore.js';
import { templateService } from '../services/templates.js';
import { pdfService } from '../services/pdf.js';
import { planService } from '../services/plans.js';
import { formatDateTimeDisplay } from '../utils/dateTime.js';

const router = useRouter();
const route = useRoute();
const store = usePlanEditorStore();

const currentStep = ref(0);
const STEPS = ['基本信息', '行程安排', '报价明细', '说明与须知'];

const summary = computed(() => store.pricingSummary);
const totalPax = computed(() => (store.plan.adults || 0) + (store.plan.elderly || 0) + (store.plan.children || 0));
const formattedUpdatedAt = computed(() => formatDateTimeDisplay(store.plan.updatedAt));

async function loadPlan() {
  try {
    await store.fetchPlan(route.params.id);
  } catch (error) {
    ElMessage.error(error.message);
  }
}

async function savePlan() {
  try {
    await store.savePlan();
    ElMessage.success('保存成功');
    return true;
  } catch (error) {
    ElMessage.error(error.message);
    return false;
  }
}

async function saveQuiet() {
  try {
    await store.savePlan();
    return true;
  } catch (error) {
    ElMessage.error(error.message);
    return false;
  }
}

async function goToStep(index) {
  if (index === currentStep.value) return;
  if (store.dirty) {
    const saved = await savePlan();
    if (!saved) return;
  }
  currentStep.value = index;
}

async function nextStep() {
  await goToStep(currentStep.value + 1);
}

function prevStep() {
  if (currentStep.value > 0) {
    currentStep.value--;
  }
}

async function saveAndPreview() {
  const saved = await savePlan();
  if (saved) {
    window.open(pdfService.previewUrl(store.plan.id), '_blank');
  }
}

async function previewPlan() {
  const saved = await saveQuiet();
  if (saved) {
    window.open(pdfService.previewUrl(store.plan.id), '_blank');
  }
}

async function exportPdf() {
  const saved = await saveQuiet();
  if (saved) {
    window.open(pdfService.exportUrl(store.plan.id), '_blank');
  }
}

function exportJson() {
  window.open(planService.exportJsonUrl(store.plan.id), '_blank');
}

async function saveTemplate() {
  try {
    const { value } = await ElMessageBox.prompt('请输入模板名称', '保存为模板');
    await templateService.create({ planId: store.plan.id, templateName: value });
    ElMessage.success('模板保存成功');
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(error.message);
    }
  }
}

function handleBeforeUnload(event) {
  if (!store.dirty) {
    return;
  }
  event.preventDefault();
  event.returnValue = '';
}

onMounted(() => {
  window.addEventListener('beforeunload', handleBeforeUnload);
  loadPlan();
});

onBeforeUnmount(() => {
  window.removeEventListener('beforeunload', handleBeforeUnload);
});

onBeforeRouteLeave(() => {
  if (!store.dirty) {
    return true;
  }
  return ElMessageBox.confirm('当前有未保存修改，确认离开吗？', '离开确认', {
    type: 'warning',
  })
    .then(() => true)
    .catch(() => false);
});
</script>

<template>
  <div class="page" data-testid="plan-editor-page">
    <PlanEditorHeader :title="store.plan.title" />

    <div class="sticky-bar">
      <el-space wrap size="large" class="sticky-bar__info">
        <span class="plan-id-info">
          <span class="save-block" :class="store.dirty ? 'save-block--unsaved' : 'save-block--saved'" :title="store.dirty ? '未保存' : '已保存'" />
          需求单号：{{ store.plan.id }}
        </span>
        <span>更新时间：{{ formattedUpdatedAt }}</span>
        <span>总销售价：<span class="price-value">¥{{ Number(summary.totalSellPrice || 0).toFixed(2) }}</span></span>
        <span>总利润：<span class="price-value">¥{{ Number(summary.totalProfit || 0).toFixed(2) }}</span></span>
      </el-space>
      <el-space wrap>
        <el-button data-testid="back-plan-button" @click="router.push('/')">返回</el-button>
        <el-button data-testid="save-plan-button" type="primary" @click="savePlan">保存</el-button>
        <el-button data-testid="preview-plan-button" @click="previewPlan">预览</el-button>
<el-button @click="exportJson">导出 JSON</el-button>
        <el-button @click="saveTemplate">保存为模板</el-button>
      </el-space>
    </div>

    <el-steps :active="currentStep" align-center finish-status="success" class="steps">
      <el-step
        v-for="(step, index) in STEPS"
        :key="step"
        :title="step"
        class="step-clickable"
        @click="goToStep(index)"
      />
    </el-steps>

    <div class="step-content">
      <div v-show="currentStep === 0">
        <BasicInfoForm
          :plan="store.plan"
          :errors="store.validationErrors"
          @update="store.updateBasics"
          @add-feature="store.addFeature"
          @remove-feature="
            store.updateBasics({
              features: store.plan.features.filter((_, index) => index !== $event),
            })
          "
        />
      </div>
      <div v-show="currentStep === 1">
        <DayTimelineEditor
          :days="store.plan.days"
          @add-day="store.addDay"
          @remove-day="store.removeDay"
          @update-day="store.updateDay"
          @add-activity="store.addActivity"
          @update-activity="store.updateActivity"
          @remove-activity="store.removeActivity"
          @generate-pricing="store.generatePricingItemFromActivity"
          @remove-activity-with-pricing="(dayIndex, activityIndex) =>
            store.removeActivity(dayIndex, activityIndex, true)"
        />
      </div>
      <div v-show="currentStep === 2">
        <PricingTable
          :items="store.plan.pricingItems"
          :summary="summary"
          :total-pax="totalPax"
          :fee-inclusions="store.plan.feeInclusions"
          :fee-exclusions="store.plan.feeExclusions"
          @add="store.addPricingItem"
          @update="store.updatePricingItem"
          @remove="store.removePricingItem"
          @update-fee-inclusions="store.updateNoteList('feeInclusions', $event)"
          @update-fee-exclusions="store.updateNoteList('feeExclusions', $event)"
        />
      </div>
      <div v-show="currentStep === 3">
        <FeeNoticeEditor
          title="预订须知"
          :value="store.plan.bookingNotes"
          @update="store.updateNoteList('bookingNotes', $event)"
        />
        <FeeNoticeEditor
          title="出行指南与法规"
          :value="store.plan.travelGuidelines"
          @update="store.updateNoteList('travelGuidelines', $event)"
        />
        <FeeNoticeEditor
          title="保险说明"
          :value="store.plan.insuranceNotes"
          @update="store.updateNoteList('insuranceNotes', $event)"
        />
        <FeeNoticeEditor
          title="其他补充说明"
          :value="store.plan.extraNotes"
          @update="store.updateNoteList('extraNotes', $event)"
        />
      </div>
    </div>

    <div class="step-nav">
      <el-button :disabled="currentStep === 0" @click="prevStep">上一步</el-button>
      <el-button v-if="currentStep < STEPS.length - 1" type="primary" @click="nextStep">
        下一步
      </el-button>
      <el-button v-if="currentStep === STEPS.length - 1" type="primary" @click="saveAndPreview">
        保存
      </el-button>
    </div>
  </div>
</template>

<style scoped>
.page {
  padding: 24px;
}

.sticky-bar {
  position: sticky;
  top: 0;
  z-index: 10;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  background: #fff;
  padding: 10px 24px;
  margin: 0 -24px 16px;
  border-bottom: 1px solid #e5e7eb;
  box-shadow: 0 2px 8px rgba(15,43,91,0.08);
}

.price-value {
  color: #C9A55A;
  font-weight: 700;
}

.sticky-bar__info {
  flex-shrink: 0;
  font-size: 14px;
  color: #9CA3AF;
}

.plan-id-info {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 15px;
  font-weight: 600;
}

.save-block {
  display: inline-block;
  width: 10px;
  height: 18px;
  border-radius: 2px;
  flex-shrink: 0;
}

.save-block--unsaved {
  background: #F59E0B;
}

.save-block--saved {
  background: #22C55E;
}

.steps {
  margin-bottom: 24px;
}

:deep(.step-clickable) {
  cursor: pointer;
}

:deep(.step-clickable:hover .el-step__head),
:deep(.step-clickable:hover .el-step__title) {
  opacity: 0.75;
}

.step-content {
  min-height: 200px;
}

.step-nav {
  display: flex;
  justify-content: center;
  gap: 16px;
  margin-top: 32px;
  padding-top: 20px;
  border-top: 1px solid #e5e7eb;
}
</style>
