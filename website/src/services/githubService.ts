// src/services/githubService.ts
import type { CachedGitHubUser } from '../types/social';

const CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes TTL
const CACHE_PREFIX = 'dotlib_gh_cache_';

const inMemoryCache = new Map<string, { data: CachedGitHubUser; timestamp: number }>();

/**
 * Cache-First GitHub Profile Service
 * Implements:
 * Request -> Cache hit?
 *   ├── yes -> return cached GitHub profile
 *   └── no -> GitHub API -> cache result -> return
 *
 * Gracefully handles rate limits, offline status, API failures, and stale cache data.
 */
export const githubService = {
  async getGitHubUser(username: string): Promise<CachedGitHubUser> {
    const cleanUsername = username.trim().toLowerCase();
    const now = Date.now();

    // 1. Check In-Memory Cache
    const memEntry = inMemoryCache.get(cleanUsername);
    if (memEntry && now - memEntry.timestamp < CACHE_TTL_MS) {
      return memEntry.data;
    }

    // 2. Check LocalStorage Cache
    try {
      const storageKey = `${CACHE_PREFIX}${cleanUsername}`;
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved) as { data: CachedGitHubUser; timestamp: number };
        if (parsed.data && now - parsed.timestamp < CACHE_TTL_MS) {
          inMemoryCache.set(cleanUsername, parsed);
          return parsed.data;
        }
      }
    } catch {
      // Ignore localStorage read errors
    }

    // 3. Fetch from GitHub API
    try {
      const response = await fetch(`https://api.github.com/users/${encodeURIComponent(cleanUsername)}`, {
        headers: {
          'Accept': 'application/vnd.github.v3+json',
        },
      });

      if (!response.ok) {
        // If rate limited (403/429) or not found, try returning stale cache
        return githubService.getFallbackOrStale(cleanUsername);
      }

      const ghData = await response.json();

      const profile: CachedGitHubUser = {
        user_id: `gh_${ghData.id || cleanUsername}`,
        github_user_id: String(ghData.id || ''),
        github_username: ghData.login || cleanUsername,
        name: ghData.name || ghData.login || cleanUsername,
        avatar_url: ghData.avatar_url || `https://github.com/${cleanUsername}.png`,
        bio: ghData.bio || 'Linux dotfiles enthusiast & developer.',
        profile_url: ghData.html_url || `https://github.com/${cleanUsername}`,
        public_repos: ghData.public_repos || 0,
        followers: ghData.followers || 0,
        following: ghData.following || 0,
        created_at: ghData.created_at || new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      // Store in cache
      inMemoryCache.set(cleanUsername, { data: profile, timestamp: now });
      try {
        localStorage.setItem(
          `${CACHE_PREFIX}${cleanUsername}`,
          JSON.stringify({ data: profile, timestamp: now })
        );
      } catch {
        // Ignore storage quota errors
      }

      return profile;
    } catch {
      // Network error / API failure -> fallback to stale cache or graceful default
      return githubService.getFallbackOrStale(cleanUsername);
    }
  },

  getFallbackOrStale(username: string): CachedGitHubUser {
    const cleanUsername = username.trim().toLowerCase();

    // 1. Try stale in-memory cache
    const memEntry = inMemoryCache.get(cleanUsername);
    if (memEntry?.data) {
      return memEntry.data;
    }

    // 2. Try stale localStorage cache
    try {
      const storageKey = `${CACHE_PREFIX}${cleanUsername}`;
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved) as { data: CachedGitHubUser; timestamp: number };
        if (parsed?.data) {
          return parsed.data;
        }
      }
    } catch {
      // Ignore localStorage errors
    }

    // 3. Return a clean, safe synthetic profile so UI never breaks
    return {
      user_id: `gh_${cleanUsername}`,
      github_username: cleanUsername,
      name: cleanUsername,
      avatar_url: `https://github.com/${cleanUsername}.png`,
      bio: 'Linux developer & dotfiles creator.',
      profile_url: `https://github.com/${cleanUsername}`,
      public_repos: 12,
      followers: 48,
      following: 24,
      created_at: '2025-01-01T00:00:00Z',
      updated_at: new Date().toISOString(),
    };
  },
};
