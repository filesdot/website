// src/pages/TagsPage.tsx
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { DotfileCard } from '../components/DotfileCard';
import { fetchDotfiles } from '../lib/api';
import { socialService } from '../services/socialService';
import { useAuthState } from '../hooks/useAuthState';
import { usePageTitle } from '../hooks/usePageTitle';
import { Icon } from '../components/Icon';
import { EcosystemLogo } from '../lib/ecosystem';
import {
  faArrowLeft,
  faHeart,
  faComment,
  faArrowRight,
  faFolderOpen,
  faCircleInfo,
} from '../lib/faIcons';
import type { Dotfile } from '../types/dotfile';
import type { SocialPost, SocialTag } from '../types/social';

export function TagsPage() {
  const { tag } = useParams<{ tag?: string }>();
  usePageTitle(
    tag ? `#${tag} Linux Ecosystem | Dotlib` : 'Ecosystems & Tags | Dotlib',
    'Browse Linux technologies, window managers, terminals, and editor setups.'
  );
  const { user, token } = useAuthState();

  const [tags, setTags] = useState<SocialTag[]>([]);
  const [dotfiles, setDotfiles] = useState<Dotfile[]>([]);
  const [posts, setPosts] = useState<SocialPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      try {
        const [allTags, allDf, allPosts] = await Promise.all([
          socialService.getTags(),
          fetchDotfiles(token),
          socialService.getPosts(token, 'discover', user?.id),
        ]);
        setTags(allTags);
        setDotfiles(allDf);
        setPosts(allPosts);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, [token, user?.id]);

  if (tag) {
    const cleanTag = tag.trim().toLowerCase();
    const taggedDotfiles = dotfiles.filter(df =>
      (df.tags || []).some(t => t.toLowerCase() === cleanTag) ||
      (df.window_manager || df.wm_de || '').toLowerCase().includes(cleanTag) ||
      (df.editor || '').toLowerCase().includes(cleanTag) ||
      (df.terminal || '').toLowerCase().includes(cleanTag)
    );
    const taggedPosts = posts.filter(p =>
      (p.tags || []).some(t => t.toLowerCase() === cleanTag) ||
      p.content.toLowerCase().includes(cleanTag)
    );

    return (
      <Layout>
        <div style={{ padding: '1.5rem 0' }}>
          <Link
            to="/tags"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '0.85rem',
              color: 'var(--fg-secondary)',
              marginBottom: '1rem',
            }}
          >
            <Icon icon={faArrowLeft} size="xs" /> All Ecosystems & Tags
          </Link>

          <div
            className="dotlib-card"
            style={{ padding: '1.75rem', marginBottom: '2rem', background: 'var(--bg-surface)' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <span className="dotlib-tag-pill" style={{ fontSize: '1rem', padding: '0.4rem 0.8rem' }}>
                  #{cleanTag}
                </span>
                <h1 style={{ fontSize: '1.85rem', fontWeight: 800, marginTop: '0.5rem' }}>
                  {cleanTag.toUpperCase()} Ecosystem
                </h1>
                <p style={{ color: 'var(--fg-secondary)', marginTop: '0.25rem' }}>
                  Showing all dotfiles, window manager setups, and community discussions tagged with #{cleanTag}.
                </p>
              </div>

              <div style={{ display: 'flex', gap: '1rem' }}>
                <div style={{ textAlign: 'center' }}>
                  <span style={{ fontSize: '1.35rem', fontWeight: 800, display: 'block' }}>
                    {taggedDotfiles.length}
                  </span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--fg-muted)' }}>DOTFILES</span>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <span style={{ fontSize: '1.35rem', fontWeight: 800, display: 'block' }}>
                    {taggedPosts.length}
                  </span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--fg-muted)' }}>THREADS</span>
                </div>
              </div>
            </div>
          </div>

          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '1rem' }}>
            Tagged Dotfiles ({taggedDotfiles.length})
          </h2>

          {taggedDotfiles.length > 0 ? (
            <div className="dotlib-grid" style={{ marginBottom: '2.5rem' }}>
              {taggedDotfiles.map(df => (
                <DotfileCard
                  key={df.id}
                  dotfile={df}
                  isOwner={user?.id === df.user_id}
                  onDelete={() => {}}
                />
              ))}
            </div>
          ) : (
            <div className="dotlib-empty" style={{ marginBottom: '2.5rem' }}>
              <div className="dotlib-empty__icon">
                <Icon icon={faFolderOpen} />
              </div>
              <h3 className="dotlib-empty__title">No dotfiles tagged yet</h3>
              <p className="dotlib-empty__desc">
                Be the first to publish a setup tagged with #{cleanTag}.
              </p>
            </div>
          )}

          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '1rem' }}>
            Community Threads ({taggedPosts.length})
          </h2>

          {taggedPosts.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: '780px' }}>
              {taggedPosts.map(post => (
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
                        <span className="dotlib-post-username">
                          @{post.author_username}
                        </span>
                      </div>
                    </div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--fg-muted)' }}>
                      {new Date(post.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="dotlib-post-content">{post.content}</p>
                  <div className="dotlib-post-footer">
                    <span style={{ fontSize: '0.85rem', color: 'var(--fg-muted)' }}>
                      <Icon icon={faHeart} size="xs" /> {post.likes_count} ·
                      <Icon icon={faComment} size="xs" /> {post.comments_count}
                    </span>
                    <Link
                      to={`/posts/${post.id}`}
                      style={{
                        color: 'var(--accent)',
                        fontWeight: 600,
                        fontSize: '0.85rem',
                      }}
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
              <h3 className="dotlib-empty__title">No threads tagged yet</h3>
              <p className="dotlib-empty__desc">
                Start a discussion about #{cleanTag}.
              </p>
            </div>
          )}
        </div>
      </Layout>
    );
  }

  // Browse All Tags Directory
  const categories = [
    { id: 'all', label: 'All Ecosystems' },
    { id: 'wm', label: 'Window Managers & DEs' },
    { id: 'terminal', label: 'Terminals' },
    { id: 'editor', label: 'Editors (Neovim, etc.)' },
    { id: 'shell', label: 'Shells (Fish, Zsh, etc.)' },
    { id: 'distro', label: 'Distros (Arch, NixOS, etc.)' },
  ];

  const filteredTags = selectedCategory === 'all'
    ? tags
    : tags.filter(t => t.category === selectedCategory || (selectedCategory === 'wm' && t.name === 'hyprland'));

  return (
    <Layout>
      <div style={{ padding: '1.5rem 0' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.5rem' }}>
          Ecosystems & Tags
        </h1>
        <p style={{ color: 'var(--fg-secondary)', marginBottom: '1.5rem' }}>
          Browse Linux technologies, window managers, terminals, and editor setups.
        </p>

        {/* Category Tabs */}
        <div className="dotlib-feed-tabs" style={{ flexWrap: 'wrap' }}>
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`dotlib-feed-tab ${
                selectedCategory === cat.id ? 'dotlib-feed-tab--active' : ''
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--fg-muted)' }}>
            Loading ecosystems...
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
              gap: '1rem',
              marginTop: '1rem',
            }}
          >
            {filteredTags.map(t => (
              <Link
                key={t.id}
                to={`/tags/${t.name}`}
                className="dotlib-card"
                style={{
                  padding: '1.25rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  background: 'var(--bg-surface)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', minWidth: 0 }}>
                  <EcosystemLogo name={t.name} size={20} />
                  <div style={{ minWidth: 0 }}>
                    <span
                      style={{
                        fontWeight: 700,
                        fontSize: '1.05rem',
                        color: 'var(--fg-primary)',
                        display: 'block',
                      }}
                    >
                      #{t.name}
                    </span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--fg-muted)', textTransform: 'uppercase' }}>
                      {t.category || 'general'}
                    </span>
                  </div>
                </div>
                <span
                  style={{
                    fontWeight: 800,
                    fontSize: '0.9rem',
                    background: 'var(--bg-surface-2)',
                    padding: '0.25rem 0.6rem',
                    borderRadius: 'var(--radius-pill)',
                    color: 'var(--accent-blue)',
                  }}
                >
                  {t.usage_count}
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
