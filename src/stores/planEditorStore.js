import { defineStore } from 'pinia';

import { planService } from '../services/plans.js';
import { createEmptyPlan, normalizePlan, createId } from '../utils/planNormalizer.js';
import { calculatePricingSummary } from '../utils/pricing.js';
import { validatePlanBasics } from '../utils/validators.js';

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

const ACTIVITY_CATEGORY_MAP = {
  flight: 'flight',
  car: 'car',
  hotel: 'hotel',
  attraction: 'ticket',
  guide: 'guide',
  custom: 'custom',
};

const CATEGORY_LABELS = {
  flight: '机票',
  car: '用车',
  hotel: '酒店',
  ticket: '门票',
  guide: '导游',
  custom: '其他',
};

function createDefaultDay(baseDate = '') {
  return {
    dayNumber: 1,
    date: baseDate,
    title: '',
    accommodation: '',
    mealRemark: '',
    note: '',
    activities: [],
  };
}

export const usePlanEditorStore = defineStore('planEditor', {
  state: () => ({
    plan: createEmptyPlan(),
    loading: false,
    dirty: false,
    validationErrors: {},
  }),
  getters: {
    pricingSummary(state) {
      return calculatePricingSummary(state.plan.pricingItems);
    },
  },
  actions: {
    markDirty() {
      this.dirty = true;
    },
    setPlan(plan) {
      this.plan = normalizePlan(plan);
      this.validationErrors = {};
      this.dirty = false;
    },
    async createPlan(payload = {}) {
      this.loading = true;
      try {
        const plan = await planService.create(payload);
        this.setPlan(plan);
        return plan;
      } finally {
        this.loading = false;
      }
    },
    async fetchPlan(id) {
      this.loading = true;
      try {
        this.setPlan(await planService.get(id));
      } finally {
        this.loading = false;
      }
    },
    async savePlan() {
      this.validationErrors = validatePlanBasics(this.plan);
      if (Object.keys(this.validationErrors).length) {
        throw new Error('请先修正基础信息中的校验错误');
      }

      this.loading = true;
      try {
        const saved = await planService.save(this.plan.id, this.plan);
        this.setPlan(saved);
        return saved;
      } finally {
        this.loading = false;
      }
    },
    updateBasics(patch) {
      this.plan = {
        ...this.plan,
        ...clone(patch),
      };
      this.markDirty();
    },
    addFeature() {
      this.plan.features.push('');
      this.markDirty();
    },
    addDay() {
      const lastDay = this.plan.days[this.plan.days.length - 1];
      let baseDate;
      if (lastDay?.date) {
        const d = new Date(lastDay.date);
        d.setDate(d.getDate() + 1);
        baseDate = d.toISOString().slice(0, 10);
      } else {
        baseDate = this.plan.startDate || '';
      }
      this.plan.days.push({
        ...createDefaultDay(baseDate),
        dayNumber: this.plan.days.length + 1,
      });
      this.markDirty();
    },
    removeDay(index) {
      this.plan.days.splice(index, 1);
      this.plan.days = this.plan.days.map((day, dayIndex) => ({
        ...day,
        dayNumber: dayIndex + 1,
      }));
      this.markDirty();
    },
    addActivity(dayIndex, type = 'custom') {
      const activities = this.plan.days[dayIndex].activities;
      activities.push({
        id: createId('act'),
        type,
        sortOrder: activities.length + 1,
        pricingItemIds: [],
        tips: [],
        visibleInPdf: true,
      });
      this.markDirty();
    },
    updateDay(dayIndex, patch) {
      this.plan.days[dayIndex] = {
        ...this.plan.days[dayIndex],
        ...clone(patch),
      };
      this.markDirty();
    },
    updateActivity(dayIndex, activityIndex, patch) {
      this.plan.days[dayIndex].activities[activityIndex] = {
        ...this.plan.days[dayIndex].activities[activityIndex],
        ...clone(patch),
      };
      this.markDirty();
    },
    removeActivity(dayIndex, activityIndex, alsoRemovePricing = false) {
      // 必须在 splice 之前读取 activity
      const activity = this.plan.days[dayIndex].activities[activityIndex];

      if (alsoRemovePricing) {
        const ids = activity.pricingItemIds;
        this.plan.pricingItems = this.plan.pricingItems.filter(
          (item) => !ids.includes(item.id),
        );
      }

      this.plan.days[dayIndex].activities.splice(activityIndex, 1);
      this.plan.days[dayIndex].activities = this.plan.days[dayIndex].activities.map(
        (act, index) => ({
          ...act,
          sortOrder: index + 1,
        }),
      );
      this.markDirty();
    },
    addPricingItem() {
      this.plan.pricingItems.push({
        id: createId('price'),
        category: 'custom',
        name: '',
        date: null,
        startDate: null,
        endDate: null,
        dayNumber: null,
        costPrice: 0,
        sellPrice: 0,
        quantity: 1,
        unit: '',
        refundPolicy: '',
        feeNotes: '',
        note: '',
        image: null,
      });
      this.markDirty();
    },
    generatePricingItemFromActivity(dayIndex, activityIndex) {
      // 必须在 push 之前捕获引用
      const activity = this.plan.days[dayIndex].activities[activityIndex];
      const day = this.plan.days[dayIndex];

      // Store 层防重复生成
      if (activity.pricingItemIds.length > 0) return;

      const category = ACTIVITY_CATEGORY_MAP[activity.type] || 'custom';
      const id = createId('price');
      const newItem = {
        id,
        category,
        name: activity.title || CATEGORY_LABELS[category] || '',
        quantity: 1,
        costPrice: 0,
        sellPrice: 0,
        dayNumber: day.dayNumber,
        date: day.date || null,
        startDate: null,
        endDate: null,
        unit: '',
        refundPolicy: '',
        feeNotes: '',
        note: '',
        image: null,
      };

      this.plan.pricingItems.push(newItem);
      // 通过 updateActivity 保证响应性（内部已调用 markDirty）
      this.updateActivity(dayIndex, activityIndex, {
        pricingItemIds: [...activity.pricingItemIds, id],
      });
    },
    updatePricingItem(index, patch) {
      this.plan.pricingItems[index] = {
        ...this.plan.pricingItems[index],
        ...clone(patch),
      };
      this.markDirty();
    },
    removePricingItem(index) {
      const removedId = this.plan.pricingItems[index]?.id;
      this.plan.pricingItems.splice(index, 1);
      if (removedId) {
        this.plan.days.forEach((day, dayIndex) => {
          day.activities.forEach((activity, activityIndex) => {
            if (activity.pricingItemIds.includes(removedId)) {
              this.updateActivity(dayIndex, activityIndex, {
                pricingItemIds: activity.pricingItemIds.filter((id) => id !== removedId),
              });
            }
          });
        });
      }
      this.markDirty();
    },
    updateNoteList(key, value) {
      this.plan[key] = value;
      this.markDirty();
    },
  },
});
