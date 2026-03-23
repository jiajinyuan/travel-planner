import { requestJson } from './_http.js';

export const templateService = {
  list() {
    return requestJson('/api/templates');
  },
  get(templateId) {
    return requestJson(`/api/templates/${templateId}`);
  },
  create(payload) {
    return requestJson('/api/templates', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  update(templateId, payload) {
    return requestJson(`/api/templates/${templateId}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },
  remove(templateId) {
    return requestJson(`/api/templates/${templateId}`, { method: 'DELETE' });
  },
  createPlan(templateId, payload = {}) {
    return requestJson(`/api/templates/${templateId}/create-plan`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
};
