let lastTimestampKey = '';
let lastSequence = 0;

function pad(value, length = 2) {
  return String(value).padStart(length, '0');
}

function formatTimestampKey(date) {
  return [
    date.getFullYear(),
    pad(date.getMonth() + 1),
    pad(date.getDate()),
  ].join('') + `-${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
}

export function createPlanId(now = new Date()) {
  const timestampKey = formatTimestampKey(now);

  if (timestampKey === lastTimestampKey) {
    lastSequence += 1;
  } else {
    lastTimestampKey = timestampKey;
    lastSequence = 1;
  }

  return `${timestampKey}-${pad(lastSequence)}`;
}
