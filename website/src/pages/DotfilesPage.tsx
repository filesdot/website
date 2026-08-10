// src/pages/DotfilesPage.tsx
import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { DotfileCard } from '../components/DotfileCard';
import { AddDotfileModal } from '../components/AddDotfileModal';
import { fetchDotfiles, createDotfile, deleteDotfile } from '../lib/api';
import { useAuthState } from '../hooks/useAuthState';
import { usePageTitle } from '../hooks/usePageTitle';
import { Icon } from '../components/Icon';
import { EcosystemLogo } from '../lib/ecosystem';
import {
  faPlus,
  faFolderOpen,
  faRotateRight,
} from '../lib/faIcons';
import type { Dotfile, CreateDotfileInput } from '../types/dotfile';

const ECOSYSTEM_TABS = [
  'All',
  'Hyprland',
  'Niri',
  'Sway',
  'Wayland',
  'Neovim',
  'Waybar',
  'Kitty',
  'Alacritty',
  'Fish',
  'Zsh',
  'Tmux',
  'Rofi',
  'Wofi',
  'Dunst',
];

export function DotfilesPage() {
  usePageTitle(
    'Dotfiles Directory | Dotlib',
    'Explore Wayland and X11 configurations, window managers, and developer setups across Hyprland, Niri, Sway, Neovim, and Kitty.'
  );
  const { token, user, isAuthenticated } = useAuthState();
  const userId = user?.id ?? null;

  const [dotfiles, setDotfiles] = useState<Dotfile[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEcosystem, setSelectedEcosystem] = useState('All');
  const [sortBy, setSortBy] = useState<'newest' | 'top_voted'>('newest');

  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    async function loadData() {
      setIsLoadingData(true);
      try {
        const data = await fetchDotfiles(token);
        setDotfiles(data);
      } catch (err) {
        console.error('Error loading dotfiles:', err);
      } finally {
        setIsLoadingData(false);
      }
    }
    loadData();
  }, [token]);

  const handleCreateDotfile = async (input: CreateDotfileInput) => {
    if (!userId) return;
    const newDf = await createDotfile(token, userId, input, {
      username: user?.username || user?.name,
      name: user?.name,
      image: user?.image,
    });
    setDotfiles(prev => [newDf, ...prev]);
  };

  const handleDeleteDotfile = async (id: string) => {
    if (!window.confirm('Delete this dotfile configuration?')) return;
    try {
      await deleteDotfile(token, id);
      setDotfiles(prev => prev.filter(d => d.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const filtered = dotfiles.filter(df => {
    if (selectedEcosystem !== 'All') {
      const e = selectedEcosystem.toLowerCase();
      const matchWm = (df.window_manager || df.wm_de || '').toLowerCase().includes(e);
      const matchServer = (df.display_server || '').toLowerCase().includes(e);
      const matchEditor = (df.editor || '').toLowerCase().includes(e);
      const matchTerminal = (df.terminal || '').toLowerCase().includes(e);
      const matchShell = (df.shell || '').toLowerCase().includes(e);
      const matchTag = (df.tags || []).some(t => t.toLowerCase().includes(e));
      if (!matchWm && !matchServer && !matchEditor && !matchTerminal && !matchShell && !matchTag) {
        return false;
      }
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const name = (df.name || df.wm_de || '').toLowerCase();
      const desc = (df.description || '').toLowerCase();
      const author = (df.author_username || df.author_name || '').toLowerCase();
      return name.includes(q) || desc.includes(q) || author.includes(q);
    }
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === 'top_voted') {
      return (b.votes || b.likes_count || 0) - (a.votes || a.likes_count || 0);
    }
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });

  return (
    <Layout>
      <div style={{ padding: '1.5rem 0' }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            marginBottom: '1.5rem',
          }}
        >
          <div>
            <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>Dotfiles Directory</h1>
            <p style={{ color: 'var(--fg-secondary)' }}>
              Explore Wayland and X11 configurations, Window Managers, and developer setups.
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value as 'newest' | 'top_voted')}
              style={{ fontSize: '0.875rem' }}
            >
              <option value="newest">Sort by: Newest</option>
              <option value="top_voted">Sort by: Most Liked</option>
            </select>

            {isAuthenticated ? (
              <button
                onClick={() => setIsModalOpen(true)}
                className="dotlib-btn dotlib-btn--primary"
              >
                <Icon icon={faPlus} /> Publish Dotfile
              </button>
            ) : (
              <Link
                to="/auth"
                className="dotlib-btn dotlib-btn--primary"
                style={{ opacity: 0.9 }}
              >
                <Icon icon={faPlus} /> Publish Dotfile
              </Link>
            )}
          </div>
        </div>

        {/* Search & Filter Strip */}
        <div style={{ marginBottom: '1.5rem' }}>
          <input
            ref={searchInputRef}
            type="text"
            placeholder="Search dotfiles in directory (Hyprland, Niri, author, keyword)..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            style={{
              width: '100%',
              maxWidth: '480px',
              padding: '0.65rem 1rem',
              marginBottom: '1rem',
              borderRadius: 'var(--radius-sm)',
            }}
          />

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '0.45rem',
              paddingBottom: '0.75rem',
              borderBottom: '1px solid var(--border-subtle)',
            }}
          >
            {ECOSYSTEM_TABS.map(item => (
              <button
                key={item}
                onClick={() => setSelectedEcosystem(item)}
                className="dotlib-tag-pill"
                style={{
                  padding: '0.4rem 0.85rem',
                  background:
                    selectedEcosystem === item ? 'var(--accent)' : 'var(--bg-surface-2)',
                  color: selectedEcosystem === item ? '#fff' : 'var(--fg-secondary)',
                  borderColor:
                    selectedEcosystem === item ? 'var(--accent)' : 'var(--border-subtle)',
                }}
              >
                <EcosystemLogo name={item} />
                {item}
              </button>
            ))}
          </div>
        </div>

        {/* Grid View */}
        {isLoadingData ? (
          <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--fg-muted)' }}>
            Loading dotfiles directory...
          </div>
        ) : sorted.length > 0 ? (
          <div className="dotlib-grid">
            {sorted.map(df => (
              <DotfileCard
                key={df.id}
                dotfile={df}
                isOwner={userId === df.user_id}
                onDelete={handleDeleteDotfile}
              />
            ))}
          </div>
        ) : (
          <div className="dotlib-empty">
            <div className="dotlib-empty__icon">
              <Icon icon={faFolderOpen} />
            </div>
            <h3 className="dotlib-empty__title">No dotfiles found</h3>
            <p className="dotlib-empty__desc">
              No setups match your filter ({selectedEcosystem}) or search query ({searchQuery}).
            </p>
            <button
              onClick={() => {
                setSelectedEcosystem('All');
                setSearchQuery('');
              }}
              className="dotlib-btn dotlib-btn--secondary"
            >
              <Icon icon={faRotateRight} /> Reset filters
            </button>
          </div>
        )}

        {/* Modal */}
        <AddDotfileModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSubmit={handleCreateDotfile}
        />
      </div>
    </Layout>
  );
}
