// src/hooks/useAuthState.ts
import { useState, useEffect, useCallback } from 'react';
import { authClient } from '../lib/auth';

interface AuthUser {
  id: string;
  name: string;
  username?: string;
  email?: string;
  image?: string;
  emailVerified: boolean;
  role?: 'admin' | 'mod' | 'verified' | 'user';
  stats?: {
    dotfiles: number;
    votes: number;
  };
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

      if (extracted?.user) {
        setState({
          user: extracted.user,
          token: extracted.token,
          isAuthenticated: true,
          isLoading: false,
          error: null,
        });
      } else {
        setState({
          user: null,
          token: null,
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
