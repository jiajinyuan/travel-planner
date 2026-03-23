function normalizeNumber(value) {
  const numeric = Number(value ?? 0);
  return Number.isFinite(numeric) ? numeric : 0;
}

export function calculatePricingItemMetrics(item = {}) {
  const costPrice = normalizeNumber(item.costPrice);
  const sellPrice = normalizeNumber(item.sellPrice);
  const quantity = normalizeNumber(item.quantity);

  return {
    totalCost: costPrice * quantity,
    totalSellPrice: sellPrice * quantity,
    totalProfit: (sellPrice - costPrice) * quantity,
  };
}

export function calculatePricingSummary(items = []) {
  return items.reduce(
    (summary, item) => {
      const category = item.category || 'custom';
      const metrics = calculatePricingItemMetrics(item);
      const bucket =
        summary.categorySummary[category] ||
        (summary.categorySummary[category] = {
          count: 0,
          totalCost: 0,
          totalSellPrice: 0,
          totalProfit: 0,
        });

      bucket.count += 1;
      bucket.totalCost += metrics.totalCost;
      bucket.totalSellPrice += metrics.totalSellPrice;
      bucket.totalProfit += metrics.totalProfit;

      summary.totalCost += metrics.totalCost;
      summary.totalSellPrice += metrics.totalSellPrice;
      summary.totalProfit += metrics.totalProfit;
      return summary;
    },
    {
      totalCost: 0,
      totalSellPrice: 0,
      totalProfit: 0,
      categorySummary: {},
    },
  );
}
