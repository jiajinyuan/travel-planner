import { defineStore } from 'pinia';

import { resourceService } from '../services/resources.js';

export const RESOURCE_CATEGORY_OPTIONS = ['hotels', 'attractions', 'vehicles', 'insurances'];

export const useResourceStore = defineStore('resource', {
  state: () => ({
    categories: {
      hotels: [],
      attractions: [],
      vehicles: [],
      insurances: [],
    },
    loading: false,
  }),
  actions: {
    async fetchCategory(category) {
      this.loading = true;
      try {
        this.categories[category] = await resourceService.list(category);
      } finally {
        this.loading = false;
      }
    },
    async fetchAll() {
      for (const category of RESOURCE_CATEGORY_OPTIONS) {
        // eslint-disable-next-line no-await-in-loop
        await this.fetchCategory(category);
      }
    },
  },
});
