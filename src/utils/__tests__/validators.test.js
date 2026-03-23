import { describe, expect, it } from 'vitest';

import { validatePlanBasics, validatePricingItem } from '../validators.js';

describe('validatePlanBasics', () => {
  it('returns validation errors for missing title, invalid date range, and empty travelers', () => {
    const errors = validatePlanBasics({
      title: '',
      travelAgency: '某旅行社',
      departure: '上海',
      startDate: '2026-03-25',
      endDate: '2026-03-24',
      adults: 0,
      elderly: 0,
      children: 0,
    });

    expect(errors.title).toBeTruthy();
    expect(errors.dateRange).toBeTruthy();
    expect(errors.travelers).toBeTruthy();
  });
});

describe('validatePricingItem', () => {
  it('requires category, name, non-negative prices, and positive quantity', () => {
    const errors = validatePricingItem({
      category: '',
      name: '',
      costPrice: -1,
      sellPrice: -2,
      quantity: 0,
    });

    expect(errors.category).toBeTruthy();
    expect(errors.name).toBeTruthy();
    expect(errors.costPrice).toBeTruthy();
    expect(errors.sellPrice).toBeTruthy();
    expect(errors.quantity).toBeTruthy();
  });
});
