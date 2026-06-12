// src/components/EditProfileModal.tsx
import { useAuthState } from '../hooks/useAuthState';
import { useState, useEffect, type FormEvent } from 'react'; // 🛠️ Added useEffect
import { profileService, type UserProfile } from '../services/profileService'; // 🛠️ Added profileService

interface EditProfileModalProps {
  profile: UserProfile;
  onClose: () => void;
  onSave: (data: Partial<UserProfile>) => void;
}

export function EditProfileModal({ profile, onClose, onSave }: EditProfileModalProps) {
  const { token } = useAuthState(); // 🛠️ ADD THIS LINE
  const [form, setForm] = useState({
    username: profile.username || '',
    bio: profile.bio || '',
    github: profile.socials?.github || '',
    twitter: profile.socials?.twitter || '',
    discord: profile.socials?.discord || '',
    website: profile.socials?.website || '',
  });
  const [isSaving, setIsSaving] = useState(false);
  // Inside EditProfileModal.tsx, add this state and effect:
const [isUsernameAvailable, setIsUsernameAvailable] = useState<boolean | null>(null);

  useEffect(() => {
    // 🛠️ Skip check if no token or username is too short
    if (!token || form.username.length < 3) {
      setIsUsernameAvailable(null);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        // 🛠️ FIXED: Use 'checkUsername', pass the 'token', and handle the boolean response
        const isAvailable = await profileService.checkUsername(form.username, token);
        setIsUsernameAvailable(isAvailable);
      } catch {
        setIsUsernameAvailable(null);
      }
    }, 500); // Debounce by 500ms
    
    return () => clearTimeout(timer);
  }, [form.username, token]); // 🛠️ Added token to dependency array

// Then, right under the username input, add this hint:
{isUsernameAvailable === false && (
  <span className="modal-form__hint modal-form__hint--error">Username is already taken!</span>
)}
{isUsernameAvailable === true && (
  <span className="modal-form__hint" style={{ color: 'var(--accent-green)' }}>Username is available!</span>
)}

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    
    // 🛠️ REPLACE with actual API call to update user profile
    // await profileService.updateProfile(form);
    await new Promise(r => setTimeout(r, 500)); // Mock API delay

    onSave({
      username: form.username,
      bio: form.bio,
      socials: {
        github: form.github,
        twitter: form.twitter,
        discord: form.discord,
        website: form.website,
      }
    });
    setIsSaving(false);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-container" onClick={e => e.stopPropagation()}>
        <div className="modal-container__titlebar">
          <div className="modal-container__titlebar-dots">
            <span className="dot dot--red" onClick={onClose} />
            <span className="dot dot--yellow" />
            <span className="dot dot--green" />
          </div>
          <span className="modal-container__titlebar-text">edit_profile.sh</span>
          <button className="modal-container__close" onClick={onClose}>×</button>
        </div>
        
        <form className="modal-form" onSubmit={handleSubmit}>
          <div className="modal-form__field">
            <label className="modal-form__label">CUSTOM URL (Username) *</label>
            <div className="input-with-prefix">
              <span className="input-prefix">/u/</span>
              <input 
                type="text" 
                className="modal-form__input" 
                value={form.username}
                onChange={e => setForm(prev => ({ ...prev, username: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '') }))}
                placeholder="yourname"
                required
              />
            </div>
          </div>

          <div className="modal-form__field">
            <label className="modal-form__label">BIO</label>
            <textarea 
              className="modal-form__textarea" 
              rows={3}
              value={form.bio}
              onChange={e => setForm(prev => ({ ...prev, bio: e.target.value }))}
              placeholder="Tell us about your setup..."
            />
          </div>

          <div className="modal-form__divider-text">SOCIAL LINKS</div>

          <div className="modal-form__row">
            <div className="modal-form__field modal-form__field--grow">
              <label className="modal-form__label">🐙 GITHUB</label>
              <input type="text" className="modal-form__input" value={form.github} onChange={e => setForm(prev => ({ ...prev, github: e.target.value }))} placeholder="username" />
            </div>
            <div className="modal-form__field modal-form__field--grow">
              <label className="modal-form__label">🐦 TWITTER</label>
              <input type="text" className="modal-form__input" value={form.twitter} onChange={e => setForm(prev => ({ ...prev, twitter: e.target.value }))} placeholder="username" />
            </div>
          </div>

          <div className="modal-form__row">
            <div className="modal-form__field modal-form__field--grow">
              <label className="modal-form__label">💬 DISCORD</label>
              <input type="text" className="modal-form__input" value={form.discord} onChange={e => setForm(prev => ({ ...prev, discord: e.target.value }))} placeholder="username#0000" />
            </div>
            <div className="modal-form__field modal-form__field--grow">
              <label className="modal-form__label">🔗 WEBSITE</label>
              <input type="url" className="modal-form__input" value={form.website} onChange={e => setForm(prev => ({ ...prev, website: e.target.value }))} placeholder="https://..." />
            </div>
          </div>

          <div className="modal-form__actions">
            <button type="button" className="btn btn--secondary" onClick={onClose}>CANCEL</button>
            <button type="submit" className="btn btn--primary" disabled={isSaving}>
              {isSaving ? 'SAVING...' : 'SAVE PROFILE'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}