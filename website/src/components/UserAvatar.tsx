// src/components/UserAvatar.tsx
import { useState, useRef, useEffect } from 'react';
import { useAuthState } from '../hooks/useAuthState';
import { useTheme } from '../hooks/useTheme';

export function UserAvatar() {
  const { user, signOut } = useAuthState();
  const { toggleTheme } = useTheme();

  const [menuOpen, setMenuOpen] = useState(false);
  const [localTheme, setLocalTheme] = useState<'dark' | 'light'>('dark');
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

  const handleThemeToggle = () => {
    setLocalTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
    toggleTheme();
  };

  const getRoleBadge = (role?: string) => {
    switch (role) {
      case 'admin':
        return { icon: '👑', label: 'ADMIN', color: 'var(--accent-red, #e01b24)' };
      case 'mod':
        return { icon: '🛡️', label: 'MOD', color: 'var(--accent-blue, #3584e4)' };
      case 'verified':
        return { icon: '✓', label: 'VERIFIED', color: 'var(--accent-teal, #2ec27e)' };
      default:
        return null;
    }
  };
  const roleBadge = getRoleBadge(user.role);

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
              e.currentTarget.src = 'https://github.com/ghost.png';
            }}
          />
        ) : (
          <span className="user-avatar__initials">{initials}</span>
        )}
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
                    e.currentTarget.src = 'https://github.com/ghost.png';
                  }}
                />
              ) : (
                <span className="user-avatar__menu-initials">{initials}</span>
              )}
              <div className="user-avatar__menu-text">
                <div className="user-avatar__menu-name-row">
                  <span className="user-avatar__menu-name">
                    {user.name || 'ANONYMOUS'}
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
                {user.email && (
                  <span className="user-avatar__menu-email">{user.email}</span>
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
            <a
              href={`/users/${user.username || user.id}`}
              className="user-avatar__menu-item"
              onClick={() => setMenuOpen(false)}
              role="menuitem"
            >
              <span className="item-icon">👤</span> My Profile
            </a>
            <a
              href="/bookmarks"
              className="user-avatar__menu-item"
              onClick={() => setMenuOpen(false)}
              role="menuitem"
            >
              <span className="item-icon">♥</span> Bookmarks
            </a>
            <a
              href="/settings"
              className="user-avatar__menu-item"
              onClick={() => setMenuOpen(false)}
              role="menuitem"
            >
              <span className="item-icon">⚙</span> Settings
            </a>

            <button
              className="user-avatar__menu-item"
              onClick={handleThemeToggle}
              aria-label={`Switch to ${localTheme === 'dark' ? 'light' : 'dark'} theme`}
              role="menuitem"
            >
              <span className="item-icon">{localTheme === 'dark' ? '🌙 ' : '☀️ '}</span>
              Theme: {localTheme === 'dark' ? 'Dark' : 'Light'}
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
            <span className="item-icon">↗</span> SIGN OUT
          </button>
        </div>
      )}
    </div>
  );
}
