// src/components/Navbar.tsx
import { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuthState } from '../hooks/useAuthState';
import { useTheme } from '../hooks/useTheme';
import { UserAvatar } from './UserAvatar';
import { DotlibLogo } from './DotlibLogo';
import { Icon } from './Icon';
import {
  faHouse,
  faCompass,
  faRss,
  faFolderOpen,
  faMagnifyingGlass,
  faMoon,
  faSun,
  faTags,
  faGithub,
} from '../lib/faIcons';

export function Navbar() {
  const { isAuthenticated, isLoading } = useAuthState();
  const { toggleTheme, theme } = useTheme();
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
            <DotlibLogo size={28} />
            <span className="dotlib-brand__name">Dotlib</span>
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
            <Icon icon={faCompass} size="xs" /> Explore
          </NavLink>
          <NavLink
            to="/feed"
            className={({ isActive }) =>
              `dotlib-nav__link ${isActive ? 'dotlib-nav__link--active' : ''}`
            }
          >
            <Icon icon={faRss} size="xs" /> Feed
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
            <Icon icon={faFolderOpen} size="xs" /> Dotfiles
          </NavLink>
          <NavLink
            to="/posts"
            className={({ isActive }) =>
              `dotlib-nav__link ${isActive ? 'dotlib-nav__link--active' : ''}`
            }
          >
            <Icon icon={faTags} size="xs" /> Posts
          </NavLink>
          <NavLink
            to="/tags"
            className={({ isActive }) =>
              `dotlib-nav__link ${isActive ? 'dotlib-nav__link--active' : ''}`
            }
          >
            <Icon icon={faTags} size="xs" /> Tags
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
              placeholder="Search Hyprland, Niri, tags…"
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
              <Icon icon={faMagnifyingGlass} size="xs" />
            </button>
          </form>

          <button
            onClick={toggleTheme}
            className="dotlib-btn-icon"
            title="Toggle theme"
            aria-label="Toggle theme mode"
          >
            <Icon icon={theme === 'dark' ? faSun : faMoon} />
          </button>

          {!isLoading && (
            <>
              {isAuthenticated ? (
                <UserAvatar />
              ) : (
                <Link to="/auth" className="dotlib-btn dotlib-btn--github">
                  <Icon icon={faGithub} />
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
          <span className="dotlib-mobile-nav__icon">
            <Icon icon={faHouse} />
          </span>
          <span>Home</span>
        </NavLink>
        <NavLink
          to="/explore"
          className={({ isActive }) =>
            `dotlib-mobile-nav__item ${isActive ? 'active' : ''}`
          }
        >
          <span className="dotlib-mobile-nav__icon">
            <Icon icon={faCompass} />
          </span>
          <span>Explore</span>
        </NavLink>
        <NavLink
          to="/feed"
          className={({ isActive }) =>
            `dotlib-mobile-nav__item ${isActive ? 'active' : ''}`
          }
        >
          <span className="dotlib-mobile-nav__icon">
            <Icon icon={faRss} />
          </span>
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
          <span className="dotlib-mobile-nav__icon">
            <Icon icon={faFolderOpen} />
          </span>
          <span>Dotfiles</span>
        </NavLink>
        <NavLink
          to="/search"
          className={({ isActive }) =>
            `dotlib-mobile-nav__item ${isActive ? 'active' : ''}`
          }
        >
          <span className="dotlib-mobile-nav__icon">
            <Icon icon={faMagnifyingGlass} />
          </span>
          <span>Search</span>
        </NavLink>
      </nav>
    </header>
  );
}
