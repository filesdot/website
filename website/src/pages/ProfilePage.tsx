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
} from '../lib/faIcons';
import type { Dotfile } from '../types/dotfile';
import type { SocialPost, CachedGitHubUser } from '../types/social';

export function ProfilePage() {
  const { username } = useParams<{ username: string }>();
  const { user, token } = useAuthState();

  const [ghUser, setGhUser] = useState<CachedGitHubUser | null>(null);
  const [dotfiles, setDotfiles] = useState<Dotfile[]>([]);
  const [posts, setPosts] = useState<SocialPost[]>([]);
  const [activeTab, setActiveTab] = useState<'dotfiles' | 'posts' | 'bookmarks'>('dotfiles');
  const [isFollowing, setIsFollowing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const cleanUsername = username || user?.username || user?.name || 'flessan';
  usePageTitle(
    `${ghUser?.name || cleanUsername} (@${cleanUsername}) | Dotlib`,
    ghUser?.bio || 'Linux developer & dotfiles creator.'
  );
  const isOwnProfile =
    (user?.username && user.username.toLowerCase() === cleanUsername.toLowerCase()) ||
    (user?.name && user.name.toLowerCase() === cleanUsername.toLowerCase());

  useEffect(() => {
    async function loadProfile() {
      setIsLoading(true);
      try {
        const [profile, allDf, allPosts] = await Promise.all([
          githubService.getGitHubUser(cleanUsername),
          fetchDotfiles(token),
          socialService.getPosts(token, 'discover', user?.id),
        ]);

        setGhUser(profile);

        // Filter dotfiles by this user
        const userDf = allDf.filter(
          df =>
            (df.author_username &&
              df.author_username.toLowerCase() === cleanUsername.toLowerCase()) ||
            (df.author_name &&
              df.author_name.toLowerCase() === cleanUsername.toLowerCase()) ||
            (isOwnProfile && df.user_id === user?.id)
        );
        setDotfiles(userDf);

        // Filter posts by this user
        const userPosts = allPosts.filter(
          p =>
            (p.author_username &&
              p.author_username.toLowerCase() === cleanUsername.toLowerCase()) ||
            (p.author_name &&
              p.author_name.toLowerCase() === cleanUsername.toLowerCase()) ||
            (isOwnProfile && p.user_id === user?.id)
        );
        setPosts(userPosts);

        if (user && profile) {
          const followed = socialService.getFollowedUserIds(user.id);
          setIsFollowing(
            followed.includes(profile.user_id) || followed.includes(cleanUsername)
          );
        }
      } catch (err) {
        console.error('Profile load error:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadProfile();
  }, [cleanUsername, token, user, isOwnProfile]);

  const handleToggleFollow = async () => {
    if (!user || !ghUser) {
      alert('Please sign in to follow creators.');
      return;
    }
    const followingNow = await socialService.toggleFollow(
      user.id,
      ghUser.user_id || cleanUsername
    );
    setIsFollowing(followingNow);
  };

  const handleDeleteDotfile = async (id: string) => {
    if (!window.confirm('Delete this dotfile?')) return;
    try {
      await deleteDotfile(token, id);
      setDotfiles(prev => prev.filter(d => d.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  if (isLoading) {
    return (
      <Layout>
        <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--fg-muted)' }}>
          Loading GitHub developer profile...
        </div>
      </Layout>
    );
  }

  const name = ghUser?.name || cleanUsername;
  const avatar = ghUser?.avatar_url || `https://github.com/${cleanUsername}.png`;
  const bio = ghUser?.bio || 'Linux developer & dotfiles creator.';
  const profileUrl = ghUser?.profile_url || `https://github.com/${cleanUsername}`;
  const publicRepos = ghUser?.public_repos || 0;
  const followers = (ghUser?.followers || 0) + (isFollowing ? 1 : 0);
  const following = ghUser?.following || 0;

  return (
    <Layout>
      <div style={{ padding: '1.5rem 0' }}>
        {/* GitHub Developer Profile Header */}
        <div className="dotlib-profile-header">
          <div className="dotlib-profile-user">
            <img src={avatar} alt={name} className="dotlib-profile-avatar" />
            <div className="dotlib-profile-info">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                <h1 className="dotlib-profile-name">{name}</h1>
                <span className="dotlib-brand__badge" style={{ fontSize: '0.7rem' }}>
                  GITHUB VERIFIED
                </span>
              </div>
              <span className="dotlib-profile-handle">@{ghUser?.github_username || cleanUsername}</span>
              <p className="dotlib-profile-bio">{bio}</p>

              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.5rem', fontSize: '0.85rem' }}>
                <a
                  href={profileUrl}
                  target="_blank"
                  rel="noreferrer"
                  style={{ color: 'var(--accent)', fontWeight: 600 }}
                >
                  <Icon icon={faGithub} size="xs" /> GitHub Profile
                </a>
                <span style={{ color: 'var(--fg-muted)' }}>•</span>
                <span style={{ color: 'var(--fg-secondary)' }}>{publicRepos} public repos</span>
              </div>
            </div>
          </div>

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
                <span className="dotlib-profile-stat-val">{followers}</span>
                <span className="dotlib-profile-stat-lbl">Followers</span>
              </div>
              <div className="dotlib-profile-stat">
                <span className="dotlib-profile-stat-val">{following}</span>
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
                        src={post.author_image || avatar}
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
                      <Icon icon={faHeart} size="xs" /> {post.likes_count} ·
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
