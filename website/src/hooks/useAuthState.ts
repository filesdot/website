// src/hooks/useAuthState.ts
import { useState, useEffect, useCallback } from 'react';
import { authClient } from '../lib/auth';

// -------------------------------------------------------
// Types berdasarkan struktur yang terungkap dari error
// -------------------------------------------------------
interface AuthUser {
  id: string;
  name: string;
  username?: string
  email?: string;
  image?: string;
  emailVerified: boolean;
  role?: 'admin' | 'mod' | 'verified' | 'user';
  stats?: {
    dotfiles: number;
    votes: number;
   // comments: number;
   // favorites: number;
   // reposts: number;
  }
}

interface AuthState {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

// -------------------------------------------------------
// Helper: Ekstrak data dari Result type SDK (Data | Error)
// SDK mengembalikan pola Data<{ user, session }> | Error$1
// -------------------------------------------------------
function extractSession(result: unknown): {
  user: AuthUser | null;
  token: string | null;
} | null {
  if (!result || typeof result !== 'object') return null;

  const r = result as Record<string, unknown>;

  // Pola 1: { data: { user, session } } — Data variant
  if (r.data && typeof r.data === 'object' && r.data !== null) {
    const d = r.data as Record<string, unknown>;
    if (d.user) {
      const session = (d.session as Record<string, unknown>) ?? {};
      const u = d.user as any; // 🛠️ Cast once for cleaner access
      
      return {
        user: {
          id: u.id,
          name: u.name,
          email: u.email,
          image: u.image,
          emailVerified: u.emailVerified,
          role: u.role ?? 'user', // 🛠️ Extract role (fallback to 'user')
          stats: u.stats ?? { dotfiles: 0, votes: 0 }, // 🛠️ Extract stats
        },
        token:
          (session as any).token ??
          (session as any).accessToken ??
          (session as any).access_token ??
          (session as any).sessionToken ??
          null,
      };
    }
  }

  // Pola 2: { user, session } langsung tanpa wrapper
  if (r.user) {
    const session = (r.session as Record<string, unknown>) ?? {};
    const u = r.user as any; // 🛠️ Cast once for cleaner access
    
    return {
      user: {
        id: u.id,
        name: u.name,
        email: u.email,
        image: u.image,
        emailVerified: u.emailVerified,
        role: u.role ?? 'user', // 🛠️ Extract role (fallback to 'user')
        stats: u.stats ?? { dotfiles: 0, votes: 0 }, // 🛠️ Extract stats
      },
      token:
        (session as any).token ??
        (session as any).accessToken ??
        (session as any).access_token ??
        (session as any).sessionToken ??
        null,
    };
  }

  return null;
}

// -------------------------------------------------------
// Hook utama
// -------------------------------------------------------
export function useAuthState() {
  const [state, setState] = useState<AuthState>({
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: true,
    error: null,
  });

  const refresh = useCallback(async () => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));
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
    refresh();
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