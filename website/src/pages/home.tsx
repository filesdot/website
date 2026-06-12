// src/pages/home.tsx
import { Link } from 'react-router-dom';
import { useAuthState } from '../hooks/useAuthState';
import { UserAvatar } from '../components/UserAvatar';

export function Home() {
  const { isAuthenticated, user, isLoading } = useAuthState();

  return (
    <div className="home-page">
      <div className="home-container">
        {/* Titlebar Imitasi WM */}
        <div className="wm-titlebar">
          <div className="wm-titlebar__dots">
            <span className="dot dot--red" />
            <span className="dot dot--yellow" />
            <span className="dot dot--green" />
          </div>
          <span className="wm-titlebar__text">dotfiles@qzz:~</span>
        </div>

        {/* Body */}
        <div className="home-body">
          {isLoading ? (
            <div className="home-loading">
              <div className="loading-spinner" />
              <p className="loading-text">CHECKING SESSION...</p>
            </div>
          ) : !isAuthenticated ? (
            <>
              <div className="home-ascii-art">
{`  ╔══════════════════════════════════╗
  ║   ____       _   __              ║
  ║  |  _ \\  ___| |_| |_ ___  _ __   ║
  ║  | | | |/ _ \\ __| __/ _ \\| '__|  ║
  ║  | |_| |  __/ |_| || (_) | |     ║
  ║  |____/ \\___|\\__|\\__\\___/|_|     ║
  ║                                  ║
  ║      L I B R A R Y               ║
  ╚══════════════════════════════════╝`}
              </div>

              <p className="home-desc">
                PERSONAL ARCHIVE FOR LINUX RICING CONFIGURATIONS.
                HYPRLAND. DWMLAND. AWESOME. I3. ALL THE DOTFILES.
              </p>

              <Link to="/auth" className="btn btn--primary btn--lg">
                AUTHENTICATE →
              </Link>
            </>
          ) : (
            <div className="home-connected">
              <div className="home-connected__header">
                <div className="home-connected__status">
                  <span className="status-dot" /> USER_CONNECTED
                </div>
                <UserAvatar />
              </div>
              <p className="home-connected__text">
                WELCOME BACK, {user?.name?.toUpperCase() || 'ANONYMOUS'}.
                SESSION ACTIVE. ACCESSING ARCHIVE...
              </p>
              <Link to="/gallery" className="btn btn--primary btn--lg">
                ENTER LIBRARY →
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}