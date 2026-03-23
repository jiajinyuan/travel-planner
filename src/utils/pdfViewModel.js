import { calculatePricingSummary } from './pricing.js';
import { formatDateTimeDisplay } from './dateTime.js';
import { normalizePlan } from './planNormalizer.js';

function formatTravelerSummary(plan) {
  return [
    `成人 ${plan.adults || 0} 人`,
    `老人 ${plan.elderly || 0} 人`,
    `儿童 ${plan.children || 0} 人`,
  ].join(' / ');
}

export function buildPdfViewModel(rawPlan = {}) {
  const plan = normalizePlan(rawPlan);
  const pricingSummary = calculatePricingSummary(plan.pricingItems);
  const pricingGroups = plan.pricingItems.reduce((groups, item) => {
    const key = item.category || 'custom';
    if (!groups[key]) {
      groups[key] = [];
    }
    groups[key].push({
      name: item.name,
      date: item.date,
      startDate: item.startDate,
      endDate: item.endDate,
      quantity: item.quantity,
      unit: item.unit,
      sellPrice: item.sellPrice,
      description: item.description,
      refundPolicy: item.refundPolicy,
      feeNotes: item.feeNotes,
      note: item.note,
    });
    return groups;
  }, {});

  const totalTravelers = (plan.adults || 0) + (plan.elderly || 0) + (plan.children || 0);

  return {
    id: plan.id,
    title: plan.title,
    travelAgency: plan.travelAgency,
    updatedAt: formatDateTimeDisplay(plan.updatedAt),
    dateRange: [plan.startDate, plan.endDate].filter(Boolean).join(' 至 '),
    departure: plan.departure,
    travelerSummary: formatTravelerSummary(plan),
    totalSellPrice: pricingSummary.totalSellPrice,
    totalTravelers,
    features: plan.features,
    days: plan.days.map((day) => ({
      ...day,
      activities: day.activities.filter((activity) => activity.visibleInPdf !== false),
    })),
    pricingGroups,
    pricingSummary,
    feeInclusions: plan.feeInclusions,
    feeExclusions: plan.feeExclusions,
    bookingNotes: plan.bookingNotes,
    travelGuidelines: plan.travelGuidelines,
    insuranceNotes: plan.insuranceNotes,
    extraNotes: plan.extraNotes,
  };
}
