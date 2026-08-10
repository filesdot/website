// src/pages/ProfilePage.tsx
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { DotfileCard } from '../components/DotfileCard';
import { fetchDotfiles, deleteDotfile } from '../lib/api';
import { socialService } from '../services/socialService';
import { githubService } from '../services/githubService';
import { useAuthState } from '../hooks/useAuthState';
import { usePageTitle } from '../hooks/usePageTitle';
import { Icon } from '../components/Icon';
import {
  faGithub,
  faCheck,
  faUserPlus,
  faHeart,
  faComment,
  faArrowRight,
  faBookmark,
  faFolderOpen,
  faCircleInfo,
  faBuilding,
  faLocationDot,
  faLink,
} from '../lib/faIcons';
import type { Dotfile } from '../types/dotfile';
import type { SocialPost, GitHubProfile } from '../types/social';

export function ProfilePage() {
  const { username } = useParams<{ username: string }>();
  const { user } = useAuthState();

  const [ghUser, setGhUser] = useState<GitHubProfile | null>(null);
  const [ghError, setGhError] = useState<'unavailable' | 'not_found' | null>(null);
  const [dotfiles, setDotfiles] = useState<Dotfile[]>([]);
  const [posts, setPosts] = useState<SocialPost[]>([]);
  const [activeTab, setActiveTab] = useState<'dotfiles' | 'posts' | 'bookmarks'>('dotfiles');
  const [isFollowing, setIsFollowing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // The username from the URL is the GitHub username
  const profileUsername = username || '';

  // Determine if this is the authenticated user's own profile
  const isOwnProfile =
    !!user &&
    !!profileUsername &&
    user.githubIdentityAvailable &&
    user.username?.toLowerCase() === profileUsername.toLowerCase();

  usePageTitle(
    ghUser
      ? `${ghUser.name} (@${ghUser.github_username}) | Dotlib`
      : profileUsername
        ? `@${profileUsername} | Dotlib`
        : 'Profile | Dotlib',
    ghUser?.bio || 'Developer profile on Dotlib'
  );

  useEffect(() => {
    async function loadProfile() {
      setIsLoading(true);
      setGhError(null);
      setGhUser(null);

      try {
        // Fetch GitHub profile, dotfiles, and posts in parallel
        const [profile, allDf, allPosts] = await Promise.all([
          profileUsername
            ? githubService.getGitHubUser(profileUsername)
            : Promise.resolve(null),
          fetchDotfiles(),
          socialService.getPosts('discover', user?.id),
        ]);

        if (profile) {
          setGhUser(profile);
        } else if (profileUsername) {
          // GitHub profile could not be fetched
          setGhError('unavailable');
        }

        // Filter dotfiles by this user
        const userDf = allDf.filter(df => {
          const authorMatch =
            df.author_username?.toLowerCase() === profileUsername.toLowerCase() ||
            df.author_name?.toLowerCase() === profileUsername.toLowerCase();
          const ownerMatch = isOwnProfile && df.user_id === user?.id;
          return authorMatch || ownerMatch;
        });
        setDotfiles(userDf);

        // Filter posts by this user
        const userPosts = allPosts.filter(p => {
          const authorMatch =
            p.author_username?.toLowerCase() === profileUsername.toLowerCase() ||
            p.author_name?.toLowerCase() === profileUsername.toLowerCase();
          const ownerMatch = isOwnProfile && p.user_id === user?.id;
          return authorMatch || ownerMatch;
        });
        setPosts(userPosts);

        // Check follow state
        if (user && profile) {
          const followed = socialService.getFollowedUserIds(user.id);
          setIsFollowing(
            followed.includes(String(profile.github_user_id)) ||
              followed.includes(profile.github_username)
          );
        }
      } catch (err) {
        console.error('Profile load error:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadProfile();
  }, [profileUsername, user, isOwnProfile]);

  const handleToggleFollow = async () => {
    if (!user || !ghUser) {
      alert('Please sign in to follow creators.');
      return;
    }
    const followingNow = await socialService.toggleFollow(
      user.id,
      String(ghUser.github_user_id || ghUser.github_username)
    );
    setIsFollowing(followingNow);
  };

  const handleDeleteDotfile = async (id: string) => {
    if (!window.confirm('Delete this dotfile?')) return;
    try {
      await deleteDotfile(id);
      setDotfiles(prev => prev.filter(d => d.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  if (isLoading) {
    return (
      <Layout>
        <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--fg-muted)' }}>
          Loading developer profile...
        </div>
      </Layout>
    );
  }

  // Use real GitHub data or show unavailable state
  const displayName = ghUser?.name || profileUsername || 'Unknown';
  const displayUsername = ghUser?.github_username || profileUsername || 'unknown';
  const avatarUrl = ghUser?.avatar_url;
  const bio = ghUser?.bio || '';
  const profileUrl = ghUser?.profile_url || (profileUsername ? `https://github.com/${profileUsername}` : '#');
  const publicRepos = ghUser?.public_repos || 0;
  const followers = ghUser?.followers || 0;
  const following = ghUser?.following || 0;
  const company = ghUser?.company;
  const location = ghUser?.location;
  const blog = ghUser?.blog;

  // Dotlib-specific stats
  const dotlibFollowers = 0; // TODO: fetch from socialService
  const dotlibFollowing = 0; // TODO: fetch from socialService

  return (
    <Layout>
      <div style={{ padding: '1.5rem 0' }}>
        {/* GitHub Developer Profile Header */}
        <div className="dotlib-profile-header">
          <div className="dotlib-profile-user">
            {avatarUrl ? (
              <img src={avatarUrl} alt={displayName} className="dotlib-profile-avatar" />
            ) : (
              <div
                className="dotlib-profile-avatar"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'var(--bg-surface-2)',
                  fontSize: '2rem',
                  fontWeight: 700,
                  color: 'var(--fg-muted)',
                }}
              >
                {displayName.charAt(0).toUpperCase()}
              </div>
            )}
            <div className="dotlib-profile-info">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                <h1 className="dotlib-profile-name">{displayName}</h1>
                {ghUser && (
                  <span className="dotlib-brand__badge" style={{ fontSize: '0.7rem' }}>
                    GITHUB VERIFIED
                  </span>
                )}
              </div>
              <span className="dotlib-profile-handle">@{displayUsername}</span>

              {bio && <p className="dotlib-profile-bio">{bio}</p>}

              {/* GitHub meta info: company, location, blog */}
              {(company || location || blog) && (
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '0.75rem',
                    marginTop: '0.4rem',
                    fontSize: '0.82rem',
                    color: 'var(--fg-secondary)',
                  }}
                >
                  {company && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                      <Icon icon={faBuilding} size="xs" /> {company}
                    </span>
                  )}
                  {location && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                      <Icon icon={faLocationDot} size="xs" /> {location}
                    </span>
                  )}
                  {blog && (
                    <a
                      href={blog.startsWith('http') ? blog : `https://${blog}`}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        color: 'var(--accent)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.3rem',
                      }}
                    >
                      <Icon icon={faLink} size="xs" /> {blog}
                    </a>
                  )}
                </div>
              )}

              {/* GitHub stats */}
              {ghUser && (
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '1rem',
                    marginTop: '0.6rem',
                    fontSize: '0.85rem',
                  }}
                >
                  <a
                    href={profileUrl}
                    target="_blank"
                    rel="noreferrer"
                    style={{ color: 'var(--accent)', fontWeight: 600 }}
                  >
                    <Icon icon={faGithub} size="xs" /> GitHub Profile ↗
                  </a>
                  <span style={{ color: 'var(--fg-muted)' }}>•</span>
                  <span style={{ color: 'var(--fg-secondary)' }}>
                    <strong>{publicRepos}</strong> GitHub Repositories
                  </span>
                  <span style={{ color: 'var(--fg-muted)' }}>•</span>
                  <span style={{ color: 'var(--fg-secondary)' }}>
                    <strong>{followers}</strong> GitHub Followers
                  </span>
                  <span style={{ color: 'var(--fg-muted)' }}>•</span>
                  <span style={{ color: 'var(--fg-secondary)' }}>
                    <strong>{following}</strong> GitHub Following
                  </span>
                </div>
              )}

              {/* GitHub unavailable state */}
              {ghError === 'unavailable' && !ghUser && (
                <div
                  style={{
                    marginTop: '0.75rem',
                    padding: '0.6rem 0.85rem',
                    background: 'color-mix(in srgb, var(--accent-orange) 10%, transparent)',
                    border: '1px solid color-mix(in srgb, var(--accent-orange) 30%, transparent)',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '0.82rem',
                    color: 'var(--fg-secondary)',
                  }}
                >
                  <Icon icon={faCircleInfo} size="xs" /> GitHub profile temporarily unavailable.
                  Showing cached data if available.
                </div>
              )}
            </div>
          </div>

          {/* Stats + Follow button */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '1rem' }}>
            <div className="dotlib-profile-stats">
              <div className="dotlib-profile-stat">
                <span className="dotlib-profile-stat-val">{dotfiles.length}</span>
                <span className="dotlib-profile-stat-lbl">Dotfiles</span>
              </div>
              <div className="dotlib-profile-stat">
                <span className="dotlib-profile-stat-val">{posts.length}</span>
                <span className="dotlib-profile-stat-lbl">Threads</span>
              </div>
              <div className="dotlib-profile-stat">
                <span className="dotlib-profile-stat-val">{dotlibFollowers}</span>
                <span className="dotlib-profile-stat-lbl">Followers</span>
              </div>
              <div className="dotlib-profile-stat">
                <span className="dotlib-profile-stat-val">{dotlibFollowing}</span>
                <span className="dotlib-profile-stat-lbl">Following</span>
              </div>
            </div>

            {!isOwnProfile && (
              <button
                onClick={handleToggleFollow}
                className={`dotlib-btn ${
                  isFollowing ? 'dotlib-btn--secondary' : 'dotlib-btn--primary'
                }`}
              >
                {isFollowing ? (
                  <>
                    <Icon icon={faCheck} /> Following
                  </>
                ) : (
                  <>
                    <Icon icon={faUserPlus} /> Follow Creator
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Profile Tabs */}
        <div className="dotlib-feed-tabs">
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
            Posts ({posts.length})
          </button>
          {isOwnProfile && (
            <button
              onClick={() => setActiveTab('bookmarks')}
              className={`dotlib-feed-tab ${
                activeTab === 'bookmarks' ? 'dotlib-feed-tab--active' : ''
              }`}
            >
              My Bookmarks
            </button>
          )}
        </div>

        {/* Tab Content */}
        {activeTab === 'dotfiles' ? (
          dotfiles.length > 0 ? (
            <div className="dotlib-grid">
              {dotfiles.map(df => (
                <DotfileCard
                  key={df.id}
                  dotfile={df}
                  isOwner={isOwnProfile}
                  onDelete={handleDeleteDotfile}
                />
              ))}
            </div>
          ) : (
            <div className="dotlib-empty">
              <div className="dotlib-empty__icon">
                <Icon icon={faFolderOpen} />
              </div>
              <h3 className="dotlib-empty__title">No dotfiles published</h3>
              <p className="dotlib-empty__desc">
                This developer hasn't published any setups yet.
              </p>
            </div>
          )
        ) : activeTab === 'posts' ? (
          posts.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: '780px' }}>
              {posts.map(post => (
                <div key={post.id} className="dotlib-post-card">
                  <div className="dotlib-post-header">
                    <div className="dotlib-post-author">
                      <img
                        src={post.author_image || avatarUrl}
                        alt={post.author_name}
                        className="dotlib-post-avatar"
                      />
                      <div className="dotlib-post-meta">
                        <span className="dotlib-post-name">{post.author_name}</span>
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
                      <Icon icon={faHeart} size="xs" /> {post.likes_count} ·{' '}
                      <Icon icon={faComment} size="xs" /> {post.comments_count}
                    </span>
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
              <h3 className="dotlib-empty__title">No threads yet</h3>
              <p className="dotlib-empty__desc">
                This developer hasn't started any discussions.
              </p>
            </div>
          )
        ) : (
          <div className="dotlib-empty">
            <div className="dotlib-empty__icon">
              <Icon icon={faBookmark} />
            </div>
            <h3 className="dotlib-empty__title">Your saved setups</h3>
            <p className="dotlib-empty__desc">
              View your bookmarked dotfiles and threads.
            </p>
            <Link to="/bookmarks" className="dotlib-btn dotlib-btn--primary">
              <Icon icon={faBookmark} /> Open Bookmarks Page
            </Link>
          </div>
        )}
      </div>
    </Layout>
  );
}
