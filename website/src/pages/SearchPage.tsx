// src/pages/SearchPage.tsx
import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { DotfileCard } from '../components/DotfileCard';
import { fetchDotfiles } from '../lib/api';
import { socialService } from '../services/socialService';
import { useAuthState } from '../hooks/useAuthState';
import { usePageTitle } from '../hooks/usePageTitle';
import { Icon } from '../components/Icon';
import {
  faMagnifyingGlass,
  faHeart,
  faComment,
  faArrowRight,
  faCircleInfo,
} from '../lib/faIcons';
import type { Dotfile } from '../types/dotfile';
import type { SocialPost, SocialTag } from '../types/social';

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryParam = searchParams.get('q') || '';
  usePageTitle(
    queryParam ? `Search: "${queryParam}" | Dotlib` : 'Search Dotlib | Dotlib',
    'Search across Linux dotfiles, community threads, creators, and technology ecosystems.'
  );
  const { token, user } = useAuthState();

  const [inputVal, setInputVal] = useState(queryParam);
  const [activeTab, setActiveTab] = useState<'all' | 'dotfiles' | 'posts' | 'tags'>('all');

  const [dotfiles, setDotfiles] = useState<Dotfile[]>([]);
  const [posts, setPosts] = useState<SocialPost[]>([]);
  const [tags, setTags] = useState<SocialTag[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function doSearch() {
      setIsLoading(true);
      try {
        const allDf = await fetchDotfiles(token);
        const results = await socialService.searchAll(queryParam, token, allDf);
        setDotfiles(results.dotfiles);
        setPosts(results.posts);
        setTags(results.tags);
      } catch (err) {
        console.error('Search error:', err);
      } finally {
        setIsLoading(false);
      }
    }
    doSearch();
  }, [queryParam, token]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchParams({ q: inputVal.trim() });
  };

  return (
    <Layout>
      <div style={{ padding: '1.5rem 0' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.5rem' }}>
          Search Dotlib
        </h1>
        <p style={{ color: 'var(--fg-secondary)', marginBottom: '1.5rem' }}>
          Search across configurations, community threads, creators, and technology ecosystems.
        </p>

        {/* Search Bar */}
        <form
          onSubmit={handleSearchSubmit}
          style={{
            display: 'flex',
            gap: '0.75rem',
            maxWidth: '640px',
            marginBottom: '2rem',
          }}
        >
          <input
            type="text"
            placeholder="Search Hyprland, Niri, Neovim, Arch, author name..."
            value={inputVal}
            onChange={e => setInputVal(e.target.value)}
            style={{ flex: 1, padding: '0.65rem 1rem', fontSize: '1rem' }}
          />
          <button type="submit" className="dotlib-btn dotlib-btn--primary">
            <Icon icon={faMagnifyingGlass} /> Search
          </button>
        </form>

        {/* Quick Filter Suggestion Strip */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginBottom: '2rem' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--fg-muted)', alignSelf: 'center' }}>
            Try searching:
          </span>
          {[
            'hyprland',
            'niri',
            'sway',
            'waybar',
            'neovim',
            'kitty',
            'arch',
            'nixos',
            'fedora',
          ].map(s => (
            <button
              key={s}
              type="button"
              onClick={() => {
                setInputVal(s);
                setSearchParams({ q: s });
              }}
              className="dotlib-tag-pill"
            >
              #{s}
            </button>
          ))}
        </div>

        {queryParam ? (
          <>
            <div className="dotlib-feed-tabs">
              <button
                onClick={() => setActiveTab('all')}
                className={`dotlib-feed-tab ${
                  activeTab === 'all' ? 'dotlib-feed-tab--active' : ''
                }`}
              >
                All Results ({dotfiles.length + posts.length + tags.length})
              </button>
              <button
                onClick={() => setActiveTab('dotfiles')}
                className={`dotlib-feed-tab ${
                  activeTab === 'dotfiles' ? 'dotlib-feed-tab--active' : ''
                }`}
              >
                Dotfiles ({dotfiles.length})
              </button>
              <button
                onClick={() => setActiveTab('posts')}
                className={`dotlib-feed-tab ${
                  activeTab === 'posts' ? 'dotlib-feed-tab--active' : ''
                }`}
              >
                Threads ({posts.length})
              </button>
              <button
                onClick={() => setActiveTab('tags')}
                className={`dotlib-feed-tab ${
                  activeTab === 'tags' ? 'dotlib-feed-tab--active' : ''
                }`}
              >
                Ecosystems ({tags.length})
              </button>
            </div>

            {isLoading ? (
              <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--fg-muted)' }}>
                Searching Linux repository...
              </div>
            ) : (
              <div>
                {(activeTab === 'all' || activeTab === 'tags') && tags.length > 0 && (
                  <div style={{ marginBottom: '2rem' }}>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '0.75rem' }}>
                      Ecosystems & Tags
                    </h3>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
                      {tags.map(t => (
                        <Link
                          key={t.id}
                          to={`/tags/${t.name}`}
                          className="dotlib-tag-pill"
                          style={{ padding: '0.55rem 1rem', fontSize: '0.9rem' }}
                        >
                          #{t.name} ({t.usage_count})
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {(activeTab === 'all' || activeTab === 'dotfiles') && (
                  <div style={{ marginBottom: '2.5rem' }}>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '0.75rem' }}>
                      Dotfile Configurations ({dotfiles.length})
                    </h3>
                    {dotfiles.length > 0 ? (
                      <div className="dotlib-grid">
                        {dotfiles.map(df => (
                          <DotfileCard
                            key={df.id}
                            dotfile={df}
                            isOwner={user?.id === df.user_id}
                            onDelete={() => {}}
                          />
                        ))}
                      </div>
                    ) : (
                      <p style={{ color: 'var(--fg-muted)', fontSize: '0.9rem' }}>
                        No dotfiles found matching "{queryParam}".
                      </p>
                    )}
                  </div>
                )}

                {(activeTab === 'all' || activeTab === 'posts') && (
                  <div>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '0.75rem' }}>
                      Community Threads ({posts.length})
                    </h3>
                    {posts.length > 0 ? (
                      <div
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '1rem',
                          maxWidth: '780px',
                        }}
                      >
                        {posts.map(post => (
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
                      <p style={{ color: 'var(--fg-muted)', fontSize: '0.9rem' }}>
                        No community threads found matching "{queryParam}".
                      </p>
                    )}
                  </div>
                )}

                {dotfiles.length === 0 && posts.length === 0 && tags.length === 0 && (
                  <div className="dotlib-empty">
                    <div className="dotlib-empty__icon">
                      <Icon icon={faCircleInfo} />
                    </div>
                    <h3 className="dotlib-empty__title">No matches for "{queryParam}"</h3>
                    <p className="dotlib-empty__desc">
                      Try shorter keywords like <code>hyprland</code>, <code>sway</code>, or <code>neovim</code>.
                    </p>
                  </div>
                )}
              </div>
            )}
          </>
        ) : (
          <div className="dotlib-empty">
            <div className="dotlib-empty__icon">
              <Icon icon={faMagnifyingGlass} />
            </div>
            <h3 className="dotlib-empty__title">Enter a search term above</h3>
            <p className="dotlib-empty__desc">
              Search across Hyprland, Niri, Sway setups, terminal configs, authors, and tags.
            </p>
          </div>
        )}
      </div>
    </Layout>
  );
}
