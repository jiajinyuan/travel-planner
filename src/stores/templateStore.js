import { defineStore } from 'pinia';

import { templateService } from '../services/templates.js';

export const useTemplateStore = defineStore('template', {
  state: () => ({
    items: [],
    loading: false,
  }),
  actions: {
    async fetchTemplates() {
      this.loading = true;
      try {
        this.items = await templateService.list();
      } finally {
        this.loading = false;
      }
    },
  },
});
