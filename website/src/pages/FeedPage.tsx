// src/pages/FeedPage.tsx
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { socialService, calculateTrendingScore } from '../services/socialService';
import { useAuthState } from '../hooks/useAuthState';
import { usePageTitle } from '../hooks/usePageTitle';
import { Icon } from '../components/Icon';
import {
  faFire,
  faHeart,
  faComment,
  faBookmark,
  faPenToSquare,
  faArrowRight,
} from '../lib/faIcons';
import type { SocialPost } from '../types/social';

export function FeedPage() {
  usePageTitle(
    'Community Feed & Discussions | Dotlib',
    'Lightweight social threads, ricing updates, and Linux dotfiles discussions.'
  );
  const { user, token, isAuthenticated } = useAuthState();
  const [view, setView] = useState<'discover' | 'following' | 'trending'>('discover');
  const [posts, setPosts] = useState<SocialPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // New Post Form State
  const [newContent, setNewContent] = useState('');
  const [newTags, setNewTags] = useState('');
  const [isPosting, setIsPosting] = useState(false);

  useEffect(() => {
    async function loadFeed() {
      setIsLoading(true);
      try {
        const data = await socialService.getPosts(token, view, user?.id);
        setPosts(data);
      } catch (err) {
        console.error('Feed load error:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadFeed();
  }, [token, view, user?.id]);

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContent.trim() || !user) return;

    setIsPosting(true);
    try {
      const tagList = newTags
        .split(',')
        .map(t => t.trim().toLowerCase())
        .filter(Boolean);
      const created = await socialService.createPost(token, user, newContent, tagList);
      setPosts(prev => [created, ...prev]);
      setNewContent('');
      setNewTags('');
    } catch (err) {
      console.error(err);
    } finally {
      setIsPosting(false);
    }
  };

  const handleToggleLike = async (post: SocialPost) => {
    if (!user) {
      alert('Please sign in to like posts.');
      return;
    }
    const isLiked = await socialService.toggleLike(user.id, 'post', post.id, token);
    setPosts(prev =>
      prev.map(p => {
        if (p.id !== post.id) return p;
        return {
          ...p,
          is_liked: isLiked,
          likes_count: Math.max(0, p.likes_count + (isLiked ? 1 : -1)),
        };
      })
    );
  };

  const handleToggleBookmark = async (post: SocialPost) => {
    if (!user) {
      alert('Please sign in to bookmark posts.');
      return;
    }
    const isBookmarked = await socialService.toggleBookmark(
      user.id,
      'post',
      post.id,
      token
    );
    setPosts(prev =>
      prev.map(p => {
        if (p.id !== post.id) return p;
        return {
          ...p,
          is_bookmarked: isBookmarked,
          bookmarks_count: Math.max(0, p.bookmarks_count + (isBookmarked ? 1 : -1)),
        };
      })
    );
  };

  return (
    <Layout>
      <div className="dotlib-feed-container">
        {/* Left / Main Column: Create Post & Feed */}
        <div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '1rem',
            }}
          >
            <h1 style={{ fontSize: '1.85rem', fontWeight: 800 }}>Community Feed</h1>
            <span style={{ fontSize: '0.85rem', color: 'var(--fg-muted)' }}>
              Deterministic ranking • Cache-friendly
            </span>
          </div>

          {/* Feed Tabs: Discover, Following, Trending */}
          <div className="dotlib-feed-tabs">
            <button
              onClick={() => setView('discover')}
              className={`dotlib-feed-tab ${
                view === 'discover' ? 'dotlib-feed-tab--active' : ''
              }`}
            >
              Discover
            </button>
            <button
              onClick={() => setView('following')}
              className={`dotlib-feed-tab ${
                view === 'following' ? 'dotlib-feed-tab--active' : ''
              }`}
            >
              Following
            </button>
            <button
              onClick={() => setView('trending')}
              className={`dotlib-feed-tab ${
                view === 'trending' ? 'dotlib-feed-tab--active' : ''
              }`}
            >
              <Icon icon={faFire} size="xs" /> Trending
            </button>
          </div>

          {/* Post Creation Form (if authenticated) */}
          {isAuthenticated ? (
            <form
              onSubmit={handleCreatePost}
              className="dotlib-card"
              style={{ padding: '1.25rem', marginBottom: '1.75rem' }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  marginBottom: '0.75rem',
                }}
              >
                <img
                  src={user?.image || 'https://github.com/ghost.png'}
                  alt={user?.name || 'User'}
                  className="dotlib-post-avatar"
                  style={{ width: '32px', height: '32px' }}
                />
                <span style={{ fontSize: '0.9rem', fontWeight: 700 }}>
                  Share your Linux configuration or ask the community...
                </span>
              </div>

              <textarea
                value={newContent}
                onChange={e => setNewContent(e.target.value)}
                placeholder="What dotfiles are you testing today? (Hyprland, Niri, Neovim, Kitty, etc.)"
                rows={3}
                style={{
                  width: '100%',
                  resize: 'vertical',
                  marginBottom: '0.75rem',
                  fontSize: '0.925rem',
                }}
              />

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '1rem',
                  flexWrap: 'wrap',
                }}
              >
                <input
                  type="text"
                  placeholder="Tags (comma separated, e.g. hyprland, neovim, waybar)"
                  value={newTags}
                  onChange={e => setNewTags(e.target.value)}
                  style={{ flex: '1', minWidth: '220px', fontSize: '0.825rem' }}
                />
                <button
                  type="submit"
                  disabled={isPosting || !newContent.trim()}
                  className="dotlib-btn dotlib-btn--primary"
                  style={{ opacity: isPosting ? 0.6 : 1 }}
                >
                  {isPosting ? (
                    'Posting...'
                  ) : (
                    <>
                      <Icon icon={faPenToSquare} /> Post Thread
                    </>
                  )}
                </button>
              </div>
            </form>
          ) : (
            <div
              className="dotlib-card"
              style={{
                padding: '1rem 1.25rem',
                marginBottom: '1.75rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <span style={{ fontSize: '0.9rem', color: 'var(--fg-secondary)' }}>
                Sign in with your GitHub account to create threads and participate.
              </span>
              <Link to="/auth" className="dotlib-btn dotlib-btn--github">
                Sign in
              </Link>
            </div>
          )}

          {/* Posts List */}
          {isLoading ? (
            <div
              style={{ padding: '3rem', textAlign: 'center', color: 'var(--fg-muted)' }}
            >
              Loading community posts...
            </div>
          ) : posts.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {posts.map(post => {
                const score = calculateTrendingScore(
                  post.created_at,
                  post.likes_count,
                  post.comments_count,
                  post.bookmarks_count
                );
                return (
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
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        {view === 'trending' && (
                          <span
                            className="dotlib-tag-pill"
                            style={{
                              background: 'rgba(233, 84, 32, 0.15)',
                              color: 'var(--accent-orange)',
                              borderColor: 'transparent',
                            }}
                          >
                            Score: {score}
                          </span>
                        )}
                        <span style={{ fontSize: '0.75rem', color: 'var(--fg-muted)' }}>
                          {new Date(post.created_at).toLocaleDateString()}
                        </span>
                      </div>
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
                      <div style={{ display: 'flex', gap: '1rem' }}>
                        <button
                          onClick={() => handleToggleLike(post)}
                          className={`df-card__action-btn ${
                            post.is_liked ? 'df-card__action-btn--liked' : ''
                          }`}
                          title="Like post"
                        >
                          <Icon icon={faHeart} /> <span>{post.likes_count}</span>
                        </button>
                        <Link
                          to={`/posts/${post.id}`}
                          className="df-card__action-btn"
                          title="Comments"
                        >
                          <Icon icon={faComment} /> <span>{post.comments_count}</span>
                        </Link>
                        <button
                          onClick={() => handleToggleBookmark(post)}
                          className={`df-card__action-btn ${
                            post.is_bookmarked ? 'df-card__action-btn--bookmarked' : ''
                          }`}
                          title="Bookmark post"
                        >
                          <Icon icon={faBookmark} /> <span>{post.bookmarks_count}</span>
                        </button>
                      </div>

                      <Link
                        to={`/posts/${post.id}`}
                        style={{
                          fontSize: '0.825rem',
                          color: 'var(--accent)',
                          fontWeight: 600,
                        }}
                      >
                        Discussion <Icon icon={faArrowRight} size="xs" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div
              style={{
                padding: '3rem',
                textAlign: 'center',
                color: 'var(--fg-muted)',
                background: 'var(--bg-surface)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              No posts found for this view.
            </div>
          )}
        </div>

        {/* Right Column: Trending Tags & Community Guidelines */}
        <aside style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div
            className="dotlib-card"
            style={{ padding: '1.25rem', background: 'var(--bg-surface)' }}
          >
            <h3
              style={{
                fontSize: '1rem',
                fontWeight: 700,
                marginBottom: '0.75rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <span>Trending Ecosystems</span>
              <Link
                to="/tags"
                style={{ fontSize: '0.75rem', color: 'var(--accent-blue)' }}
              >
                All →
              </Link>
            </h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
              {[
                'hyprland',
                'niri',
                'sway',
                'waybar',
                'neovim',
                'kitty',
                'alacritty',
                'fish',
                'zsh',
                'tmux',
                'arch',
                'nixos',
              ].map(tag => (
                <Link key={tag} to={`/tags/${tag}`} className="dotlib-tag-pill">
                  #{tag}
                </Link>
              ))}
            </div>
          </div>

          <div
            className="dotlib-card"
            style={{ padding: '1.25rem', background: 'var(--bg-surface)' }}
          >
            <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.75rem' }}>
              How Trending Works
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--fg-secondary)', lineHeight: '1.5' }}>
              Our feed uses a deterministic, transparent ranking formula based on recency, likes, comments, and bookmarks. No black-box ML algorithms.
            </p>
          </div>
        </aside>
      </div>
    </Layout>
  );
}
