// src/pages/BookmarksPage.tsx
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
  faBookmark,
  faFolderOpen,
} from '../lib/faIcons';
import type { Dotfile } from '../types/dotfile';
import type { SocialPost } from '../types/social';

export function BookmarksPage() {
  usePageTitle(
    'My Bookmarked Setups | Dotlib',
    'Saved Linux dotfiles configurations and bookmarked community threads.'
  );
  const { user, token, isAuthenticated } = useAuthState();

  const [bookmarkedDotfiles, setBookmarkedDotfiles] = useState<Dotfile[]>([]);
  const [bookmarkedPosts, setBookmarkedPosts] = useState<SocialPost[]>([]);
  const [activeTab, setActiveTab] = useState<'dotfiles' | 'posts'>('dotfiles');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadBookmarks() {
      setIsLoading(true);
      try {
        if (!user) {
          setBookmarkedDotfiles([]);
          setBookmarkedPosts([]);
          return;
        }

        const [allDf, allPosts] = await Promise.all([
          fetchDotfiles(token),
          socialService.getPosts(token, 'discover', user.id),
        ]);

        const dfIds = socialService.getBookmarkedTargetIds(user.id, 'dotfile');
        const postIds = socialService.getBookmarkedTargetIds(user.id, 'post');

        setBookmarkedDotfiles(allDf.filter(df => dfIds.includes(df.id)));
        setBookmarkedPosts(allPosts.filter(p => postIds.includes(p.id)));
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    loadBookmarks();
  }, [user, token]);

  return (
    <Layout>
      <div style={{ padding: '1.5rem 0' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.5rem' }}>
          My Bookmarked Setups
        </h1>
        <p style={{ color: 'var(--fg-secondary)', marginBottom: '1.5rem' }}>
          Configurations and community threads you've bookmarked for reference.
        </p>

        <div className="dotlib-feed-tabs">
          <button
            onClick={() => setActiveTab('dotfiles')}
            className={`dotlib-feed-tab ${
              activeTab === 'dotfiles' ? 'dotlib-feed-tab--active' : ''
            }`}
          >
            Dotfiles ({bookmarkedDotfiles.length})
          </button>
          <button
            onClick={() => setActiveTab('posts')}
            className={`dotlib-feed-tab ${
              activeTab === 'posts' ? 'dotlib-feed-tab--active' : ''
            }`}
          >
            Threads ({bookmarkedPosts.length})
          </button>
        </div>

        {isLoading ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--fg-muted)' }}>
            Loading bookmarks...
          </div>
        ) : !isAuthenticated ? (
          <div
            style={{
              padding: '3rem',
              textAlign: 'center',
              background: 'var(--bg-surface)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <p style={{ color: 'var(--fg-secondary)', marginBottom: '1rem' }}>
              Please sign in with GitHub to view your personal bookmarks.
            </p>
            <Link to="/auth" className="dotlib-btn dotlib-btn--github">
              Sign in with GitHub
            </Link>
          </div>
        ) : activeTab === 'dotfiles' ? (
          bookmarkedDotfiles.length > 0 ? (
            <div className="dotlib-grid">
              {bookmarkedDotfiles.map(df => (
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
              <h3 className="dotlib-empty__title">No bookmarked dotfiles</h3>
              <p className="dotlib-empty__desc">
                Explore the directory and bookmark your favorite setups.
              </p>
              <Link to="/dotfiles" className="dotlib-btn dotlib-btn--primary">
                Explore Dotfiles
              </Link>
            </div>
          )
        ) : bookmarkedPosts.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: '780px' }}>
            {bookmarkedPosts.map(post => (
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
              <Icon icon={faBookmark} />
            </div>
            <h3 className="dotlib-empty__title">No bookmarked threads</h3>
            <p className="dotlib-empty__desc">
              Bookmark community threads you want to revisit.
            </p>
          </div>
        )}
      </div>
    </Layout>
  );
}
