import { defineStore } from 'pinia';

import { planService } from '../services/plans.js';

export const usePlanListStore = defineStore('planList', {
  state: () => ({
    items: [],
    loading: false,
  }),
  getters: {
    stats(state) {
      return state.items.reduce(
        (acc, item) => {
          acc.count += 1;
          acc.totalSellPrice += Number(item.totalSellPrice || 0);
          acc.totalProfit += Number(item.totalProfit || 0);
          return acc;
        },
        { count: 0, totalSellPrice: 0, totalProfit: 0 },
      );
    },
  },
  actions: {
    async fetchPlans() {
      this.loading = true;
      try {
        this.items = await planService.list();
      } finally {
        this.loading = false;
      }
    },
  },
});
