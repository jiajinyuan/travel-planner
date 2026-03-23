import { requestForm, requestJson } from './_http.js';

export const planService = {
  list() {
    return requestJson('/api/plans');
  },
  get(id) {
    return requestJson(`/api/plans/${id}`);
  },
  create(payload = {}) {
    return requestJson('/api/plans', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  save(id, payload) {
    return requestJson(`/api/plans/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },
  remove(id) {
    return requestJson(`/api/plans/${id}`, { method: 'DELETE' });
  },
  duplicate(id) {
    return requestJson(`/api/plans/${id}/duplicate`, { method: 'POST' });
  },
  async importJson(file, conflictMode = 'ask') {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('conflictMode', conflictMode);
    return requestForm('/api/plans/import', formData);
  },
  uploadActivityImage(planId, file) {
    const formData = new FormData();
    formData.append('file', file);
    return requestForm(`/api/plans/${planId}/activity-images`, formData);
  },
  deleteActivityImage(planId, imgPath) {
    return requestJson(`/api/plans/${planId}/activity-images`, {
      method: 'DELETE',
      body: JSON.stringify({ path: imgPath }),
    });
  },
  exportJsonUrl(id) {
    return `/api/plans/${id}/export-json`;
  },
};
