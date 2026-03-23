import { requestJson } from './_http.js';

export const resourceService = {
  list(category) {
    return requestJson(`/api/resources/${category}`);
  },
  create(category, payload) {
    return requestJson(`/api/resources/${category}`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  update(category, id, payload) {
    return requestJson(`/api/resources/${category}/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },
  remove(category, id) {
    return requestJson(`/api/resources/${category}/${id}`, {
      method: 'DELETE',
    });
  },
};
