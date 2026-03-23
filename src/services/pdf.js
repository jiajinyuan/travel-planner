export const pdfService = {
  previewUrl(id) {
    return `/preview/${id}`;
  },
  exportUrl(id) {
    return `/api/pdf/export/${id}`;
  },
};
