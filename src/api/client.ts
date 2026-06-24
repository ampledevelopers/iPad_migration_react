const CRM2_BASE = import.meta.env.DEV
  ? '/api-proxy/crm2'
  : (import.meta.env.VITE_CRM2_BASE as string);
const CRM3_BASE = import.meta.env.DEV
  ? '/api-proxy/crm3'
  : (import.meta.env.VITE_CRM3_BASE as string);

export { CRM2_BASE, CRM3_BASE };

export async function postForm<T>(
  url: string,
  fields: Record<string, string>,
): Promise<T> {
  const body = new URLSearchParams(fields).toString();

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body,
  });

  const text = await response.text();

  try {
    return JSON.parse(text) as T;
  } catch {
    throw new Error(text || 'Unexpected server response');
  }
}

export async function getJson<T>(url: string): Promise<T> {
  const response = await fetch(url);
  const text = await response.text();

  try {
    return JSON.parse(text) as T;
  } catch {
    throw new Error(text || 'Unexpected server response');
  }
}
