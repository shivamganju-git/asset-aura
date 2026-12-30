// Admin API calls use the same login as the rest of the admin panel (Bearer password).
export class UnauthorizedError extends Error {}

export async function adminFetch(token, url, { method = 'GET', body } = {}) {
  const res = await fetch(url, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  if (res.status === 401) {
    const data = await res.json().catch(() => ({}));
    throw new UnauthorizedError(data.error || 'The server rejected the admin password.');
  }
  return res;
}

export async function adminJson(token, url, options) {
  const res = await adminFetch(token, url, options);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}
