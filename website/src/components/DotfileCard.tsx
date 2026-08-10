// src/components/DotfileCard.tsx
import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import type { Dotfile } from '../types/dotfile';
import { bookmarkService } from '../services/bookmarkService';
import { useAuthState } from '../hooks/useAuthState';
import { sanitizeImageUrl, sanitizeExternalUrl } from '../lib/urlValidator';
import { Icon } from './Icon';
import {
  faTerminal,
  faCaretUp,
  faBookmark,
  faShareNodes,
  faArrowUpRightFromSquare,
  faComment,
  faLink,
  faReddit,
  faXTwitter,
  faSpinner,
  faTrash,
} from '../lib/faIcons';

interface DotfileCardProps {
  dotfile: Dotfile;
  isOwner: boolean;
  onDelete: (id: string) => void;
  onFilter?: (type: 'tag' | 'distro' | 'wm', value: string) => void;
  onBookmark?: (id: string, isNowBookmarked: boolean) => void;
  initialIsBookmarked?: boolean;
}

const DISPLAY_SERVER_COLORS: Record<string, string> = {
  Wayland: 'var(--accent-green)',
  X11: 'var(--accent-orange)',
};

const PLACEHOLDER_GRADIENTS = [
  'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
  'linear-gradient(135deg, #0a0a0a 0%, #1a0a2e 50%, #2d1b69 100%)',
  'linear-gradient(135deg, #0d1117 0%, #161b22 50%, #21262d 100%)',
  'linear-gradient(135deg, #1b1b1b 0%, #2d1f3d 50%, #1a1a2e 100%)',
];

function getPlaceholderGradient(wmDe: string): string {
  let hash = 0;
  for (let i = 0; i < wmDe.length; i++) {
    hash = wmDe.charCodeAt(i) + ((hash << 5) - hash);
  }
  return PLACEHOLDER_GRADIENTS[Math.abs(hash) % PLACEHOLDER_GRADIENTS.length];
}

export function DotfileCard({
  dotfile,
  isOwner,
  onDelete,
  onFilter,
  onBookmark,
  initialIsBookmarked = false,
}: DotfileCardProps) {
  const dsColor = DISPLAY_SERVER_COLORS[dotfile.display_server] || 'var(--accent-blue)';

  const { user, token } = useAuthState();

  const [voteCount, setVoteCount] = useState(dotfile.votes || dotfile.likes_count || 0);
  const [hasVoted, setHasVoted] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isHoveringMedia, setIsHoveringMedia] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [imageError, setImageError] = useState(false);

  const [isBookmarked, setIsBookmarked] = useState(initialIsBookmarked);
  const [isBookmarkLoading, setIsBookmarkLoading] = useState(false);

  const shareRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (shareRef.current && !shareRef.current.contains(event.target as Node)) {
        setIsShareOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleVote = () => {
    if (hasVoted) {
      setVoteCount(prev => Math.max(0, prev - 1));
      setHasVoted(false);
    } else {
      setVoteCount(prev => prev + 1);
      setHasVoted(true);
    }
  };

  const handleShare = (platform?: string) => {
    const shareUrl = `${window.location.origin}/dotfiles/${dotfile.id}`;
    if (platform === 'reddit') {
      window.open(
        `https://reddit.com/submit?url=${encodeURIComponent(shareUrl)}&title=${encodeURIComponent(
          dotfile.name || dotfile.wm_de
        )}`,
        '_blank',
        'noopener,noreferrer'
      );
    } else if (platform === 'twitter') {
      window.open(
        `https://twitter.com/intent/tweet?url=${encodeURIComponent(
          shareUrl
        )}&text=${encodeURIComponent(
          `Check out this ${dotfile.name || dotfile.wm_de} setup on Dotlib!`
        )}`,
        '_blank',
        'noopener,noreferrer'
      );
    } else {
      navigator.clipboard
        .writeText(shareUrl)
        .then(() => alert('Dotfile link copied to clipboard!'))
        .catch(err => console.error('Copy failed:', err));
    }
    setIsShareOpen(false);
  };

  const handleBookmark = async () => {
    if (!user || !token) {
      alert('Please sign in with GitHub to bookmark dotfiles!');
      return;
    }

    setIsBookmarkLoading(true);
    try {
      const newState = await bookmarkService.toggleBookmark(
        dotfile.id,
        user.id,
        isBookmarked,
        token
      );
      setIsBookmarked(newState);
      onBookmark?.(dotfile.id, newState);
    } catch (error) {
      console.error('Failed to toggle bookmark:', error);
      alert('Failed to update bookmark. Please try again.');
    } finally {
      setIsBookmarkLoading(false);
    }
  };

  const rawDescription = dotfile.description || '';
  const shouldTruncate = rawDescription.length > 120;
  const displayedDescription = isExpanded
    ? rawDescription
    : `${rawDescription.substring(0, 120)}...`;

  const safeImgUrl = sanitizeImageUrl(
    dotfile.preview_url || dotfile.screenshot_url
  );
  const safeRepoUrl = sanitizeExternalUrl(
    dotfile.repository_url || dotfile.github_url
  );
  const wmName = dotfile.window_manager || dotfile.wm_de || 'Hyprland';
  const authorName =
    dotfile.author_name || dotfile.author?.name || dotfile.author_username || 'Anonymous User';
  const authorAvatar = sanitizeImageUrl(
    dotfile.author_image || dotfile.author?.avatar,
    'https://github.com/ghost.png'
  );
  const authorUsername =
    dotfile.author_username || dotfile.author?.username || 'anonymous';

  return (
    <article className="df-card">
      {/* ---- Titlebar ---- */}
      <div className="df-card__titlebar">
        <div className="df-card__titlebar-dots">
          <span className="dot dot--red" />
          <span className="dot dot--yellow" />
          <span className="dot dot--green" />
        </div>
        <Link
          to={`/dotfiles/${dotfile.id}`}
          className="df-card__titlebar-text"
          style={{ textDecoration: 'none', color: 'inherit' }}
        >
          {wmName.toLowerCase()}.config
        </Link>
        <div className="df-card__titlebar-actions">
          {isOwner && (
            <button
              className="df-card__delete-btn"
              onClick={() => onDelete(dotfile.id)}
              title="Delete dotfile"
              aria-label="Delete dotfile"
            >
              <Icon icon={faTrash} size="xs" />
            </button>
          )}
        </div>
      </div>

      {/* ---- Screenshot Area ---- */}
      <div
        className="df-card__screenshot"
        onMouseEnter={() => setIsHoveringMedia(true)}
        onMouseLeave={() => setIsHoveringMedia(false)}
      >
        {safeImgUrl && !imageError ? (
          <>
            <Link to={`/dotfiles/${dotfile.id}`} aria-label={`View ${wmName} setup details`}>
              <img
                src={safeImgUrl}
                alt={`Screenshot of ${wmName} on ${dotfile.distro}`}
                loading="lazy"
                onError={() => setImageError(true)}
                className={`df-card__img ${
                  isHoveringMedia && dotfile.preview_video_url
                    ? 'df-card__img--hidden'
                    : ''
                }`}
              />
            </Link>
            {isHoveringMedia && dotfile.preview_video_url && (
              <video
                src={dotfile.preview_video_url}
                className="df-card__video"
                autoPlay
                muted
                loop
                playsInline
              />
            )}
          </>
        ) : (
          <Link
            to={`/dotfiles/${dotfile.id}`}
            className="df-card__screenshot-placeholder"
            style={{
              background: getPlaceholderGradient(wmName),
              textDecoration: 'none',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              width: '100%',
              height: '100%',
            }}
          >
            <span className="df-card__screenshot-icon">
              <Icon icon={faTerminal} size="2x" />
            </span>
            <span className="df-card__screenshot-label" style={{ fontSize: '0.75rem' }}>
              {wmName.toUpperCase()} SETUP
            </span>
          </Link>
        )}
      </div>

      {/* ---- Body ---- */}
      <div className="df-card__body">
        <div className="df-card__author">
          <img
            src={authorAvatar}
            alt={authorName}
            className="df-card__author-avatar"
            onError={e => {
              e.currentTarget.src = 'https://github.com/ghost.png';
            }}
          />
          <Link
            to={`/users/${authorUsername}`}
            className="df-card__author-name"
            style={{ fontWeight: 600, color: 'inherit' }}
          >
            {authorName}
          </Link>
        </div>

        <div className="df-card__header-row">
          <Link
            to={`/dotfiles/${dotfile.id}`}
            className="df-card__wm"
            style={{
              fontSize: '1.05rem',
              fontWeight: 700,
              color: 'var(--fg-primary)',
            }}
          >
            {dotfile.name || wmName}
          </Link>
          <div className="df-card__badges">
            {dotfile.install_method && (
              <span className="df-card__install-badge">{dotfile.install_method}</span>
            )}
            <span
              className="df-card__ds-badge"
              style={{ '--badge-color': dsColor } as React.CSSProperties}
            >
              {dotfile.display_server}
            </span>
          </div>
        </div>

        <p
          className="df-card__distro df-card__distro--clickable"
          onClick={() => onFilter?.('distro', dotfile.distro)}
          title={`Filter by ${dotfile.distro}`}
        >
          <span className="df-card__label">DISTRO</span>
          {dotfile.distro}
        </p>

        {rawDescription && (
          <p className="df-card__desc">
            {shouldTruncate ? displayedDescription : rawDescription}
            {shouldTruncate && (
              <button
                className="df-card__toggle-desc-btn"
                onClick={() => setIsExpanded(!isExpanded)}
              >
                {isExpanded ? ' [ LESS ]' : ' [ READ MORE ]'}
              </button>
            )}
          </p>
        )}

        {dotfile.tags && dotfile.tags.length > 0 && (
          <div className="df-card__tags">
            {dotfile.tags.map(tag => (
              <Link
                key={tag}
                to={`/tags/${tag}`}
                className="df-card__tag"
                style={{ textDecoration: 'none' }}
                title={`Explore #${tag}`}
              >
                #{tag}
              </Link>
            ))}
          </div>
        )}

        <hr className="df-card__divider" />

        {/* ---- Actions Row ---- */}
        <div className="df-card__actions-row">
          <button
            className={`df-card__action-btn ${
              hasVoted ? 'df-card__action-btn--voted' : ''
            }`}
            onClick={handleVote}
            title="Upvote configuration"
            aria-label="Upvote configuration"
          >
            <Icon icon={faCaretUp} />
            {voteCount}
          </button>

          <button
            className={`df-card__action-btn ${
              isBookmarked ? 'df-card__action-btn--bookmarked' : ''
            }`}
            onClick={handleBookmark}
            disabled={isBookmarkLoading}
            title={isBookmarked ? 'Remove from bookmarks' : 'Save to bookmarks'}
            aria-label="Bookmark dotfile"
          >
            {isBookmarkLoading ? (
              <Icon icon={faSpinner} className="spin" />
            ) : (
              <Icon icon={faBookmark} />
            )}
          </button>

          <div className="df-card__share-wrapper" ref={shareRef}>
            <button
              className="df-card__action-btn"
              onClick={() => setIsShareOpen(!isShareOpen)}
              aria-label="Share dotfile"
            >
              <Icon icon={faShareNodes} /> Share
            </button>
            {isShareOpen && (
              <div className="df-card__share-dropdown">
                <button onClick={() => handleShare('reddit')}>
                  <Icon icon={faReddit} /> Reddit
                </button>
                <button onClick={() => handleShare('twitter')}>
                  <Icon icon={faXTwitter} /> X / Twitter
                </button>
                <button onClick={() => handleShare('copy')}>
                  <Icon icon={faLink} /> Copy Link
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="df-card__footer">
          {dotfile.github_url || dotfile.repository_url ? (
            <a
              href={safeRepoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="df-card__github-link"
            >
              <Icon icon={faArrowUpRightFromSquare} size="xs" /> Repo
            </a>
          ) : (
            <span className="df-card__no-repo">No repo</span>
          )}

          <Link
            to={`/dotfiles/${dotfile.id}`}
            className="df-card__comments"
          >
            <Icon icon={faComment} size="xs" /> {dotfile.comments_count || 0}
          </Link>

          <time className="df-card__date">
            {new Date(dotfile.created_at).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
            })}
          </time>
        </div>
      </div>
    </article>
  );
}
