import { describe, expect, it } from 'vitest';

import {
  calculatePricingItemMetrics,
  calculatePricingSummary,
} from '../pricing.js';

describe('calculatePricingItemMetrics', () => {
  it('computes cost, sell, and profit for one pricing item', () => {
    expect(
      calculatePricingItemMetrics({
        costPrice: 100,
        sellPrice: 160,
        quantity: 3,
      }),
    ).toEqual({
      totalCost: 300,
      totalSellPrice: 480,
      totalProfit: 180,
    });
  });
});

describe('calculatePricingSummary', () => {
  it('aggregates totals and category summaries for pricing items', () => {
    const summary = calculatePricingSummary([
      { category: 'hotel', costPrice: 200, sellPrice: 300, quantity: 2 },
      { category: 'hotel', costPrice: 100, sellPrice: 150, quantity: 1 },
      { category: 'ticket', costPrice: 50, sellPrice: 80, quantity: 4 },
    ]);

    expect(summary.totalCost).toBe(700);
    expect(summary.totalSellPrice).toBe(1070);
    expect(summary.totalProfit).toBe(370);
    expect(summary.categorySummary.hotel.totalSellPrice).toBe(750);
    expect(summary.categorySummary.ticket.totalProfit).toBe(120);
  });
});
