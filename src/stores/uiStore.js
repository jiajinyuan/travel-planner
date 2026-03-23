import { defineStore } from 'pinia';

export const useUiStore = defineStore('ui', {
  state: () => ({
    loading: false,
    templateDialogVisible: false,
    resourcePickerVisible: false,
  }),
  actions: {
    setLoading(value) {
      this.loading = value;
    },
  },
});
