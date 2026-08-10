// src/pages/auth.tsx
import { Link } from 'react-router-dom';
import { authClient } from '../lib/auth';
import { Layout } from '../components/Layout';
import { useAuthState } from '../hooks/useAuthState';
import { usePageTitle } from '../hooks/usePageTitle';

export function Auth() {
  const { isAuthenticated, user, isLoading } = useAuthState();
  usePageTitle('Sign in with GitHub | Dotlib', 'Authenticate with GitHub to publish dotfiles and join community discussions.');

  const handleGitHubSignIn = async () => {
    try {
      await authClient.signIn.social({
        provider: 'github',
        callbackURL: window.location.origin,
      });
    } catch (error) {
      console.error('GitHub sign-in error:', error);
    }
  };

  return (
    <Layout hideFooter>
      <div className="auth-page">
        <div className="auth-container">
          <div className="auth-header">
            <div className="dotlib-brand__icon">
              <span className="dotlib-brand__dot dotlib-brand__dot--blue" />
              <span className="dotlib-brand__dot dotlib-brand__dot--teal" />
              <span className="dotlib-brand__dot dotlib-brand__dot--orange" />
            </div>
            <span className="auth-header__title">Dotlib Authentication</span>
          </div>

          <div className="auth-body">
            {!isLoading && isAuthenticated && user ? (
              <>
                <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--fg-primary)' }}>
                  Already Signed In
                </h2>
                <p style={{ color: 'var(--fg-secondary)', fontSize: '0.95rem', maxWidth: '320px' }}>
                  You are currently authenticated as <strong>@{user.username || user.name}</strong>.
                </p>
                <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem', width: '100%' }}>
                  <Link
                    to="/explore"
                    className="dotlib-btn dotlib-btn--primary"
                    style={{ flex: 1, justifyContent: 'center' }}
                  >
                    Explore Dotlib
                  </Link>
                  <Link
                    to={`/users/${user.username || 'anonymous'}`}
                    className="dotlib-btn dotlib-btn--secondary"
                    style={{ flex: 1, justifyContent: 'center' }}
                  >
                    My Profile
                  </Link>
                </div>
              </>
            ) : (
              <>
                <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--fg-primary)' }}>
                  Welcome to Dotlib
                </h2>
                <p style={{ color: 'var(--fg-secondary)', fontSize: '0.95rem', maxWidth: '320px' }}>
                  Sign in with GitHub to publish your Linux dotfiles, share your desktop setup, and join community discussions.
                </p>

                <button
                  onClick={handleGitHubSignIn}
                  className="dotlib-btn dotlib-btn--github"
                  style={{
                    width: '100%',
                    justifyContent: 'center',
                    padding: '0.85rem 1rem',
                    fontSize: '1rem',
                    borderRadius: 'var(--radius-sm)',
                    marginTop: '0.5rem',
                  }}
                >
                  <svg
                    style={{ width: '22px', height: '22px' }}
                    xmlns="http://www.w3.org/2000/svg"
                    fill="currentColor"
                    viewBox="0 0 16 16"
                  >
                    <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8" />
                  </svg>
                  <span>Continue with GitHub</span>
                </button>

                <p style={{ fontSize: '0.75rem', color: 'var(--fg-muted)', marginTop: '0.75rem' }}>
                  We only request public profile access to verify your developer identity.
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
