async function parseResponse(response) {
  const contentType = response.headers.get('content-type') || '';

  if (!response.ok) {
    if (contentType.includes('application/json')) {
      const payload = await response.json();
      throw new Error(payload.message || '请求失败');
    }
    throw new Error(await response.text());
  }

  if (contentType.includes('application/json')) {
    const payload = await response.json();
    return payload.data;
  }

  return response;
}

export async function requestJson(url, options = {}) {
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  return parseResponse(response);
}

export async function requestForm(url, formData) {
  const response = await fetch(url, {
    method: 'POST',
    body: formData,
  });
  return parseResponse(response);
}
