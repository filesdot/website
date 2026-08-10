// src/lib/auth.ts
import { createInternalNeonAuth } from '@neondatabase/neon-js/auth';

/**
 * Neon Auth client initialization.
 *
 * We use createInternalNeonAuth (not createAuthClient) because we need access
 * to the getJWTToken() function, which is NOT exposed by createAuthClient.
 *
 * createAuthClient returns only the better-auth adapter.
 * createInternalNeonAuth returns { adapter, getJWTToken }.
 */
const neonAuth = createInternalNeonAuth(
  import.meta.env.VITE_NEON_AUTH_URL,
  {
    // Enable anonymous token support for public reads
    allowAnonymous: true,
  }
);

/**
 * The better-auth adapter - exposes getSession(), signIn(), signOut(), etc.
 */
export const authClient = neonAuth.adapter;

/**
 * Get the current JWT token for authenticating with the Neon Data API.
 *
 * Returns:
 * - The authenticated user's JWT if signed in
 * - An anonymous JWT if no user is signed in (for public reads)
 * - null if no token is available
 *
 * The JWT is used as: Authorization: Bearer <token>
 */
export async function getAuthToken(): Promise<string | null> {
  try {
    // getJWTToken is a closure that already has allowAnonymous baked in
    // from the createInternalNeonAuth config
    return await neonAuth.getJWTToken();
  } catch (err) {
    console.warn('[Auth] Failed to get JWT token:', err);
    return null;
  }
}

/**
 * Check if a string looks like a valid JWT (3 base64url parts separated by dots).
 * This is a basic format check - it does NOT verify the signature.
 */
export function isValidJwt(token: unknown): token is string {
  if (typeof token !== 'string') return false;
  if (token === '') return false;
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  // Each part should be non-empty base64url
  return parts.every(part => part.length > 0 && /^[A-Za-z0-9_-]+$/.test(part));
}

/**
 * Safely decode a JWT payload for diagnostics (never log the full token).
 * Returns null if the token is not a valid JWT.
 */
export function decodeJwtPayload(token: string): Record<string, unknown> | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const payload = parts[1];
    // Add padding if needed
    const padded = payload.padEnd(payload.length + ((4 - (payload.length % 4)) % 4), '=');
    const decoded = atob(padded.replace(/-/g, '+').replace(/_/g, '/'));
    return JSON.parse(decoded) as Record<string, unknown>;
  } catch {
    return null;
  }
}

/**
 * Get safe diagnostic info about the current auth state.
 * Never exposes the full JWT token.
 */
export async function getAuthDiagnostics(): Promise<{
  hasSession: boolean;
  hasToken: boolean;
  tokenExpired: boolean | null;
  jwtIssuer: string | null;
  jwtSubject: string | null;
  jwtRole: string | null;
}> {
  const diagnostics: {
    hasSession: boolean;
    hasToken: boolean;
    tokenExpired: boolean | null;
    jwtIssuer: string | null;
    jwtSubject: string | null;
    jwtRole: string | null;
  } = {
    hasSession: false,
    hasToken: false,
    tokenExpired: null,
    jwtIssuer: null,
    jwtSubject: null,
    jwtRole: null,
  };

  try {
    const token = await getAuthToken();
    if (token) {
      diagnostics.hasToken = true;
      const payload = decodeJwtPayload(token);
      if (payload) {
        diagnostics.jwtIssuer = typeof payload.iss === 'string' ? payload.iss : null;
        diagnostics.jwtSubject = typeof payload.sub === 'string' ? payload.sub : null;
        diagnostics.jwtRole = typeof payload.role === 'string' ? payload.role : null;
        if (typeof payload.exp === 'number') {
          diagnostics.tokenExpired = Date.now() >= payload.exp * 1000;
        }
      }
    }

    const session = await authClient.getSession();
    diagnostics.hasSession = !!session.data?.session;
  } catch {
    // Ignore errors in diagnostics
  }

  return diagnostics;
}
