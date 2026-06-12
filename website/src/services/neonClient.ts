const API_URL = import.meta.env.VITE_NEON_DATA_API_URL;

// Helper to make authenticated PostgREST requests to Neon
export async function postgrestFetch(endpoint: string, token: string | null, options: RequestInit = {}) {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`,
    ...options.headers as Record<string, string>,
  };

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