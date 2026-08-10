// src/hooks/useAuthState.ts
import { useState, useEffect, useCallback } from 'react';
import { authClient, getAuthToken, isValidJwt } from '../lib/auth';

interface AuthUser {
  /** Neon Auth user ID (internal UUID, never displayed as username) */
  id: string;
  /** Display name from Neon Auth */
  name: string;
  /** GitHub username/login (resolved from GitHub OAuth identity) */
  username?: string;
  /** GitHub user ID (numeric) */
  githubUserId?: string;
  /** Avatar URL (prefer GitHub avatar when available) */
  image?: string;
  email?: string;
  emailVerified: boolean;
  role?: 'admin' | 'mod' | 'verified' | 'user';
  stats?: {
    dotfiles: number;
    votes: number;
  };
  /** Whether GitHub identity could be resolved */
  githubIdentityAvailable: boolean;
}

interface AuthState {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

interface RawUserRecord {
  id?: string;
  name?: string;
  email?: string;
  image?: string;
  emailVerified?: boolean;
  role?: 'admin' | 'mod' | 'verified' | 'user';
  stats?: { dotfiles: number; votes: number };
}

interface RawSessionRecord {
  token?: string;
  accessToken?: string;
  access_token?: string;
  sessionToken?: string;
}

interface RawAccountRecord {
  providerId?: string;
  accountId?: string;
  user?: RawUserRecord;
}

/**
 * Extract GitHub username from Neon Auth linked accounts.
 * Neon Auth uses better-auth under the hood, which stores OAuth identities
 * in an `accounts` table with providerId and accountId.
 *
 * For GitHub OAuth:
 * - providerId: "github"
 * - accountId: GitHub user ID (numeric string)
 *
 * We then need to fetch the GitHub username from the GitHub API using the accountId.
 */
async function resolveGitHubIdentity(): Promise<{
  githubUsername?: string;
  githubUserId?: string;
  githubAvatar?: string;
  githubIdentityAvailable: boolean;
}> {
  try {
    // Try to get linked accounts from Neon Auth
    // The authClient exposes better-auth's listAccounts method
    const client = authClient as unknown as {
      listAccounts?: () => Promise<RawAccountRecord[]>;
    };

    if (typeof client.listAccounts === 'function') {
      const accounts = await client.listAccounts();
      const githubAccount = accounts?.find(
        (a: RawAccountRecord) => a.providerId === 'github'
      );

      if (githubAccount?.accountId) {
        // accountId is the GitHub user ID (numeric)
        const githubUserId = githubAccount.accountId;

        // Fetch GitHub profile to get the username
        const response = await fetch(
          `https://api.github.com/user/${githubUserId}`,
          {
            headers: {
              Accept: 'application/vnd.github+json',
            },
          }
        );

        if (response.ok) {
          const ghUser = await response.json();
          return {
            githubUsername: ghUser.login,
            githubUserId: String(ghUser.id),
            githubAvatar: ghUser.avatar_url,
            githubIdentityAvailable: true,
          };
        }

        // If GitHub API fails, we still know the userId
        return {
          githubUserId,
          githubIdentityAvailable: false,
        };
      }
    }
  } catch {
    // GitHub identity resolution failed
  }

  return { githubIdentityAvailable: false };
}

function extractSession(result: unknown): {
  user: AuthUser | null;
  token: string | null;
} | null {
  if (!result || typeof result !== 'object') return null;

  const r = result as Record<string, unknown>;

  // Pattern 1: { data: { user, session } }
  if (r.data && typeof r.data === 'object' && r.data !== null) {
    const d = r.data as Record<string, unknown>;
    if (d.user) {
      const session = (d.session as RawSessionRecord) ?? {};
      const u = d.user as RawUserRecord;

      return {
        user: {
          id: u.id || '',
          name: u.name || 'Anonymous',
          email: u.email,
          image: u.image,
          emailVerified: Boolean(u.emailVerified),
          role: u.role ?? 'user',
          stats: u.stats ?? { dotfiles: 0, votes: 0 },
          githubIdentityAvailable: false,
        },
        token:
          session.token ??
          session.accessToken ??
          session.access_token ??
          session.sessionToken ??
          null,
      };
    }
  }

  // Pattern 2: { user, session } directly
  if (r.user) {
    const session = (r.session as RawSessionRecord) ?? {};
    const u = r.user as RawUserRecord;

    return {
      user: {
        id: u.id || '',
        name: u.name || 'Anonymous',
        email: u.email,
        image: u.image,
        emailVerified: Boolean(u.emailVerified),
        role: u.role ?? 'user',
        stats: u.stats ?? { dotfiles: 0, votes: 0 },
        githubIdentityAvailable: false,
      },
      token:
        session.token ??
        session.accessToken ??
        session.access_token ??
        session.sessionToken ??
        null,
    };
  }

  return null;
}

export function useAuthState() {
  const [state, setState] = useState<AuthState>({
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: true,
    error: null,
  });

  const refresh = useCallback(async () => {
    try {
      const result = await authClient.getSession();
      const extracted = extractSession(result);

      // Get the JWT token for API requests
      // This uses the proper getJWTToken function from Neon Auth
      let jwtToken: string | null = null;
      try {
        jwtToken = await getAuthToken();
        // Validate it's a proper JWT
        if (jwtToken && !isValidJwt(jwtToken)) {
          console.warn('[Auth] Token is not a valid JWT, discarding');
          jwtToken = null;
        }
      } catch (tokenErr) {
        console.warn('[Auth] Failed to get JWT token:', tokenErr);
      }

      if (extracted?.user) {
        // Try to resolve GitHub identity from linked accounts
        const githubIdentity = await resolveGitHubIdentity();

        setState({
          user: {
            ...extracted.user,
            ...githubIdentity,
            // Prefer GitHub avatar if available
            image: githubIdentity.githubAvatar || extracted.user.image,
          },
          token: jwtToken,
          isAuthenticated: true,
          isLoading: false,
          error: null,
        });
      } else {
        setState({
          user: null,
          token: jwtToken, // May have anonymous token
          isAuthenticated: false,
          isLoading: false,
          error: null,
        });
      }
    } catch (err) {
      setState({
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
        error: err instanceof Error ? err.message : 'SESSION_FETCH_FAILED',
      });
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      refresh();
    }, 0);
    return () => clearTimeout(timer);
  }, [refresh]);

  const signOut = useCallback(async () => {
    try {
      await authClient.signOut();
    } catch {
      // Ignore sign-out errors
    }
    setState({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
    });
  }, []);

  return { ...state, refresh, signOut };
}
