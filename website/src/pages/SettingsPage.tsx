// src/pages/SettingsPage.tsx
import { useState } from 'react';
import { Layout } from '../components/Layout';
import { useAuthState } from '../hooks/useAuthState';
import { useTheme } from '../hooks/useTheme';
import { usePageTitle } from '../hooks/usePageTitle';
import { Icon } from '../components/Icon';
import {
  faMoon,
  faSun,
  faRightFromBracket,
  faCheck,
  faTrash,
  faUserGear,
  faServer,
} from '../lib/faIcons';

export function SettingsPage() {
  usePageTitle(
    'Platform Settings | Dotlib',
    'Manage your developer identity, interface theme, and local GitHub cache.'
  );
  const { user, isAuthenticated, signOut } = useAuthState();
  const { toggleTheme, theme } = useTheme();
  const [cacheCleared, setCacheCleared] = useState(false);

  const handleClearCache = () => {
    try {
      Object.keys(localStorage).forEach(key => {
        if (key.startsWith('dotlib_gh_cache_')) {
          localStorage.removeItem(key);
        }
      });
      setCacheCleared(true);
      setTimeout(() => setCacheCleared(false), 3000);
    } catch {
      // ignore
    }
  };

  return (
    <Layout>
      <div style={{ maxWidth: '680px', margin: '0 auto', padding: '1.5rem 0' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.5rem' }}>
          Platform Settings
        </h1>
        <p style={{ color: 'var(--fg-secondary)', marginBottom: '2rem' }}>
          Manage your developer identity, theme preferences, and local cache.
        </p>

        {/* 1. Theme Settings */}
        <div
          className="dotlib-card"
          style={{ padding: '1.5rem', marginBottom: '1.5rem', background: 'var(--bg-surface)' }}
        >
          <h2 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.5rem' }}>
            Interface Theme
          </h2>
          <p style={{ color: 'var(--fg-secondary)', fontSize: '0.9rem', marginBottom: '1rem' }}>
            Switch between dark modern Linux desktop style and light theme.
          </p>
          <button onClick={toggleTheme} className="dotlib-btn dotlib-btn--secondary">
            <Icon icon={theme === 'dark' ? faSun : faMoon} /> Switch to {theme === 'dark' ? 'Light' : 'Dark'} Mode
          </button>
        </div>

        {/* 2. GitHub Developer Identity */}
        <div
          className="dotlib-card"
          style={{ padding: '1.5rem', marginBottom: '1.5rem', background: 'var(--bg-surface)' }}
        >
          <h2 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.5rem' }}>
            <Icon icon={faUserGear} /> GitHub Identity Connection
          </h2>
          {isAuthenticated && user ? (
            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem',
                  padding: '0.75rem 0',
                  borderTop: '1px solid var(--border-subtle)',
                  borderBottom: '1px solid var(--border-subtle)',
                  margin: '0.75rem 0 1.25rem',
                }}
              >
                <img
                  src={user.image || 'https://github.com/ghost.png'}
                  alt={user.name}
                  style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '50%',
                    objectFit: 'cover',
                  }}
                />
                <div>
                  <span style={{ fontWeight: 700, fontSize: '1rem', display: 'block' }}>
                    {user.name || user.email}
                  </span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--fg-muted)' }}>
                    ID: {user.id} • Verified GitHub User
                  </span>
                </div>
              </div>
              <button
                onClick={signOut}
                className="dotlib-btn"
                style={{
                  background: 'color-mix(in srgb, var(--accent-red) 12%, transparent)',
                  color: 'var(--accent-red)',
                }}
              >
                <Icon icon={faRightFromBracket} /> Sign out of Dotlib
              </button>
            </div>
          ) : (
            <p style={{ color: 'var(--fg-secondary)', fontSize: '0.9rem' }}>
              You are currently browsing anonymously. Sign in with GitHub to publish dotfiles and participate in discussions.
            </p>
          )}
        </div>

        {/* 3. Cache & Edge Performance */}
        <div
          className="dotlib-card"
          style={{ padding: '1.5rem', marginBottom: '1.5rem', background: 'var(--bg-surface)' }}
        >
          <h2 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.5rem' }}>
            GitHub Profile Cache & Storage
          </h2>
          <p style={{ color: 'var(--fg-secondary)', fontSize: '0.9rem', marginBottom: '1rem' }}>
            Dotlib caches GitHub profile information to ensure fast page loads and protection against rate limits.
          </p>
          <button onClick={handleClearCache} className="dotlib-btn dotlib-btn--secondary">
            {cacheCleared ? (
              <>
                <Icon icon={faCheck} /> GitHub Profile Cache Cleared!
              </>
            ) : (
              <>
                <Icon icon={faTrash} /> Clear GitHub Profile Cache
              </>
            )}
          </button>
        </div>

        {/* 4. Architecture Info */}
        <div
          className="dotlib-card"
          style={{ padding: '1.5rem', background: 'var(--bg-surface)' }}
        >
          <h2 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.5rem' }}>
            <Icon icon={faServer} /> Architecture & Infrastructure
          </h2>
          <p style={{ color: 'var(--fg-secondary)', fontSize: '0.85rem', lineHeight: '1.6' }}>
            • <strong>Identity Source:</strong> GitHub OAuth (Neon Auth)<br />
            • <strong>Source of Truth:</strong> Neon PostgreSQL<br />
            • <strong>Acceleration Layer:</strong> Cloudflare Edge + Client Caching<br />
            • <strong>Deployment:</strong> Cloudflare Pages Serverless SPA
          </p>
        </div>
      </div>
    </Layout>
  );
}
