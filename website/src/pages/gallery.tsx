// src/pages/gallery.tsx
import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import type { Dotfile, CreateDotfileInput } from '../types/dotfile';
import { fetchDotfiles, createDotfile, deleteDotfile } from '../lib/api';
import { useAuthState } from '../hooks/useAuthState';
import { DotfileCard } from '../components/DotfileCard';
import { AddDotfileModal } from '../components/AddDotfileModal';
import { UserAvatar } from '../components/UserAvatar';
import { bookmarkService } from '../services/bookmarkService';

export function Gallery() {
  const { token, user, isLoading: authLoading } = useAuthState();
  const userId = user?.id ?? null;

  const [dotfiles, setDotfiles] = useState<Dotfile[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(new Set());
  
  // 🛠️ NEW STATES: Search, Filter, Sort
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'newest' | 'top_voted'>('newest');
  const searchInputRef = useRef<HTMLInputElement>(null);

  // 🛠️ KEYBOARD SHORTCUTS
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if user is typing in an input/textarea
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        setIsModalOpen(true);
      }
      if (e.key === '/') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
      if (e.key === 'Escape') {
        setSearchQuery('');
        setActiveFilter(null);
        searchInputRef.current?.blur();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // -------------------------------------------------------
  // Data Fetching (Unchanged)
  // -------------------------------------------------------
  const loadDotfiles = useCallback(async () => {
    if (!token) return;
    setIsLoadingData(true);
    setError(null);
    try {
      const data = await fetchDotfiles(token);
      setDotfiles(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'FETCH_FAILED');
    } finally {
      setIsLoadingData(false);
    }
  }, [token]);

  const loadBookmarks = useCallback(async () => {
    if (!userId || !token) return;
    try {
      const bookmarks = await bookmarkService.getMyBookmarks(userId, token);
      const ids = new Set<string>(bookmarks.map((b: { id: string }) => b.id));
      setBookmarkedIds(ids);
    } catch (err) {
      console.error("Failed to load bookmarks:", err);
    }
  }, [userId, token]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (token) {
        loadDotfiles();
        loadBookmarks();
      } else {
        setIsLoadingData(false);
        setBookmarkedIds(new Set());
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [token, loadDotfiles, loadBookmarks]);

  // -------------------------------------------------------
  // 🛠️ NEW: Filtering & Sorting Logic (Runs in memory, extremely fast)
  // -------------------------------------------------------
  const filteredAndSortedDotfiles = useMemo(() => {
    let result = [...dotfiles];

    // 1. Text Search (Matches WM, Distro, Description, Tags)
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(df => 
        df.wm_de.toLowerCase().includes(q) ||
        df.distro.toLowerCase().includes(q) ||
        df.description?.toLowerCase().includes(q) ||
        df.tags?.some(tag => tag.toLowerCase().includes(q))
      );
    }

    // 2. Quick Filter Pills (Display Server or specific WM)
    if (activeFilter) {
      result = result.filter(df => 
        df.display_server === activeFilter || 
        df.wm_de === activeFilter
      );
    }

    // 3. Sorting
    if (sortBy === 'top_voted') {
      result.sort((a, b) => (b.votes || 0) - (a.votes || 0));
    } else {
      result.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    }

    return result;
  }, [dotfiles, searchQuery, activeFilter, sortBy]);

  // -------------------------------------------------------
  // Handlers (Unchanged)
  // -------------------------------------------------------
  async function handleCreate(input: CreateDotfileInput) {
    if (!token || !userId) throw new Error('NOT_AUTHENTICATED');
    await createDotfile(token, userId, input);
    await loadDotfiles();
  }

  async function handleDelete(id: string) {
    if (!token) return;
    if (!confirm('DELETE this dotfile entry?')) return;
    try {
      await deleteDotfile(token, id);
      setDotfiles(prev => prev.filter(d => d.id !== id));
      setBookmarkedIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(id);
        return newSet;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'DELETE_FAILED');
    }
  }

  const handleBookmarkToggle = (id: string, isNowBookmarked: boolean) => {
    setBookmarkedIds(prev => {
      const newSet = new Set(prev);
      if (isNowBookmarked) newSet.add(id);
      else newSet.delete(id);
      return newSet;
    });
  };

  // -------------------------------------------------------
  // Render
  // -------------------------------------------------------
  return (
    <div className="gallery-page">
      {/* ---- Navbar ---- */}
      <nav className="gallery-nav">
        <div className="gallery-nav__left">
          <Link to="/" className="gallery-nav__brand">⟨DOTFILES⟩</Link>
          <span className="gallery-nav__separator">::</span>
          <span className="gallery-nav__section">LIBRARY</span>
        </div>
        <div className="gallery-nav__right">
          <span className="gallery-nav__status"><span className="status-dot" /> USER_CONNECTED</span>
          <UserAvatar />
        </div>
      </nav>

      {/* ---- 🛠️ UPGRADED HEADER: Search, Sort, Filters ---- */}
      <header className="gallery-header">
        <div className="gallery-header__top">
          <div className="gallery-header__text">
            <h1 className="gallery-header__title">DOTFILES ARCHIVE</h1>
            <p className="gallery-header__subtitle">
              SHOWING {filteredAndSortedDotfiles.length} OF {dotfiles.length} ENTRIES
            </p>
          </div>
          
          <div className="gallery-header__controls">
            {/* Search Box */}
            <div className="search-box">
              <span className="search-icon">🔍</span>
              <input 
                ref={searchInputRef}
                type="text" 
                className="search-input"
                placeholder="Search WM, distro, tags... (Press '/')" 
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button className="search-clear" onClick={() => setSearchQuery('')}>×</button>
              )}
            </div>

            {/* Sort Dropdown */}
            <select 
              className="sort-select"
              value={sortBy} 
              onChange={e => setSortBy(e.target.value as 'newest' | 'top_voted')}
            >
              <option value="newest">⏱ NEWEST</option>
              <option value="top_voted">🔥 TOP VOTED</option>
            </select>

            {/* New Entry Button */}
            <button className="btn btn--primary btn--lg" onClick={() => setIsModalOpen(true)}>
              + NEW <kbd className="btn-kbd">N</kbd>
            </button>
          </div>
        </div>

        {/* Quick Filter Pills */}
        <div className="gallery-filters">
          <button className={`filter-pill ${!activeFilter ? 'active' : ''}`} onClick={() => setActiveFilter(null)}>ALL</button>
          <button className={`filter-pill ${activeFilter === 'Wayland' ? 'active' : ''}`} onClick={() => setActiveFilter('Wayland')}>🟢 WAYLAND</button>
          <button className={`filter-pill ${activeFilter === 'X11' ? 'active' : ''}`} onClick={() => setActiveFilter('X11')}>🟠 X11</button>
          
          <span className="filter-divider">|</span>
          
          <button className={`filter-pill ${activeFilter === 'Hyprland' ? 'active' : ''}`} onClick={() => setActiveFilter('Hyprland')}>Hyprland</button>
          <button className={`filter-pill ${activeFilter === 'Sway' ? 'active' : ''}`} onClick={() => setActiveFilter('Sway')}>Sway</button>
          <button className={`filter-pill ${activeFilter === 'i3' ? 'active' : ''}`} onClick={() => setActiveFilter('i3')}>i3</button>
          <button className={`filter-pill ${activeFilter === 'KDE Plasma' ? 'active' : ''}`} onClick={() => setActiveFilter('KDE Plasma')}>KDE</button>
        </div>
      </header>

      {/* ---- Error Banner ---- */}
      {error && (
        <div className="gallery-error">
          <span className="gallery-error__label">ERROR</span> {error}
          <button className="gallery-error__retry" onClick={loadDotfiles}>RETRY</button>
        </div>
      )}

      {/* ---- Content ---- */}
      <main className="gallery-content">
        {authLoading || isLoadingData ? (
          <div className="gallery-loading">
            <div className="loading-spinner" />
            <p className="loading-text">LOADING DATABASE...</p>
          </div>
        ) : dotfiles.length === 0 ? (
          // 🛠️ STATE 1: Database is completely empty
          <div className="gallery-empty">
            <div className="gallery-empty__icon">📂</div>
            <h2 className="gallery-empty__title">NO ENTRIES FOUND</h2>
            <p className="gallery-empty__desc">The archive is empty. Be the first to add your dotfiles.</p>
            <button className="btn btn--primary" onClick={() => setIsModalOpen(true)}>+ ADD FIRST ENTRY</button>
          </div>
        ) : filteredAndSortedDotfiles.length === 0 ? (
          // 🛠️ STATE 2: Database has items, but search/filter yielded 0 results
          <div className="gallery-empty">
            <div className="gallery-empty__icon">🔍</div>
            <h2 className="gallery-empty__title">NO MATCHES FOUND</h2>
            <p className="gallery-empty__desc">
              No dotfiles match your search or filter. 
              <button className="link-btn" onClick={() => { setSearchQuery(''); setActiveFilter(null); }}>Clear filters</button>
            </p>
          </div>
        ) : (
          // 🛠️ STATE 3: Normal Grid
          <div className="gallery-grid">
            {filteredAndSortedDotfiles.map(df => (
              <DotfileCard
                key={df.id}
                dotfile={df}
                isOwner={df.user_id === userId}
                onDelete={handleDelete}
                initialIsBookmarked={bookmarkedIds.has(df.id)}
                onBookmark={handleBookmarkToggle}
              />
            ))}
          </div>
        )}
      </main>

      {/* ---- Footer ---- */}
      <footer className="gallery-footer">
        <span>DOTFILES LIBRARY v0.2.0</span>
        <span>POWERED BY NEON :: REACT :: LINUX RICING</span>
      </footer>

      {/* ---- Modal ---- */}
      <AddDotfileModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSubmit={handleCreate} />
    </div>
  );
}