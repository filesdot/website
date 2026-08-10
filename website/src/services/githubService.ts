// src/services/githubService.ts
import type { GitHubProfile, CachedGitHubUser } from '../types/social';
import { sanitizeImageUrl, sanitizeExternalUrl } from '../lib/urlValidator';

const CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes TTL
const CACHE_PREFIX = 'dotlib_gh_profile_';

const inMemoryCache = new Map<string, { data: GitHubProfile; timestamp: number }>();

/**
 * Raw GitHub API response shape (only fields we use).
 */
interface GitHubApiUser {
  login: string;
  id: number;
  avatar_url: string;
  html_url: string;
  name: string | null;
  company: string | null;
  blog: string | null;
  location: string | null;
  email: string | null;
  bio: string | null;
  public_repos: number;
  public_gists: number;
  followers: number;
  following: number;
  created_at: string;
  updated_at: string;
}

/**
 * Cache-First GitHub Profile Service
 *
 * Architecture:
 *   Request -> In-memory cache hit & fresh?
 *     ├── yes -> return cached GitHub profile
 *     └── no -> localStorage cache hit & fresh?
 *         ├── yes -> return cached GitHub profile
 *         └── no -> GitHub API
 *             ├── 200 -> cache result -> return real profile
 *             ├── 404 -> return null (user not found)
 *             ├── 403/429 -> return stale cache if available, else null
 *             └── network error -> return stale cache if available, else null
 *
 * NEVER generates fake GitHub profile data.
 * NEVER uses Neon UUID as GitHub username.
 */
export const githubService = {
  /**
   * Fetch a GitHub user profile by username.
   * Returns the real GitHub profile, or null if unavailable.
   */
  async getGitHubUser(username: string): Promise<GitHubProfile | null> {
    const cleanUsername = username.trim().toLowerCase();
    if (!cleanUsername) return null;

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
        const parsed = JSON.parse(saved) as { data: GitHubProfile; timestamp: number };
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
      const response = await fetch(
        `https://api.github.com/users/${encodeURIComponent(cleanUsername)}`,
        {
          headers: {
            Accept: 'application/vnd.github+json',
          },
        }
      );

      if (response.status === 404) {
        // User does not exist on GitHub
        return null;
      }

      if (!response.ok) {
        // 403 (rate limit), 429 (too many requests), or other error
        // Try returning stale cache if available
        return githubService.getStaleCache(cleanUsername);
      }

      const ghData: GitHubApiUser = await response.json();

      const profile: GitHubProfile = {
        user_id: `gh_${ghData.id}`,
        github_user_id: ghData.id,
        github_username: ghData.login,
        name: ghData.name || ghData.login,
        avatar_url: sanitizeImageUrl(ghData.avatar_url) || `https://github.com/${ghData.login}.png`,
        profile_url: sanitizeExternalUrl(ghData.html_url, `https://github.com/${ghData.login}`),
        bio: ghData.bio || '',
        company: ghData.company || null,
        location: ghData.location || null,
        blog: ghData.blog || null,
        public_repos: ghData.public_repos || 0,
        public_gists: ghData.public_gists || 0,
        followers: ghData.followers || 0,
        following: ghData.following || 0,
        created_at: ghData.created_at,
        updated_at: ghData.updated_at,
        cached_at: new Date().toISOString(),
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
      // Network error / API failure -> try stale cache
      return githubService.getStaleCache(cleanUsername);
    }
  },

  /**
   * Return stale cache data if available, otherwise null.
   * Used as fallback when GitHub API is unreachable or rate-limited.
   */
  getStaleCache(username: string): GitHubProfile | null {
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
        const parsed = JSON.parse(saved) as { data: GitHubProfile; timestamp: number };
        if (parsed?.data) {
          return parsed.data;
        }
      }
    } catch {
      // Ignore localStorage errors
    }

    // 3. No cache available - return null (caller should handle "unavailable" state)
    return null;
  },

  /**
   * Clear all cached GitHub profiles (in-memory + localStorage).
   */
  clearCache(): void {
    inMemoryCache.clear();
    try {
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(CACHE_PREFIX)) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach(key => localStorage.removeItem(key));
    } catch {
      // Ignore storage errors
    }
  },

  /**
   * Backward-compatible alias.
   * @deprecated Use getGitHubUser instead.
   */
  async getFallbackOrStale(username: string): Promise<CachedGitHubUser | null> {
    return githubService.getStaleCache(username);
  },
};
