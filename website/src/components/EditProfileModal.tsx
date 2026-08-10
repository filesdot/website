// src/components/EditProfileModal.tsx
import { useAuthState } from '../hooks/useAuthState';
import { useState, useEffect, type FormEvent } from 'react';
import { profileService, type UserProfile } from '../services/profileService';
import { Icon } from './Icon';
import {
  faGithub,
  faXTwitter,
  faDiscord,
  faLink,
  faXmark,
} from '../lib/faIcons';

interface EditProfileModalProps {
  profile: UserProfile;
  onClose: () => void;
  onSave: (data: Partial<UserProfile>) => void;
}

export function EditProfileModal({ profile, onClose, onSave }: EditProfileModalProps) {
  const { token } = useAuthState();
  const [form, setForm] = useState({
    username: profile.username || '',
    bio: profile.bio || '',
    github: profile.socials?.github || '',
    twitter: profile.socials?.twitter || '',
    discord: profile.socials?.discord || '',
    website: profile.socials?.website || '',
  });
  const [isSaving, setIsSaving] = useState(false);
  const [isUsernameAvailable, setIsUsernameAvailable] = useState<boolean | null>(null);

  useEffect(() => {
    if (!token || form.username.length < 3) {
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const isAvailable = await profileService.checkUsername(form.username, token);
        setIsUsernameAvailable(isAvailable);
      } catch {
        setIsUsernameAvailable(null);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [form.username, token]);

  const handleUsernameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextVal = e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '');
    setForm(prev => ({ ...prev, username: nextVal }));
    setIsUsernameAvailable(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    await new Promise(r => setTimeout(r, 500));

    onSave({
      username: form.username,
      bio: form.bio,
      socials: {
        github: form.github,
        twitter: form.twitter,
        discord: form.discord,
        website: form.website,
      },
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
          <span className="modal-container__titlebar-text">Edit Profile</span>
          <button className="modal-container__close" onClick={onClose} aria-label="Close">
            <Icon icon={faXmark} />
          </button>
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
                onChange={handleUsernameChange}
                placeholder="yourname"
                required
              />
            </div>
            {isUsernameAvailable === false && (
              <span className="modal-form__hint modal-form__hint--error" style={{ color: 'var(--accent-red)' }}>
                Username is already taken!
              </span>
            )}
            {isUsernameAvailable === true && (
              <span className="modal-form__hint" style={{ color: 'var(--accent-teal)' }}>
                Username is available!
              </span>
            )}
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
              <label className="modal-form__label">
                <Icon icon={faGithub} size="xs" /> GITHUB
              </label>
              <input
                type="text"
                className="modal-form__input"
                value={form.github}
                onChange={e => setForm(prev => ({ ...prev, github: e.target.value }))}
                placeholder="username"
              />
            </div>
            <div className="modal-form__field modal-form__field--grow">
              <label className="modal-form__label">
                <Icon icon={faXTwitter} size="xs" /> X / TWITTER
              </label>
              <input
                type="text"
                className="modal-form__input"
                value={form.twitter}
                onChange={e => setForm(prev => ({ ...prev, twitter: e.target.value }))}
                placeholder="username"
              />
            </div>
          </div>

          <div className="modal-form__row">
            <div className="modal-form__field modal-form__field--grow">
              <label className="modal-form__label">
                <Icon icon={faDiscord} size="xs" /> DISCORD
              </label>
              <input
                type="text"
                className="modal-form__input"
                value={form.discord}
                onChange={e => setForm(prev => ({ ...prev, discord: e.target.value }))}
                placeholder="username#0000"
              />
            </div>
            <div className="modal-form__field modal-form__field--grow">
              <label className="modal-form__label">
                <Icon icon={faLink} size="xs" /> WEBSITE
              </label>
              <input
                type="url"
                className="modal-form__input"
                value={form.website}
                onChange={e => setForm(prev => ({ ...prev, website: e.target.value }))}
                placeholder="https://..."
              />
            </div>
          </div>

          <div className="modal-form__actions">
            <button type="button" className="btn btn--secondary" onClick={onClose}>
              CANCEL
            </button>
            <button type="submit" className="btn btn--primary" disabled={isSaving}>
              {isSaving ? 'SAVING...' : 'SAVE PROFILE'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
