// src/components/Navbar.tsx
import { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuthState } from '../hooks/useAuthState';
import { useTheme } from '../hooks/useTheme';
import { UserAvatar } from './UserAvatar';

export function Navbar() {
  const { isAuthenticated, isLoading } = useAuthState();
  const { toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Keyboard shortcut '/' to focus search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key === '/') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <header className="dotlib-navbar">
      <div className="dotlib-navbar__container">
        {/* Brand / Logo */}
        <div className="dotlib-navbar__left">
          <Link to="/" className="dotlib-brand" aria-label="Dotlib Home">
            <div className="dotlib-brand__icon">
              <span className="dotlib-brand__dot dotlib-brand__dot--blue" />
              <span className="dotlib-brand__dot dotlib-brand__dot--teal" />
              <span className="dotlib-brand__dot dotlib-brand__dot--orange" />
            </div>
            <span className="dotlib-brand__name">Dotlib</span>
            <span className="dotlib-brand__badge">LINUX COMMUNITY</span>
          </Link>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="dotlib-navbar__nav" aria-label="Main Navigation">
          <NavLink
            to="/explore"
            className={({ isActive }) =>
              `dotlib-nav__link ${isActive ? 'dotlib-nav__link--active' : ''}`
            }
          >
            Explore
          </NavLink>
          <NavLink
            to="/feed"
            className={({ isActive }) =>
              `dotlib-nav__link ${isActive ? 'dotlib-nav__link--active' : ''}`
            }
          >
            Feed
          </NavLink>
          <NavLink
            to="/dotfiles"
            className={({ isActive }) =>
              `dotlib-nav__link ${
                isActive || location.pathname === '/gallery'
                  ? 'dotlib-nav__link--active'
                  : ''
              }`
            }
          >
            Dotfiles
          </NavLink>
          <NavLink
            to="/posts"
            className={({ isActive }) =>
              `dotlib-nav__link ${isActive ? 'dotlib-nav__link--active' : ''}`
            }
          >
            Posts
          </NavLink>
          <NavLink
            to="/tags"
            className={({ isActive }) =>
              `dotlib-nav__link ${isActive ? 'dotlib-nav__link--active' : ''}`
            }
          >
            Tags
          </NavLink>
        </nav>

        {/* Right Actions: Search, Theme, Auth */}
        <div className="dotlib-navbar__right">
          <form
            onSubmit={handleSearchSubmit}
            className="dotlib-search-bar"
            role="search"
          >
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search dotfiles, WMs, tags (/)"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="dotlib-search-bar__input"
              aria-label="Search Dotlib"
            />
            <button
              type="submit"
              className="dotlib-search-bar__btn"
              aria-label="Submit search"
            >
              🔍
            </button>
          </form>

          <button
            onClick={toggleTheme}
            className="dotlib-btn-icon"
            title="Toggle theme"
            aria-label="Toggle theme mode"
          >
            <span>🌓</span>
          </button>

          {!isLoading && (
            <>
              {isAuthenticated ? (
                <UserAvatar />
              ) : (
                <Link to="/auth" className="dotlib-btn dotlib-btn--github">
                  <svg
                    className="dotlib-btn__icon"
                    viewBox="0 0 16 16"
                    fill="currentColor"
                  >
                    <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8" />
                  </svg>
                  <span>Sign in</span>
                </Link>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="dotlib-mobile-nav" aria-label="Mobile Navigation">
        <NavLink
          to="/"
          className={({ isActive }) =>
            `dotlib-mobile-nav__item ${
              isActive && location.pathname === '/' ? 'active' : ''
            }`
          }
        >
          <span className="dotlib-mobile-nav__icon">🏠</span>
          <span>Home</span>
        </NavLink>
        <NavLink
          to="/explore"
          className={({ isActive }) =>
            `dotlib-mobile-nav__item ${isActive ? 'active' : ''}`
          }
        >
          <span className="dotlib-mobile-nav__icon">🧭</span>
          <span>Explore</span>
        </NavLink>
        <NavLink
          to="/feed"
          className={({ isActive }) =>
            `dotlib-mobile-nav__item ${isActive ? 'active' : ''}`
          }
        >
          <span className="dotlib-mobile-nav__icon">💬</span>
          <span>Feed</span>
        </NavLink>
        <NavLink
          to="/dotfiles"
          className={({ isActive }) =>
            `dotlib-mobile-nav__item ${
              isActive || location.pathname === '/gallery' ? 'active' : ''
            }`
          }
        >
          <span className="dotlib-mobile-nav__icon">📦</span>
          <span>Dotfiles</span>
        </NavLink>
        <NavLink
          to="/search"
          className={({ isActive }) =>
            `dotlib-mobile-nav__item ${isActive ? 'active' : ''}`
          }
        >
          <span className="dotlib-mobile-nav__icon">🔍</span>
          <span>Search</span>
        </NavLink>
      </nav>
    </header>
  );
}
