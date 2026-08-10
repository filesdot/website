// src/pages/PostDetailPage.tsx
import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { socialService } from '../services/socialService';
import { useAuthState } from '../hooks/useAuthState';
import { usePageTitle } from '../hooks/usePageTitle';
import { Icon } from '../components/Icon';
import { faArrowLeft, faReply, faCommentDots } from '../lib/faIcons';
import type { SocialPost, SocialComment } from '../types/social';

export function PostDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, token, isAuthenticated } = useAuthState();

  const [post, setPost] = useState<SocialPost | null>(null);
  const [comments, setComments] = useState<SocialComment[]>([]);
  const [newCommentText, setNewCommentText] = useState('');
  const [replyToId, setReplyToId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  usePageTitle(
    post ? `Thread by @${post.author_username || 'user'} | Dotlib` : 'Community Thread | Dotlib',
    post?.content?.substring(0, 150) || 'Linux community thread and discussion.'
  );

  useEffect(() => {
    async function loadPostAndComments() {
      if (!id) return;
      setIsLoading(true);
      try {
        const [foundPost, comms] = await Promise.all([
          socialService.getPostById(id, token, user?.id),
          socialService.getComments('post', id, token),
        ]);
        setPost(foundPost);
        setComments(comms);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    loadPostAndComments();
  }, [id, token, user?.id]);

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim() || !user || !id) return;
    setIsSubmitting(true);
    try {
      await socialService.addComment(
        token,
        'post',
        id,
        user,
        newCommentText,
        replyToId || undefined
      );
      const updatedComments = await socialService.getComments('post', id, token);
      setComments(updatedComments);
      setNewCommentText('');
      setReplyToId(null);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderCommentTree = (comment: SocialComment, depth = 0) => (
    <div
      key={comment.id}
      style={{
        marginLeft: depth > 0 ? '1.5rem' : '0',
        paddingLeft: depth > 0 ? '1rem' : '0',
        borderLeft: depth > 0 ? '2px solid var(--border-subtle)' : 'none',
        marginBottom: '1rem',
      }}
    >
      <div
        className="dotlib-card"
        style={{ padding: '1rem', background: 'var(--bg-surface)' }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '0.5rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <img
              src={comment.author_image || 'https://github.com/ghost.png'}
              alt={comment.author_name}
              style={{
                width: '28px',
                height: '28px',
                borderRadius: '50%',
                objectFit: 'cover',
              }}
            />
            <Link
              to={`/users/${comment.author_username || 'anonymous'}`}
              style={{ fontWeight: 700, fontSize: '0.85rem' }}
            >
              {comment.author_name || comment.author_username}
            </Link>
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--fg-muted)' }}>
            {new Date(comment.created_at).toLocaleDateString()}
          </span>
        </div>
        <p style={{ fontSize: '0.9rem', color: 'var(--fg-primary)', marginBottom: '0.5rem' }}>
          {comment.content}
        </p>
        {isAuthenticated && (
          <button
            onClick={() => setReplyToId(comment.id)}
            style={{
              fontSize: '0.75rem',
              color: 'var(--accent)',
              fontWeight: 600,
            }}
          >
            <Icon icon={faReply} size="xs" /> Reply
          </button>
        )}
      </div>

      {comment.replies &&
        comment.replies.map(reply => renderCommentTree(reply, depth + 1))}
    </div>
  );

  if (isLoading) {
    return (
      <Layout>
        <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--fg-muted)' }}>
          Loading thread...
        </div>
      </Layout>
    );
  }

  if (!post) {
    return (
      <Layout>
        <div style={{ padding: '3rem', textAlign: 'center' }}>
          <h2>Post not found</h2>
          <button onClick={() => navigate('/feed')} className="dotlib-btn dotlib-btn--secondary" style={{ marginTop: '1rem' }}>
            <Icon icon={faArrowLeft} /> Back to Feed
          </button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div style={{ maxWidth: '780px', margin: '0 auto', padding: '1.5rem 0' }}>
        <button
          onClick={() => navigate(-1)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            fontSize: '0.85rem',
            color: 'var(--fg-secondary)',
            marginBottom: '1rem',
          }}
        >
          <Icon icon={faArrowLeft} /> Back
        </button>

        {/* Post Main Card */}
        <div className="dotlib-post-card" style={{ padding: '1.75rem', marginBottom: '2rem' }}>
          <div className="dotlib-post-header">
            <div className="dotlib-post-author">
              <img
                src={post.author_image || 'https://github.com/ghost.png'}
                alt={post.author_name}
                className="dotlib-post-avatar"
                style={{ width: '48px', height: '48px' }}
              />
              <div className="dotlib-post-meta">
                <Link
                  to={`/users/${post.author_username || 'anonymous'}`}
                  className="dotlib-post-name"
                  style={{ fontSize: '1.1rem' }}
                >
                  {post.author_name}
                </Link>
                <span className="dotlib-post-username">@{post.author_username}</span>
              </div>
            </div>
            <span style={{ fontSize: '0.8rem', color: 'var(--fg-muted)' }}>
              {new Date(post.created_at).toLocaleString()}
            </span>
          </div>

          <p
            className="dotlib-post-content"
            style={{ fontSize: '1.1rem', margin: '1.25rem 0' }}
          >
            {post.content}
          </p>

          {post.tags && post.tags.length > 0 && (
            <div className="dotlib-post-tags">
              {post.tags.map(t => (
                <Link key={t} to={`/tags/${t}`} className="dotlib-tag-pill">
                  #{t}
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Comment Form */}
        <div style={{ marginBottom: '2rem' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '1rem' }}>
            Discussion ({comments.length})
          </h3>

          {isAuthenticated ? (
            <form onSubmit={handleAddComment} className="dotlib-card" style={{ padding: '1rem' }}>
              {replyToId && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: '0.8rem',
                    color: 'var(--accent-blue)',
                    marginBottom: '0.5rem',
                  }}
                >
                  <span>Replying to comment...</span>
                  <button
                    type="button"
                    onClick={() => setReplyToId(null)}
                    style={{ color: 'var(--fg-muted)' }}
                  >
                    Cancel reply
                  </button>
                </div>
              )}
              <textarea
                value={newCommentText}
                onChange={e => setNewCommentText(e.target.value)}
                placeholder="Write your comment or configuration tip..."
                rows={3}
                style={{
                  width: '100%',
                  resize: 'vertical',
                  marginBottom: '0.75rem',
                  fontSize: '0.9rem',
                }}
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  type="submit"
                  disabled={isSubmitting || !newCommentText.trim()}
                  className="dotlib-btn dotlib-btn--primary"
                >
                  {isSubmitting ? 'Posting...' : 'Add Comment'}
                </button>
              </div>
            </form>
          ) : (
            <div
              className="dotlib-card"
              style={{
                padding: '1rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <span style={{ fontSize: '0.9rem', color: 'var(--fg-secondary)' }}>
                Sign in with GitHub to reply to this thread.
              </span>
              <Link to="/auth" className="dotlib-btn dotlib-btn--github">
                Sign in
              </Link>
            </div>
          )}
        </div>

        {/* Comment Tree */}
        <div>
          {comments.length > 0 ? (
            comments.map(c => renderCommentTree(c))
          ) : (
            <div className="dotlib-empty">
              <div className="dotlib-empty__icon">
                <Icon icon={faCommentDots} />
              </div>
              <h3 className="dotlib-empty__title">No comments yet</h3>
              <p className="dotlib-empty__desc">
                Be the first to start the discussion.
              </p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
