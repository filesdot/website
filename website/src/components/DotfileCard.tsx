// src/components/DotfileCard.tsx
import { useState, useRef, useEffect } from 'react';
import type { Dotfile } from '../types/dotfile';
import { bookmarkService } from '../services/bookmarkService';
import { useAuthState } from '../hooks/useAuthState'; // 🛠️ NEW: Import auth hook

interface DotfileCardProps {
  dotfile: Dotfile;
  isOwner: boolean;
  onDelete: (id: string) => void;
  onFilter?: (type: 'tag' | 'distro' | 'wm', value: string) => void;
  onBookmark?: (id: string, isNowBookmarked: boolean) => void; // 🛠️ Updated to pass new state
  initialIsBookmarked?: boolean; // 🛠️ NEW: To set initial state from parent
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
  initialIsBookmarked = false // 🛠️ Default to false
}: DotfileCardProps) {
  const dsColor = DISPLAY_SERVER_COLORS[dotfile.display_server] || 'var(--accent)';
  
  // 🛠️ Get user and token for Neon API calls
  const { user, token } = useAuthState();

  // -------------------------------------------------------
  // ⚙️ STATE & LOGIC
  // -------------------------------------------------------
  const [voteCount, setVoteCount] = useState(dotfile.votes || 0);
  const [hasVoted, setHasVoted] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  
  const [isHoveringMedia, setIsHoveringMedia] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  
  // 🛠️ Bookmark State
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
      setVoteCount(prev => prev - 1);
      setHasVoted(false);
    } else {
      setVoteCount(prev => prev + 1);
      setHasVoted(true);
    }
  };

  const handleShare = (platform?: string) => {
    const shareUrl = `${window.location.origin}/gallery?id=${dotfile.id}`;
    if (platform === 'reddit') {
      window.open(`https://reddit.com/submit?url=${encodeURIComponent(shareUrl)}&title=${encodeURIComponent(dotfile.wm_de)}`, '_blank');
    } else if (platform === 'twitter') {
      window.open(`https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(`Check out this ${dotfile.wm_de} setup!`)}`, '_blank');
    } else {
      navigator.clipboard.writeText(shareUrl)
        .then(() => alert('Link dotfile berhasil disalin!'))
        .catch(err => console.error('Gagal menyalin:', err));
    }
    setIsShareOpen(false);
  };

  // 🛠️ CONNECTED TO NEON DATABASE
  const handleBookmark = async () => {
    if (!user || !token) {
      alert('Please sign in to bookmark dotfiles!');
      return;
    }

    setIsBookmarkLoading(true);
    try {
      // Calls the Neon API to INSERT or DELETE the bookmark
      const newState = await bookmarkService.toggleBookmark(
        dotfile.id, 
        user.id, 
        isBookmarked, 
        token
      );
      
      setIsBookmarked(newState);
      onBookmark?.(dotfile.id, newState); // Notify parent component
    } catch (error) {
      console.error('Failed to toggle bookmark:', error);
      alert('Failed to update bookmark. Please try again.');
    } finally {
      setIsBookmarkLoading(false);
    }
  };

  const rawDescription = dotfile.description || '';
  const shouldTruncate = rawDescription.length > 120;
  const displayedDescription = isExpanded ? rawDescription : `${rawDescription.substring(0, 120)}...`;

  return (
    <article className="df-card">
      {/* ---- Titlebar ---- */}
      <div className="df-card__titlebar">
        <div className="df-card__titlebar-dots">
          <span className="dot dot--red" />
          <span className="dot dot--yellow" />
          <span className="dot dot--green" />
        </div>
        <span className="df-card__titlebar-text">
          {dotfile.wm_de.toLowerCase()}.config
        </span>
        <div className="df-card__titlebar-actions">
          {isOwner && (
            <button className="df-card__delete-btn" onClick={() => onDelete(dotfile.id)} title="DELETE ENTRY">
              ×
            </button>
          )}
        </div>
      </div>

      {/* ---- Screenshot / Video Area ---- */}
      <div 
        className="df-card__screenshot"
        onMouseEnter={() => setIsHoveringMedia(true)}
        onMouseLeave={() => setIsHoveringMedia(false)}
      >
        {dotfile.screenshot_url ? (
          <>
            <img
              src={dotfile.screenshot_url}
              alt={`Screenshot of ${dotfile.wm_de} on ${dotfile.distro}`}
              loading="lazy"
              className={`df-card__img ${isHoveringMedia && dotfile.preview_video_url ? 'df-card__img--hidden' : ''}`}
            />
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
          <div className="df-card__screenshot-placeholder" style={{ background: getPlaceholderGradient(dotfile.wm_de) }}>
            <span className="df-card__screenshot-icon">⌨</span>
            <span className="df-card__screenshot-label">NO PREVIEW</span>
          </div>
        )}
      </div>

      {/* ---- Body ---- */}
      <div className="df-card__body">
        {dotfile.author && (
          <div className="df-card__author">
            <img src={dotfile.author.avatar} alt={dotfile.author.name} className="df-card__author-avatar" />
            <span className="df-card__author-name">{dotfile.author.name}</span>
          </div>
        )}

        <div className="df-card__header-row">
          <h3 className="df-card__wm">{dotfile.wm_de}</h3>
          <div className="df-card__badges">
            {dotfile.install_method && (
              <span className="df-card__install-badge">{dotfile.install_method}</span>
            )}
            <span className="df-card__ds-badge" style={{ '--badge-color': dsColor } as React.CSSProperties}>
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
              <button className="df-card__toggle-desc-btn" onClick={() => setIsExpanded(!isExpanded)}>
                {isExpanded ? ' [ LESS ]' : ' [ READ MORE ]'}
              </button>
            )}
          </p>
        )}

        {dotfile.tags && dotfile.tags.length > 0 && (
          <div className="df-card__tags">
            {dotfile.tags.map(tag => (
              <span 
                key={tag} 
                className="df-card__tag df-card__tag--clickable"
                onClick={() => onFilter?.('tag', tag)}
                title={`Filter by #${tag}`}
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        <hr className="df-card__divider" />

        {/* 🛠️ ACTIONS ROW (Vote, Bookmark, Share Dropdown) */}
        <div className="df-card__actions-row">
          <button className={`df-card__action-btn ${hasVoted ? 'df-card__action-btn--voted' : ''}`} onClick={handleVote}>
            ▲ {voteCount}
          </button>
          
          {/* 🛠️ LIVE CONNECTED BOOKMARK BUTTON */}
          <button 
            className={`df-card__action-btn ${isBookmarked ? 'df-card__action-btn--bookmarked' : ''}`} 
            onClick={handleBookmark}
            disabled={isBookmarkLoading}
            title={isBookmarked ? 'Remove from bookmarks' : 'Save to bookmarks'}
          >
            {isBookmarkLoading ? '...' : (isBookmarked ? '♥' : '♡')}
          </button>

          <div className="df-card__share-wrapper" ref={shareRef}>
            <button className="df-card__action-btn" onClick={() => setIsShareOpen(!isShareOpen)}>
              ⚲ SHARE
            </button>
            {isShareOpen && (
              <div className="df-card__share-dropdown">
                <button onClick={() => handleShare('reddit')}>🔴 Reddit</button>
                <button onClick={() => handleShare('twitter')}>🐦 Twitter</button>
                <button onClick={() => handleShare('copy')}>🔗 Copy Link</button>
              </div>
            )}
          </div>
        </div>

        <div className="df-card__footer">
          {dotfile.github_url ? (
            <a href={dotfile.github_url} target="_blank" rel="noopener noreferrer" className="df-card__github-link">
              ↗ REPO
            </a>
          ) : (
            <span className="df-card__no-repo">NO REPO</span>
          )}
          
          <span className="df-card__comments">💬 {dotfile.comments_count || 0}</span>

          <time className="df-card__date">
            {new Date(dotfile.created_at).toLocaleDateString('en-US', {
              year: 'numeric', month: 'short', day: 'numeric',
            })}
          </time>
        </div>
      </div>
    </article>
  );
}