// src/pages/DotfileDetailPage.tsx
import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { getDotfileById, deleteDotfile } from '../lib/api';
import { socialService } from '../services/socialService';
import { useAuthState } from '../hooks/useAuthState';
import { usePageTitle } from '../hooks/usePageTitle';
import { sanitizeImageUrl, sanitizeExternalUrl } from '../lib/urlValidator';
import { Icon } from '../components/Icon';
import {
  faArrowLeft,
  faArrowUpRightFromSquare,
  faCopy,
  faTerminal,
  faTrash,
  faCommentDots,
} from '../lib/faIcons';
import type { Dotfile } from '../types/dotfile';
import type { SocialComment } from '../types/social';

export function DotfileDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, token, isAuthenticated } = useAuthState();

  const [dotfile, setDotfile] = useState<Dotfile | null>(null);
  const [comments, setComments] = useState<SocialComment[]>([]);
  const [newCommentText, setNewCommentText] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  usePageTitle(
    dotfile ? `${dotfile.name || dotfile.wm_de} | Dotlib` : 'Configuration Details | Dotlib',
    dotfile?.description || 'Linux dotfiles setup and configuration details.'
  );

  useEffect(() => {
    async function loadDetail() {
      if (!id) return;
      setIsLoading(true);
      try {
        const [foundDf, comms] = await Promise.all([
          getDotfileById(id, token),
          socialService.getComments('dotfile', id, token),
        ]);
        setDotfile(foundDf);
        setComments(comms);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    loadDetail();
  }, [id, token]);

  const handleCopyRepo = () => {
    const url = dotfile?.repository_url || dotfile?.github_url;
    if (url) {
      navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDelete = async () => {
    if (!dotfile || !window.confirm('Delete this configuration?')) return;
    try {
      await deleteDotfile(token, dotfile.id);
      navigate('/dotfiles');
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim() || !user || !id) return;
    setIsSubmitting(true);
    try {
      await socialService.addComment(
        token,
        'dotfile',
        id,
        user,
        newCommentText
      );
      const updated = await socialService.getComments('dotfile', id, token);
      setComments(updated);
      setNewCommentText('');
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <Layout>
        <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--fg-muted)' }}>
          Loading configuration details...
        </div>
      </Layout>
    );
  }

  if (!dotfile) {
    return (
      <Layout>
        <div style={{ padding: '4rem', textAlign: 'center' }}>
          <h2>Configuration Not Found</h2>
          <button
            onClick={() => navigate('/dotfiles')}
            className="dotlib-btn dotlib-btn--secondary"
            style={{ marginTop: '1rem' }}
          >
            <Icon icon={faArrowLeft} /> Back to Directory
          </button>
        </div>
      </Layout>
    );
  }

  const title = dotfile.name || `${dotfile.window_manager || dotfile.wm_de} Setup`;
  const repoUrl = sanitizeExternalUrl(dotfile.repository_url || dotfile.github_url);
  const safeImgUrl = sanitizeImageUrl(dotfile.preview_url || dotfile.screenshot_url);
  const authorName = dotfile.author_name || dotfile.author?.name || dotfile.author_username || 'Anonymous User';
  const authorUsername = dotfile.author_username || dotfile.author?.username || 'anonymous';
  const authorAvatar = sanitizeImageUrl(
    dotfile.author_image || dotfile.author?.avatar,
    'https://github.com/ghost.png'
  );

  return (
    <Layout>
      <div style={{ padding: '1.5rem 0' }}>
        <button
          onClick={() => navigate(-1)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            fontSize: '0.85rem',
            color: 'var(--fg-secondary)',
            marginBottom: '1.25rem',
          }}
        >
          <Icon icon={faArrowLeft} /> Back to Directory
        </button>

        <div className="dotlib-detail-header">
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
              gap: '1rem',
            }}
          >
            <div>
              <h1 className="dotlib-detail-title">{title}</h1>
              <p style={{ color: 'var(--fg-secondary)', fontSize: '1.05rem', marginTop: '0.35rem' }}>
                {dotfile.description || 'Linux dotfiles configuration repository.'}
              </p>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <a
                href={repoUrl}
                target="_blank"
                rel="noreferrer"
                className="dotlib-btn dotlib-btn--primary"
              >
                <Icon icon={faArrowUpRightFromSquare} /> Git Repository
              </a>
              <button
                onClick={handleCopyRepo}
                className="dotlib-btn dotlib-btn--secondary"
              >
                <Icon icon={faCopy} /> {copied ? 'Copied!' : 'Copy Repo URL'}
              </button>
              {user?.id === dotfile.user_id && (
                <button
                  onClick={handleDelete}
                  className="dotlib-btn"
                  style={{
                    background: 'color-mix(in srgb, var(--accent-red) 12%, transparent)',
                    color: 'var(--accent-red)',
                  }}
                >
                  <Icon icon={faTrash} /> Delete
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Specifications Box */}
        <div className="dotlib-detail-specs">
          <div className="dotlib-spec-item">
            <span className="dotlib-spec-label">Window Manager / DE</span>
            <span className="dotlib-spec-value">
              {dotfile.window_manager || dotfile.wm_de || 'Hyprland'}
            </span>
          </div>
          <div className="dotlib-spec-item">
            <span className="dotlib-spec-label">Display Server</span>
            <span className="dotlib-spec-value">{dotfile.display_server || 'Wayland'}</span>
          </div>
          <div className="dotlib-spec-item">
            <span className="dotlib-spec-label">Distribution</span>
            <span className="dotlib-spec-value">{dotfile.distro || 'Arch Linux'}</span>
          </div>
          <div className="dotlib-spec-item">
            <span className="dotlib-spec-label">Terminal</span>
            <span className="dotlib-spec-value">{dotfile.terminal || 'Kitty'}</span>
          </div>
          <div className="dotlib-spec-item">
            <span className="dotlib-spec-label">Shell</span>
            <span className="dotlib-spec-value">{dotfile.shell || 'Fish'}</span>
          </div>
          <div className="dotlib-spec-item">
            <span className="dotlib-spec-label">Editor</span>
            <span className="dotlib-spec-value">{dotfile.editor || 'Neovim'}</span>
          </div>
        </div>

        {/* Preview Screenshot Image */}
        {safeImgUrl && !imageError ? (
          <div
            style={{
              width: '100%',
              maxHeight: '620px',
              borderRadius: 'var(--radius-lg)',
              overflow: 'hidden',
              border: '1px solid var(--border-subtle)',
              marginBottom: '2rem',
              background: 'var(--bg-surface)',
            }}
          >
            <img
              src={safeImgUrl}
              alt={title}
              onError={() => setImageError(true)}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>
        ) : (
          <div
            style={{
              width: '100%',
              height: '240px',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--border-subtle)',
              marginBottom: '2rem',
              background: 'var(--bg-surface-2)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon icon={faTerminal} size="2x" style={{ color: 'var(--fg-muted)', marginBottom: '0.5rem' }} />
            <span style={{ fontSize: '0.85rem', color: 'var(--fg-secondary)' }}>
              NO PREVIEW IMAGE AVAILABLE
            </span>
          </div>
        )}

        {/* Author Metadata & Tags */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            padding: '1.25rem',
            background: 'var(--bg-surface)',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-subtle)',
            marginBottom: '2.5rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <img
              src={authorAvatar}
              alt={authorName}
              onError={e => {
                e.currentTarget.src = 'https://github.com/ghost.png';
              }}
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '50%',
                objectFit: 'cover',
                border: '2px solid var(--border-subtle)',
              }}
            />
            <div>
              <Link
                to={`/users/${authorUsername}`}
                style={{ fontWeight: 700, fontSize: '1rem', display: 'block' }}
              >
                {authorName}
              </Link>
              <span style={{ fontSize: '0.8rem', color: 'var(--fg-muted)' }}>
                @{authorUsername} • Published{' '}
                {new Date(dotfile.created_at).toLocaleDateString()}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
            {dotfile.tags &&
              dotfile.tags.map(t => (
                <Link key={t} to={`/tags/${t}`} className="dotlib-tag-pill">
                  #{t}
                </Link>
              ))}
          </div>
        </div>

        {/* Discussion / Comment Section */}
        <div style={{ maxWidth: '780px', margin: '0 auto' }}>
          <h3 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: '1.25rem' }}>
            Configuration Discussion ({comments.length})
          </h3>

          {isAuthenticated ? (
            <form
              onSubmit={handleAddComment}
              className="dotlib-card"
              style={{ padding: '1.25rem', marginBottom: '2rem' }}
            >
              <textarea
                value={newCommentText}
                onChange={e => setNewCommentText(e.target.value)}
                placeholder="Ask a question about this setup or share configuration feedback..."
                rows={3}
                style={{
                  width: '100%',
                  resize: 'vertical',
                  marginBottom: '0.75rem',
                  fontSize: '0.925rem',
                }}
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  type="submit"
                  disabled={isSubmitting || !newCommentText.trim()}
                  className="dotlib-btn dotlib-btn--primary"
                >
                  {isSubmitting ? 'Posting...' : 'Post Comment'}
                </button>
              </div>
            </form>
          ) : (
            <div
              className="dotlib-card"
              style={{
                padding: '1rem 1.25rem',
                marginBottom: '2rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <span style={{ fontSize: '0.9rem', color: 'var(--fg-secondary)' }}>
                Sign in with GitHub to comment on this setup.
              </span>
              <Link to="/auth" className="dotlib-btn dotlib-btn--github">
                Sign in
              </Link>
            </div>
          )}

          {comments.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {comments.map(c => (
                <div
                  key={c.id}
                  className="dotlib-card"
                  style={{ padding: '1.25rem', background: 'var(--bg-surface)' }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: '0.65rem',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <img
                        src={c.author_image || 'https://github.com/ghost.png'}
                        alt={c.author_name}
                        style={{
                          width: '32px',
                          height: '32px',
                          borderRadius: '50%',
                          objectFit: 'cover',
                        }}
                      />
                      <Link
                        to={`/users/${c.author_username || 'anonymous'}`}
                        style={{ fontWeight: 700, fontSize: '0.9rem' }}
                      >
                        {c.author_name || c.author_username}
                      </Link>
                    </div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--fg-muted)' }}>
                      {new Date(c.created_at).toLocaleDateString()}
                    </span>
                  </div>

                  <p style={{ fontSize: '0.95rem', color: 'var(--fg-primary)' }}>
                    {c.content}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="dotlib-empty">
              <div className="dotlib-empty__icon">
                <Icon icon={faCommentDots} />
              </div>
              <h3 className="dotlib-empty__title">No comments yet</h3>
              <p className="dotlib-empty__desc">
                Be the first to start a discussion about this setup.
              </p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
