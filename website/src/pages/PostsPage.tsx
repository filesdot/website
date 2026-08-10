// src/pages/PostsPage.tsx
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
  faPenToSquare,
  faArrowRight,
  faCircleInfo,
} from '../lib/faIcons';
import type { SocialPost } from '../types/social';

export function PostsPage() {
  usePageTitle(
    'Community Threads | Dotlib',
    'Lightweight posts, ricing updates, and technical Linux discussions.'
  );
  const { user, token, isAuthenticated } = useAuthState();
  const [posts, setPosts] = useState<SocialPost[]>([]);
  const [view, setView] = useState<'discover' | 'trending'>('discover');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadPosts() {
      setIsLoading(true);
      try {
        const data = await socialService.getPosts(token, view, user?.id);
        setPosts(data);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    loadPosts();
  }, [token, view, user?.id]);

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

  return (
    <Layout>
      <div style={{ maxWidth: '820px', margin: '0 auto', padding: '1.5rem 0' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '1.5rem',
            flexWrap: 'wrap',
            gap: '1rem',
          }}
        >
          <div>
            <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>Community Threads</h1>
            <p style={{ color: 'var(--fg-secondary)' }}>
              Lightweight posts, ricing updates, and technical Linux discussions.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <Link to="/feed" className="dotlib-btn dotlib-btn--primary">
              <Icon icon={faPenToSquare} /> New Thread
            </Link>
            {!isAuthenticated && (
              <Link to="/auth" className="dotlib-btn dotlib-btn--github">
                Sign in
              </Link>
            )}
          </div>
        </div>

        <div className="dotlib-feed-tabs">
          <button
            onClick={() => setView('discover')}
            className={`dotlib-feed-tab ${
              view === 'discover' ? 'dotlib-feed-tab--active' : ''
            }`}
          >
            Latest Threads
          </button>
          <button
            onClick={() => setView('trending')}
            className={`dotlib-feed-tab ${
              view === 'trending' ? 'dotlib-feed-tab--active' : ''
            }`}
          >
            <Icon icon={faFire} size="xs" /> Trending Threads
          </button>
        </div>

        {isLoading ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--fg-muted)' }}>
            Loading community threads...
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
                      >
                        <Icon icon={faHeart} /> <span>{post.likes_count}</span>
                      </button>
                      <Link to={`/posts/${post.id}`} className="df-card__action-btn">
                        <Icon icon={faComment} /> <span>{post.comments_count}</span>
                      </Link>
                    </div>

                    <Link
                      to={`/posts/${post.id}`}
                      style={{
                        fontSize: '0.85rem',
                        color: 'var(--accent)',
                        fontWeight: 600,
                      }}
                    >
                      View thread <Icon icon={faArrowRight} size="xs" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="dotlib-empty">
            <div className="dotlib-empty__icon">
              <Icon icon={faCircleInfo} />
            </div>
            <h3 className="dotlib-empty__title">No community threads</h3>
            <p className="dotlib-empty__desc">
              Be the first to share a ricing update or start a discussion.
            </p>
            <Link to="/feed" className="dotlib-btn dotlib-btn--primary">
              <Icon icon={faPenToSquare} /> Start a Thread
            </Link>
          </div>
        )}
      </div>
    </Layout>
  );
}
