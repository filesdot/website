// src/components/AddDotfileModal.tsx
import { useState, useEffect, type FormEvent } from 'react';
import type { CreateDotfileInput, DisplayServer } from '../types/dotfile';
import { Icon } from './Icon';
import { faXmark } from '../lib/faIcons';

interface AddDotfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (input: CreateDotfileInput) => Promise<void>;
}

const WM_PRESETS = [
  'Hyprland',
  'Niri',
  'Sway',
  'River',
  'Wayfire',
  'i3-gaps',
  'dwm',
  'bspwm',
  'awesome',
  'Qtile',
  'GNOME',
  'KDE Plasma',
];

const DISTRO_PRESETS = [
  'Arch Linux',
  'NixOS',
  'Fedora',
  'Ubuntu',
  'Debian',
  'Void Linux',
  'openSUSE',
  'Gentoo',
];

const TERMINAL_PRESETS = ['Kitty', 'Alacritty', 'Foot', 'WezTerm', 'Ghostty', 'st', 'GNOME Console'];
const SHELL_PRESETS = ['Fish', 'Zsh', 'Bash', 'Nushell', 'fish + starship'];
const EDITOR_PRESETS = ['Neovim', 'VS Code', 'Emacs', 'Helix', 'Vim'];

const TAG_SUGGESTIONS = [
  'hyprland',
  'niri',
  'sway',
  'waybar',
  'neovim',
  'kitty',
  'alacritty',
  'fish',
  'zsh',
  'tmux',
  'rofi',
  'wofi',
  'dunst',
  'catppuccin',
  'gruvbox',
  'nord',
  'nixos',
  'arch',
];

export function AddDotfileModal({ isOpen, onClose, onSubmit }: AddDotfileModalProps) {
  const [form, setForm] = useState<CreateDotfileInput>({
    name: '',
    description: '',
    repository_url: '',
    preview_url: '',
    tags: [],
    desktop_environment: 'Hyprland',
    window_manager: 'Hyprland',
    terminal: 'Kitty',
    shell: 'Fish',
    editor: 'Neovim',
    wm_de: 'Hyprland',
    display_server: 'Wayland',
    distro: 'Arch Linux',
    github_url: '',
    screenshot_url: '',
  });

  const [tagInput, setTagInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    }
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const validateUrl = (url: string) => {
    if (!url) return true;
    try {
      const parsed = new URL(url);
      return parsed.protocol === 'https:' || parsed.protocol === 'http:';
    } catch {
      return false;
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const title = form.name?.trim() || `${form.window_manager || form.wm_de} Setup`;
    const repo = (form.repository_url || form.github_url || '').trim();
    const preview = (form.preview_url || form.screenshot_url || '').trim();

    if (!title) {
      setError('Please provide a name for your setup.');
      return;
    }

    if (repo && !validateUrl(repo)) {
      setError('Repository URL must be a valid HTTP/HTTPS address.');
      return;
    }

    if (preview && !validateUrl(preview)) {
      setError('Preview Image URL must be a valid HTTP/HTTPS address.');
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({
        ...form,
        name: title,
        repository_url: repo,
        github_url: repo,
        preview_url: preview,
        screenshot_url: preview,
        wm_de: form.window_manager || form.wm_de || 'Hyprland',
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to publish dotfile');
    } finally {
      setIsSubmitting(false);
    }
  };

  const addTag = (t: string) => {
    const clean = t.trim().toLowerCase();
    if (clean && !form.tags?.includes(clean)) {
      setForm(prev => ({ ...prev, tags: [...(prev.tags || []), clean] }));
    }
    setTagInput('');
  };

  const removeTag = (t: string) => {
    setForm(prev => ({
      ...prev,
      tags: prev.tags?.filter(item => item !== t),
    }));
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-container" onClick={e => e.stopPropagation()}>
        <div className="modal-container__titlebar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span className="dot dot--red" onClick={onClose} style={{ cursor: 'pointer' }} />
            <span className="dot dot--yellow" />
            <span className="dot dot--green" />
            <span className="modal-container__titlebar-text">Publish Linux Dotfiles</span>
          </div>
          <button
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: 'var(--fg-muted)' }}
            aria-label="Close"
          >
            <Icon icon={faXmark} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          {error && (
            <div
              style={{
                padding: '0.75rem 1rem',
                background: 'rgba(224, 27, 36, 0.15)',
                color: 'var(--accent-red)',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.85rem',
              }}
            >
              {error}
            </div>
          )}

          {/* Basic Info */}
          <div className="modal-section">
            <div className="modal-section__header">1. Configuration Title & Description</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--fg-secondary)', display: 'block', marginBottom: '0.3rem' }}>
                  Title / Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Nordic Hyprland + Waybar Rice"
                  value={form.name || ''}
                  onChange={e => setForm(prev => ({ ...prev, name: e.target.value }))}
                  required
                  style={{ width: '100%' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--fg-secondary)', display: 'block', marginBottom: '0.3rem' }}>
                  Description
                </label>
                <textarea
                  placeholder="Briefly describe your colorscheme, keybindings, and desktop components..."
                  rows={2}
                  value={form.description || ''}
                  onChange={e => setForm(prev => ({ ...prev, description: e.target.value }))}
                  style={{ width: '100%', resize: 'vertical' }}
                />
              </div>
            </div>
          </div>

          {/* Repository & Image Links */}
          <div className="modal-section">
            <div className="modal-section__header">2. Repository & Preview Image</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--fg-secondary)', display: 'block', marginBottom: '0.3rem' }}>
                  Git Repository URL (https://github.com/...)
                </label>
                <input
                  type="url"
                  placeholder="https://github.com/username/dotfiles"
                  value={form.repository_url || ''}
                  onChange={e => setForm(prev => ({ ...prev, repository_url: e.target.value, github_url: e.target.value }))}
                  style={{ width: '100%' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--fg-secondary)', display: 'block', marginBottom: '0.3rem' }}>
                  Screenshot Image URL (Direct HTTPS URL)
                </label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/... or raw GitHub image URL"
                  value={form.preview_url || ''}
                  onChange={e => setForm(prev => ({ ...prev, preview_url: e.target.value, screenshot_url: e.target.value }))}
                  style={{ width: '100%' }}
                />
                <span style={{ fontSize: '0.7rem', color: 'var(--fg-muted)' }}>
                  Dotlib uses direct external image URLs-no storage upload needed.
                </span>
              </div>
            </div>
          </div>

          {/* Stack & Specifications */}
          <div className="modal-section">
            <div className="modal-section__header">3. Linux Ecosystem & Specs</div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '0.75rem',
              }}
            >
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--fg-secondary)', display: 'block', marginBottom: '0.3rem' }}>
                  Window Manager / DE
                </label>
                <select
                  value={form.window_manager || form.wm_de}
                  onChange={e =>
                    setForm(prev => ({
                      ...prev,
                      window_manager: e.target.value,
                      wm_de: e.target.value,
                    }))
                  }
                  style={{ width: '100%' }}
                >
                  {WM_PRESETS.map(wm => (
                    <option key={wm} value={wm}>
                      {wm}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--fg-secondary)', display: 'block', marginBottom: '0.3rem' }}>
                  Display Server
                </label>
                <select
                  value={form.display_server}
                  onChange={e =>
                    setForm(prev => ({
                      ...prev,
                      display_server: e.target.value as DisplayServer,
                    }))
                  }
                  style={{ width: '100%' }}
                >
                  <option value="Wayland">Wayland</option>
                  <option value="X11">X11</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--fg-secondary)', display: 'block', marginBottom: '0.3rem' }}>
                  Terminal
                </label>
                <select
                  value={form.terminal || 'Kitty'}
                  onChange={e => setForm(prev => ({ ...prev, terminal: e.target.value }))}
                  style={{ width: '100%' }}
                >
                  {TERMINAL_PRESETS.map(term => (
                    <option key={term} value={term}>
                      {term}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--fg-secondary)', display: 'block', marginBottom: '0.3rem' }}>
                  Editor
                </label>
                <select
                  value={form.editor || 'Neovim'}
                  onChange={e => setForm(prev => ({ ...prev, editor: e.target.value }))}
                  style={{ width: '100%' }}
                >
                  {EDITOR_PRESETS.map(ed => (
                    <option key={ed} value={ed}>
                      {ed}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--fg-secondary)', display: 'block', marginBottom: '0.3rem' }}>
                  Distribution
                </label>
                <select
                  value={form.distro}
                  onChange={e => setForm(prev => ({ ...prev, distro: e.target.value }))}
                  style={{ width: '100%' }}
                >
                  {DISTRO_PRESETS.map(d => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--fg-secondary)', display: 'block', marginBottom: '0.3rem' }}>
                  Shell
                </label>
                <select
                  value={form.shell || 'Fish'}
                  onChange={e => setForm(prev => ({ ...prev, shell: e.target.value }))}
                  style={{ width: '100%' }}
                >
                  {SHELL_PRESETS.map(sh => (
                    <option key={sh} value={sh}>
                      {sh}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Tags */}
          <div className="modal-section">
            <div className="modal-section__header">4. Tags</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.75rem' }}>
              {form.tags?.map(t => (
                <span
                  key={t}
                  className="dotlib-tag-pill"
                  style={{ background: 'var(--accent-blue)', color: '#fff' }}
                >
                  #{t}
                  <button
                    type="button"
                    onClick={() => removeTag(t)}
                    style={{ marginLeft: '4px', opacity: 0.8, background: 'none', border: 'none', color: 'inherit', lineHeight: 1 }}
                    aria-label={`Remove tag ${t}`}
                  >
                    <Icon icon={faXmark} size="xs" />
                  </button>
                </span>
              ))}
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
              <input
                type="text"
                placeholder="Add a tag (e.g. hyprland, waybar, catppuccin)"
                value={tagInput}
                onChange={e => setTagInput(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addTag(tagInput);
                  }
                }}
                style={{ flex: '1' }}
              />
              <button
                type="button"
                onClick={() => addTag(tagInput)}
                className="dotlib-btn dotlib-btn--secondary"
              >
                Add
              </button>
            </div>

            <div style={{ fontSize: '0.75rem', color: 'var(--fg-muted)', display: 'flex', flexWrap: 'wrap', gap: '0.35rem', alignItems: 'center' }}>
              <span>Suggested: </span>
              {TAG_SUGGESTIONS.map(s => (
                <button
                  key={s}
                  type="button"
                  onClick={() => addTag(s)}
                  style={{ color: 'var(--accent-blue)', textDecoration: 'underline' }}
                >
                  +{s}
                </button>
              ))}
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: '0.75rem',
              marginTop: '0.5rem',
            }}
          >
            <button
              type="button"
              onClick={onClose}
              className="dotlib-btn dotlib-btn--secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="dotlib-btn dotlib-btn--primary"
            >
              {isSubmitting ? 'Publishing...' : 'Publish Dotfiles'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
