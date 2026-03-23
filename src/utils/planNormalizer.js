import { createPlanId } from './planId.js';

export function createId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function ensureArray(value) {
  if (Array.isArray(value)) {
    return value;
  }

  if (typeof value === 'string') {
    return value
      .split('\n')
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return [];
}

function ensureString(value) {
  if (typeof value === 'string') {
    return value;
  }

  if (Array.isArray(value)) {
    return value.filter(Boolean).join('\n');
  }

  return '';
}

function normalizeActivity(activity = {}, index = 0) {
  const { image: _image, ...activityRest } = activity;
  return {
    id: activity.id || createId('act'),
    type: activity.type || 'custom',
    title: activity.title || '',
    sortOrder: Number.isFinite(Number(activity.sortOrder))
      ? Number(activity.sortOrder)
      : index + 1,
    pricingItemIds: Array.isArray(activity.pricingItemIds)
      ? activity.pricingItemIds
      : activity.pricingItemId
        ? [activity.pricingItemId]
        : [],
    note: activity.note || '',
    tips: ensureArray(activity.tips),
    visibleInPdf: activity.visibleInPdf !== false,
    ...activityRest,
    images: Array.isArray(activity.images) ? activity.images : [],
  };
}

function normalizeDay(day = {}, index = 0) {
  const activities = Array.isArray(day.activities) ? day.activities : [];

  return {
    dayNumber: Number.isFinite(Number(day.dayNumber)) ? Number(day.dayNumber) : index + 1,
    date: day.date || '',
    title: day.title || '',
    note: day.note || '',
    activities: activities.map((activity, activityIndex) =>
      normalizeActivity(activity, activityIndex),
    ),
  };
}

function normalizePricingItem(item = {}, index = 0) {
  return {
    id: item.id || `price-${index + 1}`,
    category: item.category || 'custom',
    name: item.name || '',
    date: item.date || null,
    startDate: item.startDate || null,
    endDate: item.endDate || null,
    dayNumber: item.dayNumber ?? null,
    costPrice: Number(item.costPrice ?? 0),
    sellPrice: Number(item.sellPrice ?? 0),
    quantity: Number(item.quantity ?? 1),
    unit: item.unit || '',
    description: item.description || '',
    refundPolicy: item.refundPolicy || '',
    feeNotes: item.feeNotes || '',
    note: item.note || '',
    image: item.image || null,
  };
}

export function normalizePlan(plan = {}) {
  const days = Array.isArray(plan.days) ? plan.days : [];
  const pricingItems = Array.isArray(plan.pricingItems) ? plan.pricingItems : [];

  return {
    id: plan.id || '',
    title: plan.title || '',
    travelAgency: plan.travelAgency || '',
    createdAt: plan.createdAt || '',
    updatedAt: plan.updatedAt || '',
    departure: plan.departure || '',
    startDate: plan.startDate || '',
    endDate: plan.endDate || '',
    adults: Number(plan.adults ?? 0),
    elderly: Number(plan.elderly ?? 0),
    children: Number(plan.children ?? 0),
    features: ensureArray(plan.features),
    days: days.map((day, index) => normalizeDay(day, index)),
    pricingItems: pricingItems.map((item, index) => normalizePricingItem(item, index)),
    feeInclusions: ensureString(plan.feeInclusions),
    feeExclusions: ensureString(plan.feeExclusions),
    bookingNotes: ensureString(plan.bookingNotes),
    travelGuidelines: ensureString(plan.travelGuidelines),
    insuranceNotes: ensureString(plan.insuranceNotes),
    extraNotes: ensureString(plan.extraNotes),
  };
}

export function createEmptyPlan() {
  const now = new Date().toISOString();
  return normalizePlan({
    id: createPlanId(),
    title: '新方案',
    createdAt: now,
    updatedAt: now,
    adults: 2,
  });
}
