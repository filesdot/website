// src/lib/urlValidator.ts

/**
 * Validates external image URLs safely.
 * Rejects dangerous protocols like javascript:, data:, file:, blob:.
 * Prefers HTTPS URLs.
 */
export function sanitizeImageUrl(url?: string | null, fallback?: string): string | undefined {
  if (!url || typeof url !== 'string') return fallback;

  const trimmed = url.trim();
  if (!trimmed) return fallback;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return trimmed;
    }
    return fallback;
  } catch {
    // If relative path or invalid URL
    if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
      return trimmed;
    }
    return fallback;
  }
}

/**
 * Validates general external links (repositories, profile links).
 */
export function sanitizeExternalUrl(url?: string | null, fallback = 'https://github.com'): string {
  if (!url || typeof url !== 'string') return fallback;

  const trimmed = url.trim();
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return trimmed;
    }
    return fallback;
  } catch {
    return fallback;
  }
}
