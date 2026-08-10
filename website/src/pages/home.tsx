// src/pages/home.tsx
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuthState } from '../hooks/useAuthState';
import { usePageTitle } from '../hooks/usePageTitle';
import { Layout } from '../components/Layout';
import { DotfileCard } from '../components/DotfileCard';
import { DotlibLogo } from '../components/DotlibLogo';
import { Icon } from '../components/Icon';
import { EcosystemLogo } from '../lib/ecosystem';
import { fetchDotfiles, deleteDotfile } from '../lib/api';
import { socialService } from '../services/socialService';
import type { Dotfile } from '../types/dotfile';
import type { SocialPost } from '../types/social';
import {
  faArrowRight,
  faFolderOpen,
  faUsers,
  faGit,
  faBolt,
  faHeart,
  faComment,
  faBookmark,
  faCircleInfo,
} from '../lib/faIcons';

const POPULAR_ECOSYSTEMS = [
  { name: 'Hyprland', tag: 'hyprland' },
  { name: 'Niri', tag: 'niri' },
  { name: 'Sway', tag: 'sway' },
  { name: 'Waybar', tag: 'waybar' },
  { name: 'Neovim', tag: 'neovim' },
  { name: 'Kitty', tag: 'kitty' },
  { name: 'Alacritty', tag: 'alacritty' },
  { name: 'Fish', tag: 'fish' },
  { name: 'Zsh', tag: 'zsh' },
  { name: 'Tmux', tag: 'tmux' },
  { name: 'Rofi', tag: 'rofi' },
  { name: 'Wofi', tag: 'wofi' },
  { name: 'NixOS', tag: 'nixos' },
  { name: 'Arch', tag: 'arch' },
];

export function Home() {
  usePageTitle(
    'Dotlib - Discover, Share & Discuss Linux Dotfiles',
    'Dotlib is a public community platform for discovering, sharing, and discussing Linux dotfiles and desktop configurations across Hyprland, Niri, Sway, Neovim, and Wayland.'
  );
  const { user, token } = useAuthState();
  const [trendingDotfiles, setTrendingDotfiles] = useState<Dotfile[]>([]);
  const [recentPosts, setRecentPosts] = useState<SocialPost[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(true);

  useEffect(() => {
    async function loadHomeContent() {
      setIsLoadingData(true);
      try {
        const [allDotfiles, posts] = await Promise.all([
          fetchDotfiles(token),
          socialService.getPosts(token, 'discover', user?.id),
        ]);
        setTrendingDotfiles(allDotfiles.slice(0, 3));
        setRecentPosts(posts.slice(0, 3));
      } catch (err) {
        console.error('Failed loading home data:', err);
      } finally {
        setIsLoadingData(false);
      }
    }
    loadHomeContent();
  }, [token, user?.id]);

  const handleDeleteDotfile = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this dotfile?')) return;
    try {
      await deleteDotfile(token, id);
      setTrendingDotfiles(prev => prev.filter(d => d.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <Layout>
      {/* Community Hero Section */}
      <section className="dotlib-hero">
        <DotlibLogo size={52} />

        <div className="dotlib-hero__badge" style={{ marginTop: '1.25rem' }}>
          <span>Linux Configurations, Shared</span>
        </div>

        <h1 className="dotlib-hero__title">
          Linux configurations, <br />
          <span className="dotlib-hero__title-gradient">shared.</span>
        </h1>

        <p className="dotlib-hero__subtitle">
          Discover, share, and discuss dotfiles, desktop setups, and Linux
          workflows — from window managers to terminal and editor configs.
        </p>

        <div className="dotlib-hero__ctas">
          <Link to="/explore" className="dotlib-btn dotlib-btn--primary">
            <Icon icon={faFolderOpen} /> Explore Dotfiles
          </Link>
          <Link to="/feed" className="dotlib-btn dotlib-btn--secondary">
            <Icon icon={faUsers} /> Join the Community
          </Link>
        </div>

        <div className="dotlib-hero__stats">
          <div className="dotlib-hero__stat-item">
            <span className="dotlib-hero__stat-num">
              <Icon icon={faGit} /> Open Git Repos
            </span>
            <span className="dotlib-hero__stat-label">
              Direct links to your external dotfiles
            </span>
          </div>
          <div className="dotlib-hero__stat-item">
            <span className="dotlib-hero__stat-num">
              <Icon icon={faUsers} /> GitHub Identity
            </span>
            <span className="dotlib-hero__stat-label">
              No custom passwords or duplicated profiles
            </span>
          </div>
          <div className="dotlib-hero__stat-item">
            <span className="dotlib-hero__stat-num">
              <Icon icon={faBolt} /> Cache-First Speed
            </span>
            <span className="dotlib-hero__stat-label">
              Cloudflare Edge + Neon PostgreSQL
            </span>
          </div>
        </div>
      </section>

      {/* Ecosystems & Tools Showcase */}
      <section className="dotlib-ecosystems">
        <div className="dotlib-ecosystems__header">
          <h2 className="dotlib-ecosystems__title">Popular Linux Ecosystems</h2>
          <Link to="/tags" className="dotlib-tag-pill">
            All tags <Icon icon={faArrowRight} size="xs" />
          </Link>
        </div>
        <div className="dotlib-ecosystems__grid">
          {POPULAR_ECOSYSTEMS.map(item => (
            <Link
              key={item.tag}
              to={`/tags/${item.tag}`}
              className="ecosystem-chip"
            >
              <EcosystemLogo name={item.name} />
              {item.name}
            </Link>
          ))}
        </div>
      </section>

      {/* Featured / Trending Dotfiles Section */}
      <section style={{ margin: '2.5rem 0' }}>
        <div className="dotlib-ecosystems__header">
          <div>
            <h2 className="dotlib-ecosystems__title">
              Featured Desktop Configurations
            </h2>
            <p style={{ fontSize: '0.875rem', color: 'var(--fg-secondary)' }}>
              Handpicked Wayland and X11 setups from the community
            </p>
          </div>
          <Link to="/dotfiles" className="dotlib-btn dotlib-btn--secondary">
            View all dotfiles <Icon icon={faArrowRight} size="xs" />
          </Link>
        </div>

        {isLoadingData ? (
          <div className="dotlib-loading">
            <span className="loading-spinner" />
            <span>Loading community dotfiles…</span>
          </div>
        ) : trendingDotfiles.length > 0 ? (
          <div className="dotlib-grid">
            {trendingDotfiles.map(df => (
              <DotfileCard
                key={df.id}
                dotfile={df}
                isOwner={user?.id === df.user_id}
                onDelete={handleDeleteDotfile}
              />
            ))}
          </div>
        ) : (
          <div className="dotlib-empty">
            <div className="dotlib-empty__icon">
              <Icon icon={faFolderOpen} />
            </div>
            <h3 className="dotlib-empty__title">No dotfiles yet</h3>
            <p className="dotlib-empty__desc">
              Be the first to publish your Linux setup for the community.
            </p>
            <Link to="/auth" className="dotlib-btn dotlib-btn--primary">
              Publish Your Dotfiles
            </Link>
          </div>
        )}
      </section>

      {/* Recent Community Threads / Discussions */}
      <section style={{ margin: '3rem 0' }}>
        <div className="dotlib-ecosystems__header">
          <div>
            <h2 className="dotlib-ecosystems__title">
              Recent Community Threads
            </h2>
            <p style={{ fontSize: '0.875rem', color: 'var(--fg-secondary)' }}>
              Discussions, configuration tips, and lightweight social posts
            </p>
          </div>
          <Link to="/feed" className="dotlib-btn dotlib-btn--secondary">
            Join discussions <Icon icon={faArrowRight} size="xs" />
          </Link>
        </div>

        {isLoadingData ? (
          <div className="dotlib-loading">
            <span className="loading-spinner" />
            <span>Loading threads…</span>
          </div>
        ) : recentPosts.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {recentPosts.map(post => (
              <div key={post.id} className="dotlib-post-card">
                <div className="dotlib-post-header">
                  <div className="dotlib-post-author">
                    <img
                      src={post.author_image || 'https://github.com/ghost.png'}
                      alt={post.author_name}
                      className="dotlib-post-avatar"
                      onError={e => {
                        e.currentTarget.src = 'https://github.com/ghost.png';
                      }}
                    />
                    <div className="dotlib-post-meta">
                      <Link
                        to={`/users/${post.author_username || 'anonymous'}`}
                        className="dotlib-post-name"
                      >
                        {post.author_name || post.author_username || 'Linux User'}
                      </Link>
                      <span className="dotlib-post-username">@{post.author_username || 'user'}</span>
                    </div>
                  </div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--fg-muted)' }}>
                    {new Date(post.created_at).toLocaleDateString()}
                  </span>
                </div>

                <p className="dotlib-post-content">{post.content}</p>

                {post.tags && post.tags.length > 0 && (
                  <div className="dotlib-post-tags">
                    {post.tags.map(t => (
                      <Link key={t} to={`/tags/${t}`} className="dotlib-tag-pill">
                        #{t}
                      </Link>
                    ))}
                  </div>
                )}

                <div className="dotlib-post-footer">
                  <div style={{ display: 'flex', gap: '1.25rem', fontSize: '0.85rem', color: 'var(--fg-muted)' }}>
                    <span><Icon icon={faHeart} size="xs" /> {post.likes_count}</span>
                    <span><Icon icon={faComment} size="xs" /> {post.comments_count}</span>
                    <span><Icon icon={faBookmark} size="xs" /> {post.bookmarks_count}</span>
                  </div>
                  <Link
                    to={`/posts/${post.id}`}
                    style={{ fontSize: '0.85rem', color: 'var(--accent)', fontWeight: 600 }}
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
            <h3 className="dotlib-empty__title">No community threads yet</h3>
            <p className="dotlib-empty__desc">
              Start a discussion about your latest ricing setup.
            </p>
            <Link to="/feed" className="dotlib-btn dotlib-btn--primary">
              Start a Thread
            </Link>
          </div>
        )}
      </section>

      {/* How Users Can Participate */}
      <section
        style={{
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--radius-lg)',
          padding: '2.5rem',
          textAlign: 'center',
          margin: '2rem 0',
        }}
      >
        <h2 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '0.75rem' }}>
          Ready to share your Linux setup?
        </h2>
        <p style={{ color: 'var(--fg-secondary)', maxWidth: '580px', margin: '0 auto 1.5rem' }}>
          Connect with your GitHub account in one click. We link directly to your
          existing Git dotfiles repo — no file uploads or duplicate storage required.
        </p>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/auth" className="dotlib-btn dotlib-btn--primary">
            <Icon icon={faFolderOpen} /> Publish Your Dotfiles
          </Link>
          <Link to="/explore" className="dotlib-btn dotlib-btn--secondary">
            Explore Directory
          </Link>
        </div>
      </section>
    </Layout>
  );
}
