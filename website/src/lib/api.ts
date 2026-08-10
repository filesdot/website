// src/lib/api.ts
import type { Dotfile, CreateDotfileInput } from '../types/dotfile';
import { INITIAL_DOTFILES } from '../services/mockData';
import { getAuthToken, isValidJwt } from './auth';

const BASE_URL = import.meta.env.VITE_NEON_DATA_API_URL as string | undefined;
const STORAGE_KEY_DOTFILES = 'dotlib_dotfiles_v1';
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour for local cache

interface CachedDotfilesEntry {
  data: Dotfile[];
  timestamp: number;
}

function loadDotfilesFromStorage(allowMock: boolean): Dotfile[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_DOTFILES);
    if (saved) {
      const parsed = JSON.parse(saved) as CachedDotfilesEntry | Dotfile[];
      // Support timestamped entry or array
      if (Array.isArray(parsed)) {
        return parsed;
      }
      if (parsed.data && Array.isArray(parsed.data)) {
        if (Date.now() - parsed.timestamp < CACHE_TTL_MS || allowMock) {
          return parsed.data;
        }
      }
    }
  } catch {
    // Ignore error
  }

  // CRITICAL: In production when Neon is configured, do not inject mock data
  if (import.meta.env.PROD && BASE_URL) {
    return [];
  }

  return allowMock ? INITIAL_DOTFILES : [];
}

function saveDotfilesToStorage(list: Dotfile[]): void {
  try {
    const entry: CachedDotfilesEntry = {
      data: list,
      timestamp: Date.now(),
    };
    localStorage.setItem(STORAGE_KEY_DOTFILES, JSON.stringify(entry));
  } catch {
    // Ignore quota errors
  }
}

/**
 * Resolve the authentication token for API requests.
 *
 * For authenticated requests: returns the Neon Auth JWT.
 * For anonymous requests: returns the anonymous JWT (if allowAnonymous is true).
 * Returns null if no token is available.
 *
 * The token is validated to be a proper JWT before being used.
 */
async function resolveAuthToken(requireAuth: boolean): Promise<string | null> {
  try {
    const token = await getAuthToken();
    if (token && isValidJwt(token)) {
      return token;
    }
    if (requireAuth) {
      console.warn('[API] No valid JWT available for authenticated request');
    }
    return null;
  } catch (err) {
    console.warn('[API] Failed to resolve auth token:', err);
    return null;
  }
}

/**
 * Generic fetch wrapper for Neon PostgREST API.
 *
 * @param path - API endpoint path
 * @param requireAuth - Whether this request requires authentication
 * @param options - Additional fetch options
 */
async function apiRequest<T>(
  path: string,
  requireAuth: boolean,
  options: RequestInit = {}
): Promise<T> {
  if (!BASE_URL) {
    throw new Error('NEON_API_NOT_CONFIGURED');
  }

  // Resolve auth token (may be null for anonymous requests)
  const token = await resolveAuthToken(requireAuth);

  // Build headers - only include Authorization if we have a valid JWT
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'Prefer': 'return=representation',
    ...(options.headers as Record<string, string>),
  };

  // Only add Authorization header if we have a valid JWT
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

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
  return data as T;
}

// -------------------------------------------------------
// READ - Get all dotfiles (public read, anonymous allowed)
// -------------------------------------------------------
export async function fetchDotfiles(): Promise<Dotfile[]> {
  try {
    if (BASE_URL) {
      // Public read - no auth required, but anonymous token will be sent if available
      const data = await apiRequest<Dotfile[]>(
        '/dotfiles?select=*&order=created_at.desc',
        false // requireAuth = false (public read)
      );
      if (Array.isArray(data)) {
        saveDotfilesToStorage(data);
        return data;
      }
    }
  } catch (err) {
    console.warn('[Dotlib API] Failed to fetch dotfiles from Neon:', err);
    // In production with an API configured, fall back to cached data only if valid
    return loadDotfilesFromStorage(false);
  }

  // In preview / dev mode without Neon API configured, use mock data
  return loadDotfilesFromStorage(true);
}

// -------------------------------------------------------
// READ ONE - Get single dotfile by id or slug (public read)
// -------------------------------------------------------
export async function getDotfileById(idOrSlug: string): Promise<Dotfile | null> {
  const all = await fetchDotfiles();
  return all.find(d => d.id === idOrSlug) || null;
}

// -------------------------------------------------------
// CREATE - Add new dotfile (requires authentication)
// -------------------------------------------------------
export async function createDotfile(
  userId: string,
  input: CreateDotfileInput,
  authorMeta?: { username?: string; name?: string; image?: string }
): Promise<Dotfile> {
  if (!userId) {
    throw new Error('User must be authenticated to create a dotfile.');
  }

  const newDotfile: Dotfile = {
    id: `df-${Date.now()}`,
    user_id: userId,
    name: input.name || `${input.wm_de || 'Linux'} Setup`,
    description: input.description || 'Linux custom desktop setup.',
    repository_url: input.repository_url || input.github_url || 'https://github.com',
    github_url: input.github_url || input.repository_url || 'https://github.com',
    preview_url: input.preview_url || input.screenshot_url || 'https://images.unsplash.com/photo-1629654297299-c8506221ca97?auto=format&fit=crop&w=1200&q=80',
    screenshot_url: input.screenshot_url || input.preview_url || 'https://images.unsplash.com/photo-1629654297299-c8506221ca97?auto=format&fit=crop&w=1200&q=80',
    desktop_environment: input.desktop_environment || input.wm_de || 'Hyprland',
    window_manager: input.window_manager || input.wm_de || 'Hyprland',
    wm_de: input.wm_de || 'Hyprland',
    display_server: input.display_server || 'Wayland',
    distro: input.distro || 'Arch Linux',
    terminal: input.terminal || 'Kitty',
    shell: input.shell || 'Fish',
    editor: input.editor || 'Neovim',
    tags: input.tags ?? [],
    author_username: authorMeta?.username || 'anonymous',
    author_name: authorMeta?.name || authorMeta?.username || 'Anonymous User',
    author_image: authorMeta?.image || 'https://github.com/ghost.png',
    author: {
      name: authorMeta?.name || authorMeta?.username || 'Anonymous User',
      avatar: authorMeta?.image || 'https://github.com/ghost.png',
      username: authorMeta?.username || 'anonymous',
    },
    likes_count: 1,
    comments_count: 0,
    bookmarks_count: 0,
    votes: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  try {
    if (BASE_URL) {
      // Authenticated request - requires valid JWT
      const res = await apiRequest<Dotfile | Dotfile[]>('/dotfiles', true, {
        method: 'POST',
        body: JSON.stringify(newDotfile),
      });
      const created = Array.isArray(res) ? res[0] : res;
      if (created) {
        const all = loadDotfilesFromStorage(true);
        saveDotfilesToStorage([created, ...all]);
        return created;
      }
    }
  } catch (err) {
    console.warn('[Dotlib API] Failed to insert dotfile in Neon:', err);
    if (import.meta.env.PROD && BASE_URL) {
      throw err;
    }
  }

  const all = loadDotfilesFromStorage(true);
  saveDotfilesToStorage([newDotfile, ...all]);
  return newDotfile;
}

// -------------------------------------------------------
// UPDATE - Update dotfile (requires ownership)
// -------------------------------------------------------
export async function updateDotfile(
  id: string,
  updates: Partial<Dotfile>
): Promise<Dotfile> {
  if (!BASE_URL) {
    throw new Error('NEON_API_NOT_CONFIGURED');
  }

  try {
    // Authenticated request - requires valid JWT
    const res = await apiRequest<Dotfile | Dotfile[]>(
      `/dotfiles?id=eq.${id}`,
      true,
      {
        method: 'PATCH',
        body: JSON.stringify({ ...updates, updated_at: new Date().toISOString() }),
      }
    );
    const updated = Array.isArray(res) ? res[0] : res;
    if (updated) {
      const all = loadDotfilesFromStorage(true);
      const idx = all.findIndex(d => d.id === id);
      if (idx !== -1) {
        all[idx] = updated;
      } else {
        all.unshift(updated);
      }
      saveDotfilesToStorage(all);
      return updated;
    }
    throw new Error('Update returned no data');
  } catch (err) {
    console.warn('[Dotlib API] Failed to update dotfile in Neon:', err);
    if (import.meta.env.PROD && BASE_URL) {
      throw err;
    }
    // Fallback for dev mode
    const all = loadDotfilesFromStorage(true);
    const idx = all.findIndex(d => d.id === id);
    if (idx !== -1) {
      all[idx] = { ...all[idx], ...updates, updated_at: new Date().toISOString() };
      saveDotfilesToStorage(all);
      return all[idx];
    }
    throw err;
  }
}

// -------------------------------------------------------
// DELETE - Remove dotfile (requires ownership)
// -------------------------------------------------------
export async function deleteDotfile(id: string): Promise<void> {
  try {
    if (BASE_URL) {
      // Authenticated request - requires valid JWT
      await apiRequest<void>(`/dotfiles?id=eq.${id}`, true, {
        method: 'DELETE',
      });
    }
  } catch (err) {
    console.warn('[Dotlib API] Failed to delete dotfile in Neon:', err);
    if (import.meta.env.PROD && BASE_URL) {
      throw err;
    }
  }

  const all = loadDotfilesFromStorage(true);
  const filtered = all.filter(d => d.id !== id);
  saveDotfilesToStorage(filtered);
}
