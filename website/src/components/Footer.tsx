// src/components/Footer.tsx
import { Link } from 'react-router-dom';
import { DotlibLogo } from './DotlibLogo';
import { Icon } from './Icon';
import { faGithub } from '../lib/faIcons';

export function Footer() {
  return (
    <footer className="dotlib-footer">
      <div className="dotlib-footer__container">
        <div className="dotlib-footer__left">
          <Link to="/" className="dotlib-brand dotlib-brand--footer">
            <DotlibLogo size={26} />
            <span className="dotlib-brand__name">Dotlib</span>
          </Link>
          <p className="dotlib-footer__desc">
            A public open-source community platform for discovering, sharing,
            and discussing Linux dotfiles and desktop configurations.
          </p>
        </div>

        <div className="dotlib-footer__links">
          <div className="dotlib-footer__group">
            <h4 className="dotlib-footer__title">Explore</h4>
            <Link to="/explore">Discovery Engine</Link>
            <Link to="/feed">Community Feed</Link>
            <Link to="/dotfiles">Dotfiles Directory</Link>
            <Link to="/tags">Ecosystems & Tags</Link>
          </div>

          <div className="dotlib-footer__group">
            <h4 className="dotlib-footer__title">Ecosystems</h4>
            <Link to="/tags/hyprland">Hyprland</Link>
            <Link to="/tags/niri">Niri</Link>
            <Link to="/tags/sway">Sway</Link>
            <Link to="/tags/neovim">Neovim</Link>
          </div>

          <div className="dotlib-footer__group">
            <h4 className="dotlib-footer__title">Community</h4>
            <Link to="/posts">Social Threads</Link>
            <Link to="/search">Global Search</Link>
            <a
              href="https://github.com/flessan/dotfiles-lib"
              target="_blank"
              rel="noreferrer"
            >
              <Icon icon={faGithub} size="xs" /> GitHub Repo
            </a>
            <Link to="/settings">Settings</Link>
          </div>
        </div>
      </div>
      <div className="dotlib-footer__bottom">
        <p>
          <span>© {new Date().getFullYear()} Dotlib Community. Canonical Production Repository.</span>
          <span>Built for Linux users with Cloudflare Edge + Neon PostgreSQL.</span>
        </p>
      </div>
    </footer>
  );
}
