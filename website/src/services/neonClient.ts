// src/services/neonClient.ts
import { getAuthToken, isValidJwt } from '../lib/auth';

const API_URL = import.meta.env.VITE_NEON_DATA_API_URL;

/**
 * Make an authenticated request to the Neon Data API (PostgREST).
 *
 * @param endpoint - API endpoint path (e.g., '/posts?select=*')
 * @param requireAuth - Whether this request requires authentication
 * @param options - Additional fetch options
 * @returns Parsed JSON response
 */
export async function postgrestFetch(
  endpoint: string,
  requireAuth: boolean,
  options: RequestInit = {}
) {
  if (!API_URL) {
    throw new Error('NEON_API_NOT_CONFIGURED');
  }

  // Resolve auth token (may be null for anonymous requests)
  let token: string | null = null;
  try {
    token = await getAuthToken();
  } catch (err) {
    console.warn('[Neon Client] Failed to get auth token:', err);
  }

  // Build headers - only include Authorization if we have a valid JWT
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...options.headers as Record<string, string>,
  };

  // Only add Authorization header if we have a valid JWT
  if (token && isValidJwt(token)) {
    headers['Authorization'] = `Bearer ${token}`;
  } else if (requireAuth) {
    console.warn('[Neon Client] No valid JWT for authenticated request to', endpoint);
  }

  // PostgREST requires this header to return the inserted/updated data
  if (['POST', 'PATCH', 'PUT'].includes(options.method?.toUpperCase() || '')) {
    headers['Prefer'] = 'return=representation';
  }

  const response = await fetch(`${API_URL}${endpoint}`, { ...options, headers });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Neon API Error: ${response.status} - ${errorText}`);
  }

  const data = await response.json();
  return Array.isArray(data) ? data : [data];
}
