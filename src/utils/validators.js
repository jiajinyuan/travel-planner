function isBlank(value) {
  return !String(value ?? '').trim();
}

function toNumber(value) {
  const numeric = Number(value ?? 0);
  return Number.isFinite(numeric) ? numeric : NaN;
}

export function validatePlanBasics(plan = {}) {
  const errors = {};

  if (isBlank(plan.title)) {
    errors.title = '方案标题不能为空';
  }

  if (isBlank(plan.travelAgency)) {
    errors.travelAgency = '旅行社名称不能为空';
  }

  if (isBlank(plan.departure)) {
    errors.departure = '出发城市不能为空';
  }

  const { startDate, endDate } = plan;
  if (!startDate || !endDate) {
    errors.dateRange = '请填写起止日期';
  } else if (new Date(endDate) < new Date(startDate)) {
    errors.dateRange = '结束日期不能早于开始日期';
  }

  const adults = toNumber(plan.adults);
  const elderly = toNumber(plan.elderly);
  const children = toNumber(plan.children);
  if ([adults, elderly, children].some((value) => Number.isNaN(value) || value < 0)) {
    errors.travelers = '人数必须为大于等于 0 的整数';
  } else if (adults + elderly + children <= 0) {
    errors.travelers = '至少需要一位出行人';
  }

  return errors;
}

export function validatePricingItem(item = {}) {
  const errors = {};

  if (isBlank(item.category)) {
    errors.category = '报价类别不能为空';
  }

  if (isBlank(item.name)) {
    errors.name = '项目名称不能为空';
  }

  const costPrice = toNumber(item.costPrice);
  if (Number.isNaN(costPrice) || costPrice < 0) {
    errors.costPrice = '成本价必须为非负数';
  }

  const sellPrice = toNumber(item.sellPrice);
  if (Number.isNaN(sellPrice) || sellPrice < 0) {
    errors.sellPrice = '销售价必须为非负数';
  }

  const quantity = toNumber(item.quantity);
  if (Number.isNaN(quantity) || quantity <= 0) {
    errors.quantity = '数量必须大于 0';
  }

  return errors;
}
