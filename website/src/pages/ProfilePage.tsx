// src/pages/ProfilePage.tsx
import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useAuthState } from '../hooks/useAuthState';
import { EditProfileModal } from '../components/EditProfileModal';
import { profileService, type UserProfile } from '../services/profileService';
import { commentsService } from '../services/commentsService'; // 🛠️ Fixed import path

export function ProfilePage() {
  const { username } = useParams<{ username: string }>();
  const { user, token } = useAuthState(); // 🛠️ Get user and token
  
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [comments, setComments] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'dotfiles' | 'comments' | 'about'>('dotfiles');

  const isOwnProfile = user?.id === profile?.user_id || user?.name === username;

  useEffect(() => {
    async function fetchData() {
      if (!token) return;
      setIsLoading(true);
      try {
        const targetIdentifier = username || user?.id;
        if (!targetIdentifier) return;

        // 1. Fetch Profile
        const profileData = await profileService.getProfile(targetIdentifier, token);
        
        if (profileData) {
          const enrichedProfile = {
            ...profileData,
            stats: profileData.stats || { dotfiles: 0, upvotes: 0, comments: 0 },
            joinedDate: profileData.joinedDate || profileData.created_at,
          };
          setProfile(enrichedProfile);

          // 2. Fetch Comments
          const commentsData = await commentsService.getCommentsByUser(profileData.user_id, token);
          setComments(commentsData);
        } else {
          setProfile(null);
        }
      } catch (error) {
        console.error("Failed to fetch profile", error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, [username, user, token]);

  const handleProfileUpdated = async (updatedData: Partial<UserProfile>) => {
    if (!user || !token || !profile) return;
    try {
      const freshProfile = await profileService.upsertProfile(user.id, updatedData, token);
      setProfile({
        ...profile,
        ...freshProfile,
        stats: profile.stats, 
        joinedDate: profile.joinedDate,
      });
      setIsEditModalOpen(false);
      
      if (updatedData.username && !username) {
        window.history.replaceState({}, '', `/u/${updatedData.username}`);
      }
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Failed to update profile');
    }
  };

  if (isLoading) return <div className="page-container">Loading profile...</div>;

  // 🛠️ BLANK PROFILE STATE
  if (!profile || (!profile.username && !profile.bio && isOwnProfile)) {
    return (
      <div className="profile-page">
        <div className="blank-profile-card window-container">
          <div className="window-titlebar">
            <div className="window-dots"><span className="dot dot--red" /><span className="dot dot--yellow" /><span className="dot dot--green" /></div>
            <span className="window-title">welcome.sh</span>
          </div>
          <div className="window-body blank-profile-body">
            <span className="blank-icon">👤</span>
            <h2>Welcome to your Profile!</h2>
            <p>Your profile is currently blank. Set up your custom URL, bio, and social links.</p>
            <button className="btn btn--primary btn--large" onClick={() => setIsEditModalOpen(true)}>
              ✏️ COMPLETE PROFILE
            </button>
          </div>
        </div>
        
        {isEditModalOpen && profile && (
          <EditProfileModal profile={profile} onClose={() => setIsEditModalOpen(false)} onSave={handleProfileUpdated} />
        )}
      </div>
    );
  }

  // 🛠️ NORMAL PROFILE VIEW
  return (
    <div className="profile-page">
      <div className="profile-banner" style={{ background: profile.banner_url || 'var(--bg-secondary)' }}>
        <div className="profile-avatar-wrapper">
          <img src={profile.avatar_url || 'https://via.placeholder.com/150'} alt={profile.name} className="profile-avatar" />
        </div>
      </div>

      <div className="profile-header-info">
        <div className="profile-header-top">
          <div>
            <h1 className="profile-name">{profile.name || 'Anonymous'}</h1>
            <span className="profile-username">@{profile.username || 'user'}</span>
          </div>
          <div className="profile-header-actions">
            <button className="btn btn--secondary" onClick={() => navigator.clipboard.writeText(window.location.href)}>⚲ SHARE</button>
            {isOwnProfile && <button className="btn btn--primary" onClick={() => setIsEditModalOpen(true)}>⚙ EDIT PROFILE</button>}
          </div>
        </div>
        
        <p className="profile-bio">{profile.bio || 'No bio yet.'}</p>

        <div className="profile-socials">
          {profile.socials?.github && <a href={`https://github.com/${profile.socials.github}`} target="_blank" className="social-link">🐙 GitHub</a>}
          {profile.socials?.twitter && <a href={`https://twitter.com/${profile.socials.twitter}`} target="_blank" className="social-link">🐦 Twitter</a>}
          {profile.socials?.website && <a href={profile.socials.website} target="_blank" className="social-link">🔗 Website</a>}
        </div>

        <div className="profile-stats-grid">
          <div className="profile-stat"><span className="stat-val">{profile.stats?.dotfiles || 0}</span><span className="stat-lbl">DOTFILES</span></div>
          <div className="profile-stat"><span className="stat-val">{profile.stats?.upvotes || 0}</span><span className="stat-lbl">UPVOTES</span></div>
          <div className="profile-stat"><span className="stat-val">{profile.stats?.comments || 0}</span><span className="stat-lbl">COMMENTS</span></div>
        </div>
      </div>

      <div className="profile-tabs">
        <button className={`profile-tab ${activeTab === 'dotfiles' ? 'active' : ''}`} onClick={() => setActiveTab('dotfiles')}>DOTFILES</button>
        <button className={`profile-tab ${activeTab === 'comments' ? 'active' : ''}`} onClick={() => setActiveTab('comments')}>COMMENTS</button>
        <button className={`profile-tab ${activeTab === 'about' ? 'active' : ''}`} onClick={() => setActiveTab('about')}>ABOUT</button>
      </div>

      <div className="profile-content">
        {activeTab === 'dotfiles' && <p className="empty-state">Loading dotfiles...</p>}
        {activeTab === 'comments' && (
          <div className="comments-list">
            {comments.length > 0 ? comments.map((c: any) => (
              <div key={c.id} className="comment-item">
                <p className="comment-item__text">{c.content}</p>
              </div>
            )) : <p className="empty-state">No comments yet.</p>}
          </div>
        )}
        {activeTab === 'about' && <p className="empty-state">Member since {new Date(profile.joinedDate || profile.created_at).toLocaleDateString()}</p>}
      </div>

      {isEditModalOpen && (
        <EditProfileModal profile={profile} onClose={() => setIsEditModalOpen(false)} onSave={handleProfileUpdated} />
      )}
    </div>
  );
}