// src/lib/api.ts
import type { Dotfile, CreateDotfileInput } from '../types/dotfile';

const BASE_URL = import.meta.env.VITE_NEON_DATA_API_URL as string;

// -------------------------------------------------------
// Ambil auth token: prioritas JWT session, fallback API key
// -------------------------------------------------------
function resolveToken(sessionToken: string | null): string {
  if (sessionToken) return sessionToken;

  const apiKey = import.meta.env.VITE_NEON_DATA_API_KEY;
  if (apiKey) return apiKey;

  console.warn(
    '[api] No session token or API key available. Requests may fail with 401.'
  );
  return '';
}

// -------------------------------------------------------
// Generic fetch wrapper untuk Neon PostgREST API
// -------------------------------------------------------
async function apiRequest<T>(
  path: string,
  sessionToken: string | null,
  options: RequestInit = {}
): Promise<T> {
  const token = resolveToken(sessionToken);

  const headers: Record<string, string> = {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
    'Prefer': 'return=representation',
    ...(options.headers as Record<string, string>),
  };

  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    let message = `API_ERROR::${res.status}`;
    try {
      const body = await res.json();
      message = body.message || body.msg || body.error || message;
    } catch {
      // response body not JSON
    }
    throw new Error(message);
  }

  if (res.status === 204) return null as T;

  const data = await res.json();
  return data as T;              // ← FIX: explicit cast, bukan Array.isArray check
}

// -------------------------------------------------------
// READ — Ambil semua dotfiles
// -------------------------------------------------------
export async function fetchDotfiles(sessionToken: string | null): Promise<Dotfile[]> {
  const data = await apiRequest<Dotfile[]>(
    '/dotfiles?select=*&order=created_at.desc',
    sessionToken
  );
  return Array.isArray(data) ? data : [data];
}

// -------------------------------------------------------
// CREATE — Tambah dotfile baru
// -------------------------------------------------------
export async function createDotfile(
  sessionToken: string | null,
  userId: string,
  input: CreateDotfileInput
): Promise<Dotfile> {
  const payload = {
    ...input,
    user_id: userId,
    tags: input.tags ?? [],
  };

  return apiRequest<Dotfile>(
    '/dotfiles',
    sessionToken,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    }
  );
}

// -------------------------------------------------------
// DELETE — Hapus dotfile
// -------------------------------------------------------
export async function deleteDotfile(
  sessionToken: string | null,
  id: string
): Promise<void> {
  await apiRequest<void>(
    `/dotfiles?id=eq.${id}`,
    sessionToken,
    { method: 'DELETE' }
  );
}