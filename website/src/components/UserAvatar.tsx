// src/components/UserAvatar.tsx
import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuthState } from '../hooks/useAuthState';
import { useTheme } from '../hooks/useTheme';
import { Icon } from './Icon';
import {
  faUser,
  faBookmark,
  faGear,
  faRightFromBracket,
  faMoon,
  faSun,
  faCrown,
  faShield,
  faCheck,
  faGithub,
} from '../lib/faIcons';

export function UserAvatar() {
  const { user, signOut } = useAuthState();
  const { toggleTheme, theme } = useTheme();

  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close menu when clicking outside or pressing Escape
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setMenuOpen(false);
      }
    }

    if (menuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  if (!user) return null;

  const initials = user.name
    ? user.name.slice(0, 2).toUpperCase()
    : user.email
      ? user.email.slice(0, 2).toUpperCase()
      : '??';

  const getRoleBadge = (role?: string) => {
    switch (role) {
      case 'admin':
        return {
          icon: <Icon icon={faCrown} size="xs" />,
          label: 'ADMIN',
          color: 'var(--accent-red)',
        };
      case 'mod':
        return {
          icon: <Icon icon={faShield} size="xs" />,
          label: 'MOD',
          color: 'var(--accent-blue)',
        };
      case 'verified':
        return {
          icon: <Icon icon={faCheck} size="xs" />,
          label: 'VERIFIED',
          color: 'var(--accent-teal)',
        };
      default:
        return null;
    }
  };
  const roleBadge = getRoleBadge(user.role);

  // Build profile URL using GitHub username if available
  // Never use the Neon Auth UUID as the profile URL
  const profileUrl = user.username ? `/users/${user.username}` : null;

  return (
    <div className="user-avatar" ref={menuRef}>
      <button
        className="user-avatar__trigger"
        onClick={() => setMenuOpen(prev => !prev)}
        title={user.name || user.email || 'User menu'}
        aria-label="Toggle user profile menu"
        aria-expanded={menuOpen}
      >
        {user.image ? (
          <img
            src={user.image}
            alt={user.name}
            className="user-avatar__img"
            onError={e => {
              e.currentTarget.style.display = 'none';
              e.currentTarget.nextElementSibling?.removeAttribute('style');
            }}
          />
        ) : null}
        <span
          className="user-avatar__initials"
          style={user.image ? { display: 'none' } : undefined}
        >
          {initials}
        </span>
      </button>

      {menuOpen && (
        <div className="user-avatar__menu" role="menu">
          <div className="user-avatar__menu-header">
            <div className="user-avatar__menu-identity">
              {user.image ? (
                <img
                  src={user.image}
                  alt={user.name}
                  className="user-avatar__menu-img"
                  onError={e => {
                    e.currentTarget.style.display = 'none';
                    e.currentTarget.nextElementSibling?.removeAttribute('style');
                  }}
                />
              ) : null}
              <span
                className="user-avatar__menu-initials"
                style={user.image ? { display: 'none' } : undefined}
              >
                {initials}
              </span>
              <div className="user-avatar__menu-text">
                <div className="user-avatar__menu-name-row">
                  <span className="user-avatar__menu-name">
                    {user.name || 'Anonymous'}
                  </span>
                  {roleBadge && (
                    <span
                      className="user-avatar__role-badge"
                      style={{ '--badge-color': roleBadge.color } as React.CSSProperties}
                      title={roleBadge.label}
                    >
                      {roleBadge.icon}
                    </span>
                  )}
                </div>
                {user.username && (
                  <span
                    className="user-avatar__menu-email"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}
                  >
                    <Icon icon={faGithub} size="xs" /> @{user.username}
                  </span>
                )}
                {user.email && !user.username && (
                  <span className="user-avatar__menu-email">{user.email}</span>
                )}
                {!user.githubIdentityAvailable && (
                  <span
                    style={{
                      fontSize: '0.7rem',
                      color: 'var(--accent-orange)',
                      marginTop: '2px',
                    }}
                  >
                    GitHub identity unavailable
                  </span>
                )}
              </div>
            </div>

            {user.stats && (
              <div className="user-avatar__stats">
                <div className="user-avatar__stat">
                  <span className="user-avatar__stat-value">{user.stats.dotfiles}</span>
                  <span className="user-avatar__stat-label">DOTFILES</span>
                </div>
                <div className="user-avatar__stat-divider" />
                <div className="user-avatar__stat">
                  <span className="user-avatar__stat-value">{user.stats.votes}</span>
                  <span className="user-avatar__stat-label">VOTES</span>
                </div>
              </div>
            )}
          </div>

          <div className="user-avatar__menu-divider" />

          <div className="user-avatar__menu-nav">
            {profileUrl ? (
              <Link
                to={profileUrl}
                className="user-avatar__menu-item"
                onClick={() => setMenuOpen(false)}
                role="menuitem"
              >
                <span className="item-icon">
                  <Icon icon={faUser} />
                </span>
                My Profile
              </Link>
            ) : (
              <span
                className="user-avatar__menu-item"
                style={{ opacity: 0.5, cursor: 'not-allowed' }}
                role="menuitem"
              >
                <span className="item-icon">
                  <Icon icon={faUser} />
                </span>
                My Profile (sign in with GitHub)
              </span>
            )}
            <Link
              to="/bookmarks"
              className="user-avatar__menu-item"
              onClick={() => setMenuOpen(false)}
              role="menuitem"
            >
              <span className="item-icon">
                <Icon icon={faBookmark} />
              </span>
              Bookmarks
            </Link>
            <Link
              to="/settings"
              className="user-avatar__menu-item"
              onClick={() => setMenuOpen(false)}
              role="menuitem"
            >
              <span className="item-icon">
                <Icon icon={faGear} />
              </span>
              Settings
            </Link>

            <button
              className="user-avatar__menu-item"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              role="menuitem"
            >
              <span className="item-icon">
                <Icon icon={theme === 'dark' ? faSun : faMoon} />
              </span>
              Theme: {theme === 'dark' ? 'Dark' : 'Light'}
            </button>
          </div>

          <div className="user-avatar__menu-divider" />

          <button
            className="user-avatar__menu-item user-avatar__menu-item--danger"
            onClick={() => {
              setMenuOpen(false);
              signOut();
            }}
            role="menuitem"
          >
            <span className="item-icon">
              <Icon icon={faRightFromBracket} />
            </span>
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}
