export function formatDateTimeDisplay(value) {
  if (!value) {
    return '';
  }

  const d = new Date(value);
  if (isNaN(d.getTime())) {
    return String(value).trim();
  }

  return d
    .toLocaleString('sv-SE', { timeZone: 'Asia/Shanghai' })
    .replace('T', ' ')
    .slice(0, 19);
}
