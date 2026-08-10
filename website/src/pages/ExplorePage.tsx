// src/pages/ExplorePage.tsx
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { DotfileCard } from '../components/DotfileCard';
import { fetchDotfiles } from '../lib/api';
import { socialService } from '../services/socialService';
import { useAuthState } from '../hooks/useAuthState';
import { usePageTitle } from '../hooks/usePageTitle';
import { Icon } from '../components/Icon';
import {
  faHeart,
  faComment,
  faArrowRight,
  faFolderOpen,
  faCircleInfo,
} from '../lib/faIcons';
import type { Dotfile } from '../types/dotfile';
import type { SocialPost, SocialTag } from '../types/social';

const QUICK_FILTERS = [
  'All',
  'Hyprland',
  'Niri',
  'Sway',
  'Wayland',
  'Neovim',
  'Waybar',
  'Fedora',
  'Arch',
  'NixOS',
];

export function ExplorePage() {
  usePageTitle(
    'Explore Linux Dotfiles & Setups | Dotlib',
    'Discover modular Linux configurations, desktop setups, and community discussions across Hyprland, Niri, Sway, Waybar, Neovim, and Wayland.'
  );
  const { user, token } = useAuthState();
  const [activeTab, setActiveTab] = useState<'dotfiles' | 'posts' | 'tags'>('dotfiles');
  const [selectedFilter, setSelectedFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const [dotfiles, setDotfiles] = useState<Dotfile[]>([]);
  const [posts, setPosts] = useState<SocialPost[]>([]);
  const [tags, setTags] = useState<SocialTag[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadExploreData() {
      setIsLoading(true);
      try {
        const [allDf, allPosts, allTags] = await Promise.all([
          fetchDotfiles(token),
          socialService.getPosts(token, 'discover', user?.id),
          socialService.getTags(),
        ]);
        setDotfiles(allDf);
        setPosts(allPosts);
        setTags(allTags);
      } catch (err) {
        console.error('Explore load error:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadExploreData();
  }, [token, user?.id]);

  // Filtered lists
  const filteredDotfiles = dotfiles.filter(df => {
    if (selectedFilter !== 'All') {
      const matchWm = (df.window_manager || df.wm_de || '').toLowerCase() === selectedFilter.toLowerCase();
      const matchDistro = (df.distro || '').toLowerCase() === selectedFilter.toLowerCase();
      const matchServer = (df.display_server || '').toLowerCase() === selectedFilter.toLowerCase();
      const matchTag = (df.tags || []).some(t => t.toLowerCase() === selectedFilter.toLowerCase());
      const matchEditor = (df.editor || '').toLowerCase() === selectedFilter.toLowerCase();
      if (!matchWm && !matchDistro && !matchServer && !matchTag && !matchEditor) {
        return false;
      }
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const name = (df.name || df.wm_de || '').toLowerCase();
      const desc = (df.description || '').toLowerCase();
      const author = (df.author_username || '').toLowerCase();
      return name.includes(q) || desc.includes(q) || author.includes(q);
    }
    return true;
  });

  const filteredPosts = posts.filter(p => {
    if (selectedFilter !== 'All') {
      const matchTag = (p.tags || []).some(t => t.toLowerCase() === selectedFilter.toLowerCase());
      if (!matchTag) return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return p.content.toLowerCase().includes(q) || (p.author_username || '').toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <Layout>
      <div style={{ padding: '1.5rem 0' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.5rem' }}>
          Explore Dotlib
        </h1>
        <p style={{ color: 'var(--fg-secondary)', marginBottom: '1.5rem' }}>
          Discover modular Linux configurations, desktop setups, and community discussions.
        </p>

        {/* Search Input & Quick Filters */}
        <div style={{ marginBottom: '1.5rem' }}>
          <input
            type="text"
            placeholder="Filter by keyword, author, or description..."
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

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {QUICK_FILTERS.map(filter => (
              <button
                key={filter}
                onClick={() => setSelectedFilter(filter)}
                className="dotlib-tag-pill"
                style={{
                  padding: '0.4rem 0.85rem',
                  background:
                    selectedFilter === filter ? 'var(--accent-blue)' : 'var(--bg-surface-2)',
                  color: selectedFilter === filter ? '#fff' : 'var(--fg-secondary)',
                  borderColor:
                    selectedFilter === filter ? 'var(--accent-blue)' : 'var(--border-subtle)',
                }}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>

        {/* Explore Tabs */}
        <div className="dotlib-feed-tabs">
          <button
            onClick={() => setActiveTab('dotfiles')}
            className={`dotlib-feed-tab ${activeTab === 'dotfiles' ? 'dotlib-feed-tab--active' : ''}`}
          >
            Dotfiles ({filteredDotfiles.length})
          </button>
          <button
            onClick={() => setActiveTab('posts')}
            className={`dotlib-feed-tab ${activeTab === 'posts' ? 'dotlib-feed-tab--active' : ''}`}
          >
            Posts ({filteredPosts.length})
          </button>
          <button
            onClick={() => setActiveTab('tags')}
            className={`dotlib-feed-tab ${activeTab === 'tags' ? 'dotlib-feed-tab--active' : ''}`}
          >
            Tags ({tags.length})
          </button>
        </div>

        {/* Content View */}
        {isLoading ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--fg-muted)' }}>
            Loading explore feed...
          </div>
        ) : activeTab === 'dotfiles' ? (
          filteredDotfiles.length > 0 ? (
            <div className="dotlib-grid">
              {filteredDotfiles.map(df => (
                <DotfileCard
                  key={df.id}
                  dotfile={df}
                  isOwner={user?.id === df.user_id}
                  onDelete={() => {}}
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
                Try a different filter or search term.
              </p>
            </div>
          )
        ) : activeTab === 'posts' ? (
          filteredPosts.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: '780px' }}>
              {filteredPosts.map(post => (
                <div key={post.id} className="dotlib-post-card">
                  <div className="dotlib-post-header">
                    <div className="dotlib-post-author">
                      <img
                        src={post.author_image || 'https://github.com/ghost.png'}
                        alt={post.author_name}
                        className="dotlib-post-avatar"
                      />
                      <div className="dotlib-post-meta">
                        <Link
                          to={`/users/${post.author_username || 'anonymous'}`}
                          className="dotlib-post-name"
                        >
                          {post.author_name}
                        </Link>
                        <span className="dotlib-post-username">@{post.author_username}</span>
                      </div>
                    </div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--fg-muted)' }}>
                      {new Date(post.created_at).toLocaleDateString()}
                    </span>
                  </div>

                  <p className="dotlib-post-content">{post.content}</p>

                  {post.tags && (
                    <div className="dotlib-post-tags">
                      {post.tags.map(t => (
                        <Link key={t} to={`/tags/${t}`} className="dotlib-tag-pill">
                          #{t}
                        </Link>
                      ))}
                    </div>
                  )}

                  <div className="dotlib-post-footer">
                    <div style={{ display: 'flex', gap: '1rem', fontSize: '0.85rem', color: 'var(--fg-muted)' }}>
                      <span><Icon icon={faHeart} size="xs" /> {post.likes_count}</span>
                      <span><Icon icon={faComment} size="xs" /> {post.comments_count}</span>
                    </div>
                    <Link
                      to={`/posts/${post.id}`}
                      style={{ color: 'var(--accent)', fontWeight: 600, fontSize: '0.85rem' }}
                    >
                      View thread <Icon icon={faArrowRight} size="xs" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="dotlib-empty">
              <div className="dotlib-empty__icon">
                <Icon icon={faCircleInfo} />
              </div>
              <h3 className="dotlib-empty__title">No posts match your filter</h3>
              <p className="dotlib-empty__desc">
                Try a different filter or search term.
              </p>
            </div>
          )
        ) : (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
            {tags.map(t => (
              <Link
                key={t.id}
                to={`/tags/${t.name}`}
                className="dotlib-tag-pill"
                style={{ padding: '0.6rem 1rem', fontSize: '0.9rem' }}
              >
                <span>#{t.name}</span>
                <span style={{ opacity: 0.6 }}>({t.usage_count})</span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
