// src/pages/SettingsPage.tsx
import { useState } from 'react';
import { useTheme } from '../hooks/useTheme';

export function SettingsPage() {
  const [activeSection, setActiveSection] = useState('profile');
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="settings-layout">
      {/* SIDEBAR */}
      <div className="settings-sidebar window-container">
        <div className="window-titlebar">
          <div className="window-dots"><span className="dot dot--red" /><span className="dot dot--yellow" /><span className="dot dot--green" /></div>
          <span className="window-title">config.sh</span>
        </div>
        <nav className="settings-nav">
          <button className={`settings-nav-item ${activeSection === 'profile' ? 'active' : ''}`} onClick={() => setActiveSection('profile')}>👤 Profile</button>
          <button className={`settings-nav-item ${activeSection === 'account' ? 'active' : ''}`} onClick={() => setActiveSection('account')}>🔐 Account</button>
          <button className={`settings-nav-item ${activeSection === 'preferences' ? 'active' : ''}`} onClick={() => setActiveSection('preferences')}>⚙ Preferences</button>
          <div className="settings-nav-divider" />
          <button className="settings-nav-item settings-nav-item--danger">⚠ Delete Account</button>
        </nav>
      </div>

      {/* CONTENT */}
      <div className="settings-content window-container">
        <div className="window-titlebar">
          <span className="window-title">~/{activeSection}</span>
        </div>
        <div className="window-body settings-body">
          {activeSection === 'profile' && (
            <div className="settings-section">
              <h3>Edit Profile</h3>
              <div className="form-group">
                <label>Custom URL</label>
                <input type="text" defaultValue="ricemaster" className="modal-form__input" />
              </div>
              <div className="form-group">
                <label>Bio</label>
                <textarea rows={4} className="modal-form__textarea" defaultValue="Hyprland enthusiast..." />
              </div>
              <div className="form-group">
                <label>Social Links (Comma separated)</label>
                <input type="text" defaultValue="github.com/ricemaster, twitter.com/ricemaster" className="modal-form__input" />
              </div>
              <button className="btn btn--primary">SAVE CHANGES</button>
            </div>
          )}

          {activeSection === 'preferences' && (
            <div className="settings-section">
              <h3>Appearance</h3>
              <div className="setting-row">
                <div>
                  <h4>Theme</h4>
                  <p>Choose your preferred color scheme.</p>
                </div>
                <button className="btn btn--secondary" onClick={toggleTheme}>
                  {theme === 'dark' ? '🌙 DARK' : '☀️ LIGHT'}
                </button>
              </div>
            </div>
          )}
          
          {activeSection === 'account' && (
             <div className="settings-section">
               <h3>Account Security</h3>
               <p>Manage your email and connected providers.</p>
               <button className="btn btn--secondary">Change Password</button>
             </div>
          )}
        </div>
      </div>
    </div>
  );
}