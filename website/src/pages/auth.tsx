// src/pages/auth.tsx
import { Link } from 'react-router-dom';
import { authClient } from '../lib/auth';
import { Layout } from '../components/Layout';
import { DotlibLogo } from '../components/DotlibLogo';
import { Icon } from '../components/Icon';
import { useAuthState } from '../hooks/useAuthState';
import { usePageTitle } from '../hooks/usePageTitle';
import { faGithub, faArrowRight } from '../lib/faIcons';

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

  // Build profile URL using GitHub username if available
  // Never use Neon Auth UUID as the profile URL
  const profileUrl = user?.username ? `/users/${user.username}` : null;

  return (
    <Layout hideFooter>
      <div className="auth-page">
        <div className="auth-container">
          <div className="auth-header">
            <DotlibLogo size={30} />
            <span className="auth-header__title">Dotlib Authentication</span>
          </div>

          <div className="auth-body">
            {!isLoading && isAuthenticated && user ? (
              <>
                <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--fg-primary)' }}>
                  Already Signed In
                </h2>
                <p style={{ color: 'var(--fg-secondary)', fontSize: '0.95rem', maxWidth: '320px' }}>
                  You are currently authenticated as{' '}
                  <strong>
                    @{user.username || user.name}
                  </strong>
                  {!user.githubIdentityAvailable && (
                    <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--accent-orange)', marginTop: '0.25rem' }}>
                      GitHub identity unavailable
                    </span>
                  )}
                </p>
                <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem', width: '100%' }}>
                  <Link
                    to="/explore"
                    className="dotlib-btn dotlib-btn--primary"
                    style={{ flex: 1, justifyContent: 'center' }}
                  >
                    Explore Dotlib <Icon icon={faArrowRight} size="xs" />
                  </Link>
                  {profileUrl ? (
                    <Link
                      to={profileUrl}
                      className="dotlib-btn dotlib-btn--secondary"
                      style={{ flex: 1, justifyContent: 'center' }}
                    >
                      My Profile
                    </Link>
                  ) : (
                    <span
                      className="dotlib-btn dotlib-btn--secondary"
                      style={{ flex: 1, justifyContent: 'center', opacity: 0.5 }}
                    >
                      My Profile (GitHub required)
                    </span>
                  )}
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
                  <Icon icon={faGithub} size="lg" />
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
