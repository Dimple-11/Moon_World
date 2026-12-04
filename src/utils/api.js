const rawBase = import.meta.env.VITE_API_URL || '';
export const API_BASE = rawBase.replace(/\/+$/, '');

export function apiUrl(path) {
  if (!path.startsWith('/')) return `${API_BASE}/${path}`;
  return `${API_BASE}${path}`;
}

/**
 * Safely parse JSON responses so HTML fallback pages on static hosting
 * never throw SyntaxError ("Unexpected token '<'").
 */
export async function safeJson(res) {
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error('Backend API is not available in this environment.');
  }
  return res.json();
}
