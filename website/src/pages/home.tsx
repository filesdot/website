// src/pages/home.tsx
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuthState } from '../hooks/useAuthState';
import { usePageTitle } from '../hooks/usePageTitle';
import { Layout } from '../components/Layout';
import { DotfileCard } from '../components/DotfileCard';
import { fetchDotfiles, deleteDotfile } from '../lib/api';
import { socialService } from '../services/socialService';
import type { Dotfile } from '../types/dotfile';
import type { SocialPost } from '../types/social';

export function Home() {
  usePageTitle(
    'Dotlib - Discover, Share & Discuss Linux Dotfiles',
    'Dotlib is a public community platform for discovering, sharing, and discussing Linux dotfiles and desktop configurations across Hyprland, Niri, Sway, Neovim, and Wayland.'
  );
  const { isAuthenticated, user, token, isLoading: authLoading } = useAuthState();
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
        // Top 3 dotfiles by votes/likes
        setTrendingDotfiles(allDotfiles.slice(0, 3));
        // Top 3 recent posts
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

  const POPULAR_ECOSYSTEMS = [
    { name: 'Hyprland', tag: 'hyprland', icon: '🪟' },
    { name: 'Niri', tag: 'niri', icon: '🌀' },
    { name: 'Sway', tag: 'sway', icon: '🖼️' },
    { name: 'Waybar', tag: 'waybar', icon: '📊' },
    { name: 'Neovim', tag: 'neovim', icon: '📝' },
    { name: 'Kitty', tag: 'kitty', icon: '🐱' },
    { name: 'Alacritty', tag: 'alacritty', icon: '⚡' },
    { name: 'Fish Shell', tag: 'fish', icon: '🐟' },
    { name: 'Zsh', tag: 'zsh', icon: '🐚' },
    { name: 'Tmux', tag: 'tmux', icon: '🟩' },
    { name: 'Rofi', tag: 'rofi', icon: '🔍' },
    { name: 'Wofi', tag: 'wofi', icon: '🚀' },
  ];

  return (
    <Layout>
      {/* Community Hero Section */}
      <section className="dotlib-hero">
        <div className="dotlib-hero__badge">
          <span>● COMMUNITY RELEASE</span>
          <span>Canonical Platform for Linux Ricers</span>
        </div>

        <h1 className="dotlib-hero__title">
          Discover, share, and discuss <br />
          <span className="dotlib-hero__title-gradient">Linux Dotfiles & Setups</span>
        </h1>

        <p className="dotlib-hero__subtitle">
          Dotlib is a public community where developers and Linux ricers showcase window managers,
          terminal configurations, and dotfile repositories. Built for Hyprland, Niri, Sway, Neovim, and Wayland enthusiasts.
        </p>

        <div className="dotlib-hero__ctas">
          <Link to="/explore" className="dotlib-btn dotlib-btn--primary">
            Explore Dotfiles →
          </Link>
          <Link to="/feed" className="dotlib-btn dotlib-btn--secondary">
            Community Threads
          </Link>
          {!isAuthenticated && !authLoading && (
            <Link to="/auth" className="dotlib-btn dotlib-btn--github">
              Sign in with GitHub
            </Link>
          )}
        </div>

        {/* Why Dotlib Exists & What Users Can Discover */}
        <div className="dotlib-hero__stats">
          <div className="dotlib-hero__stat-item">
            <span className="dotlib-hero__stat-num">Open Git Repos</span>
            <span className="dotlib-hero__stat-label">Direct links to your external dotfiles</span>
          </div>
          <div className="dotlib-hero__stat-item">
            <span className="dotlib-hero__stat-num">GitHub Identity</span>
            <span className="dotlib-hero__stat-label">No custom passwords or duplicated profiles</span>
          </div>
          <div className="dotlib-hero__stat-item">
            <span className="dotlib-hero__stat-num">Cache-First Speed</span>
            <span className="dotlib-hero__stat-label">Cloudflare Edge + Neon PostgreSQL</span>
          </div>
        </div>
      </section>

      {/* Ecosystems & Tools Showcase */}
      <section className="dotlib-ecosystems">
        <div className="dotlib-ecosystems__header">
          <h2 className="dotlib-ecosystems__title">Popular Linux Ecosystems</h2>
          <Link
            to="/tags"
            style={{ fontSize: '0.85rem', color: 'var(--accent-blue)', fontWeight: 600 }}
          >
            All tags →
          </Link>
        </div>
        <div className="dotlib-ecosystems__grid">
          {POPULAR_ECOSYSTEMS.map(item => (
            <Link
              key={item.tag}
              to={`/tags/${item.tag}`}
              className="dotlib-tag-pill"
              style={{ padding: '0.45rem 0.85rem', fontSize: '0.85rem' }}
            >
              <span>{item.icon}</span>
              <span>{item.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured / Trending Dotfiles Section */}
      <section style={{ margin: '2.5rem 0' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '1.25rem',
          }}
        >
          <div>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--fg-primary)' }}>
              Featured Desktop Configurations
            </h2>
            <p style={{ fontSize: '0.875rem', color: 'var(--fg-secondary)' }}>
              Handpicked Wayland and X11 setups from the community
            </p>
          </div>
          <Link
            to="/dotfiles"
            className="dotlib-btn dotlib-btn--secondary"
            style={{ fontSize: '0.825rem' }}
          >
            View all dotfiles →
          </Link>
        </div>

        {isLoadingData ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--fg-muted)' }}>
            Loading community dotfiles...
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
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--fg-muted)' }}>
            No dotfiles found yet. Be the first to publish your setup!
          </div>
        )}
      </section>

      {/* Recent Community Threads / Discussions */}
      <section style={{ margin: '3rem 0' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '1.25rem',
          }}
        >
          <div>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--fg-primary)' }}>
              Recent Community Threads
            </h2>
            <p style={{ fontSize: '0.875rem', color: 'var(--fg-secondary)' }}>
              Discussions, configuration tips, and lightweight social posts
            </p>
          </div>
          <Link
            to="/feed"
            className="dotlib-btn dotlib-btn--secondary"
            style={{ fontSize: '0.825rem' }}
          >
            Join discussions →
          </Link>
        </div>

        {isLoadingData ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--fg-muted)' }}>
            Loading threads...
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
                  <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.85rem', color: 'var(--fg-muted)' }}>
                    <span>♥ {post.likes_count} likes</span>
                    <span>💬 {post.comments_count} comments</span>
                    <span>★ {post.bookmarks_count} bookmarks</span>
                  </div>
                  <Link
                    to={`/posts/${post.id}`}
                    style={{
                      fontSize: '0.825rem',
                      color: 'var(--accent-blue)',
                      fontWeight: 600,
                    }}
                  >
                    View thread →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--fg-muted)' }}>
            No community threads yet.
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
          Connect with your GitHub account in one click. We link directly to your existing Git dotfiles repo-no file uploads or duplicate storage required.
        </p>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
          <Link to="/auth" className="dotlib-btn dotlib-btn--primary">
            Publish Your Dotfiles
          </Link>
          <Link to="/explore" className="dotlib-btn dotlib-btn--secondary">
            Explore Directory
          </Link>
        </div>
      </section>
    </Layout>
  );
}
