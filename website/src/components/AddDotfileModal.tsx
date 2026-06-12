// src/components/AddDotfileModal.tsx
import { useState, type FormEvent, useEffect, useRef } from 'react';
import type { CreateDotfileInput, DisplayServer } from '../types/dotfile';

interface AddDotfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (input: CreateDotfileInput) => Promise<void>;
}

const WM_PRESETS = [
  'Hyprland', 'Sway', 'River', 'Wayfire', 'LabWC',
  'dwm', 'awesome', 'i3', 'i3-gaps', 'bspwm',
  'Qtile', 'Xmonad', 'Herbstluftwm', 'Openbox', 'Fluxbox',
  'GNOME', 'KDE Plasma', 'XFCE', 'Cinnamon',
];

const DISTRO_PRESETS = [
  'Arch Linux', 'NixOS', 'Fedora', 'Ubuntu', 'Debian',
  'Gentoo', 'Void Linux', 'Artix Linux', 'Manjaro',
  'openSUSE', 'Alpine Linux', 'Linux Mint', 'Other',
];

// 🛠️ NEW PRESETS
const INSTALL_METHODS = ['GNU Stow', 'Chezmoi', 'Nix', 'Ansible', 'Makefile', 'Manual', 'Custom Script'];
const COLORSCHEMES = ['Catppuccin', 'Gruvbox', 'Nord', 'Tokyo Night', 'Dracula', 'Solarized', 'Everforest', 'Kanagawa', 'Rose Pine', 'Other'];

export function AddDotfileModal({ isOpen, onClose, onSubmit }: AddDotfileModalProps) {
  const [form, setForm] = useState<CreateDotfileInput>({
    wm_de: '',
    display_server: 'Wayland',
    distro: '',
    github_url: '',
    screenshot_url: '',
    preview_video_url: '', // 🛠️ NEW
    description: '',
    tags: [],
    install_method: '', // 🛠️ NEW
    colorscheme: '', // 🛠️ NEW
  });
  
  const [tagInput, setTagInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // 🛠️ UI STATES
  const [expandedSections, setExpandedSections] = useState({
    system: true,
    media: true,
    details: true,
  });
  const [isDragOver, setIsDragOver] = useState(false);
  const [descLength, setDescLength] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 🛠️ KEYBOARD SHORTCUTS
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        document.getElementById('submit-dotfile-btn')?.click();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  // 🛠️ DRAG & DROP HANDLERS
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => setIsDragOver(false);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      // Creates a local preview URL. 
      // NOTE: To actually save this to your server, you must upload the File object in your onSubmit logic.
      const localUrl = URL.createObjectURL(file);
      setForm(prev => ({ ...prev, screenshot_url: localUrl }));
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const localUrl = URL.createObjectURL(file);
      setForm(prev => ({ ...prev, screenshot_url: localUrl }));
    }
  };

  function handleTagAdd() {
    const newTags = tagInput
      .split(',')
      .map(t => t.trim().toLowerCase().replace(/[^a-z0-9-]/g, ''))
      .filter(t => t.length > 0 && !form.tags?.includes(t));

    if (newTags.length > 0) {
      setForm(prev => ({
        ...prev,
        tags: [...(prev.tags ?? []), ...newTags],
      }));
    }
    setTagInput('');
  }

  function handleTagRemove(tag: string) {
    setForm(prev => ({
      ...prev,
      tags: prev.tags?.filter(t => t !== tag) ?? [],
    }));
  }

  // 🛠️ URL VALIDATION HELPER
  const isUrlValid = (url: string) => {
    if (!url) return true; 
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!form.wm_de.trim() || !form.distro.trim()) {
      setError('WM/DE dan Distro wajib diisi.');
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({
        ...form,
        wm_de: (form.wm_de || '').trim() as string,
        distro: (form.distro || '').trim() as string,
        github_url: form.github_url?.trim() || undefined,
        screenshot_url: form.screenshot_url?.trim() || undefined,
        preview_video_url: form.preview_video_url?.trim() || undefined,
        description: form.description?.trim() || undefined,
        install_method: form.install_method || undefined,
        colorscheme: form.colorscheme || undefined,
      });

      // Reset form
      setForm({
        wm_de: '', display_server: 'Wayland', distro: '',
        github_url: '', screenshot_url: '', preview_video_url: '', 
        description: '', tags: [], install_method: '', colorscheme: '',
      });
      setTagInput('');
      setDescLength(0);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'SUBMIT_FAILED');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-container" onClick={e => e.stopPropagation()}>
        {/* Titlebar */}
        <div className="modal-container__titlebar">
          <div className="modal-container__titlebar-dots">
            <span className="dot dot--red" onClick={onClose} />
            <span className="dot dot--yellow" />
            <span className="dot dot--green" />
          </div>
          <span className="modal-container__titlebar-text">
            new_dotfile.sh
          </span>
          {/* 🛠️ SHORTCUTS HINT */}
          <div className="modal-container__shortcuts">
            <kbd>Esc</kbd> close &nbsp; <kbd>Ctrl+↵</kbd> submit
          </div>
          <button className="modal-container__close" onClick={onClose}>×</button>
        </div>

        {/* Form Body */}
        <form className="modal-form" onSubmit={handleSubmit}>
          {error && (
            <div className="modal-form__error">
              <span className="modal-form__error-label">ERROR</span>
              {error}
            </div>
          )}

          {/* SECTION 1: SYSTEM INFO */}
          <div className="modal-section">
            <div className="modal-section__header" onClick={() => toggleSection('system')}>
              <h3>1. SYSTEM INFO</h3>
              <span className="modal-section__toggle">{expandedSections.system ? '−' : '+'}</span>
            </div>
            {expandedSections.system && (
              <div className="modal-section__content">
                <div className="modal-form__field">
                  <label className="modal-form__label" htmlFor="wm-de">WM / DE <span className="required">*</span></label>
                  <input id="wm-de" className="modal-form__input" type="text" list="wm-presets" placeholder="Hyprland, dwm, i3..." value={form.wm_de} onChange={e => setForm(prev => ({ ...prev, wm_de: e.target.value }))} required />
                  <datalist id="wm-presets">{WM_PRESETS.map(wm => <option key={wm} value={wm} />)}</datalist>
                </div>

                {/* 🛠️ TWO COLUMN ROW */}
                <div className="modal-form__row">
                  <div className="modal-form__field modal-form__field--grow">
                    <label className="modal-form__label" htmlFor="distro">DISTRO <span className="required">*</span></label>
                    <input id="distro" className="modal-form__input" type="text" list="distro-presets" placeholder="Arch Linux, NixOS..." value={form.distro} onChange={e => setForm(prev => ({ ...prev, distro: e.target.value }))} required />
                    <datalist id="distro-presets">{DISTRO_PRESETS.map(d => <option key={d} value={d} />)}</datalist>
                  </div>
                  <div className="modal-form__field">
                    <label className="modal-form__label" htmlFor="display-server">DISPLAY SERVER</label>
                    <select id="display-server" className="modal-form__select" value={form.display_server} onChange={e => setForm(prev => ({ ...prev, display_server: e.target.value as DisplayServer }))}>
                      <option value="Wayland">Wayland</option>
                      <option value="X11">X11</option>
                    </select>
                  </div>
                </div>

                {/* 🛠️ NEW METADATA ROW */}
                <div className="modal-form__row">
                  <div className="modal-form__field modal-form__field--grow">
                    <label className="modal-form__label" htmlFor="install-method">INSTALL METHOD</label>
                    <input id="install-method" className="modal-form__input" type="text" list="install-presets" placeholder="GNU Stow, Chezmoi..." value={form.install_method ?? ''} onChange={e => setForm(prev => ({ ...prev, install_method: e.target.value }))} />
                    <datalist id="install-presets">{INSTALL_METHODS.map(m => <option key={m} value={m} />)}</datalist>
                  </div>
                  <div className="modal-form__field modal-form__field--grow">
                    <label className="modal-form__label" htmlFor="colorscheme">COLORSCHEME</label>
                    <input id="colorscheme" className="modal-form__input" type="text" list="colorscheme-presets" placeholder="Catppuccin, Gruvbox..." value={form.colorscheme ?? ''} onChange={e => setForm(prev => ({ ...prev, colorscheme: e.target.value }))} />
                    <datalist id="colorscheme-presets">{COLORSCHEMES.map(c => <option key={c} value={c} />)}</datalist>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* SECTION 2: MEDIA */}
          <div className="modal-section">
            <div className="modal-section__header" onClick={() => toggleSection('media')}>
              <h3>2. MEDIA & LINKS</h3>
              <span className="modal-section__toggle">{expandedSections.media ? '−' : '+'}</span>
            </div>
            {expandedSections.media && (
              <div className="modal-section__content">
                {/* 🛠️ DRAG & DROP ZONE */}
                <div 
                  className={`modal-form__dropzone ${isDragOver ? 'modal-form__dropzone--active' : ''}`}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <input type="file" ref={fileInputRef} onChange={handleFileSelect} accept="image/*" style={{ display: 'none' }} />
                  <span className="modal-form__dropzone-icon">📁</span>
                  <p>Drag & drop screenshot here, or <span className="link">browse</span></p>
                </div>

                {/* Screenshot URL with Live Preview */}
                <div className="modal-form__field">
                  <label className="modal-form__label" htmlFor="screenshot-url">SCREENSHOT URL</label>
                  <input 
                    id="screenshot-url" 
                    className={`modal-form__input ${form.screenshot_url && !isUrlValid(form.screenshot_url) ? 'modal-form__input--error' : ''}`}
                    type="url" 
                    placeholder="https://i.imgur.com/xxxxx.png" 
                    value={form.screenshot_url ?? ''} 
                    onChange={e => setForm(prev => ({ ...prev, screenshot_url: e.target.value }))} 
                  />
                  {!isUrlValid(form.screenshot_url) && <span className="modal-form__hint modal-form__hint--error">Invalid URL format</span>}
                </div>

                {/* 🛠️ LIVE PREVIEW */}
                {form.screenshot_url && isUrlValid(form.screenshot_url) && (
                  <div className="modal-form__preview">
                    <span className="modal-form__label">LIVE PREVIEW</span>
                    <div className="modal-form__preview-box">
                      <img src={form.screenshot_url} alt="Preview" onError={(e) => (e.currentTarget.style.display = 'none')} />
                    </div>
                  </div>
                )}

                {/* 🛠️ NEW VIDEO URL */}
                <div className="modal-form__field">
                  <label className="modal-form__label" htmlFor="video-url">PREVIEW VIDEO URL (Optional)</label>
                  <input 
                    id="video-url" 
                    className={`modal-form__input ${form.preview_video_url && !isUrlValid(form.preview_video_url) ? 'modal-form__input--error' : ''}`}
                    type="url" 
                    placeholder="https://youtube.com/embed/... or .mp4 link" 
                    value={form.preview_video_url ?? ''} 
                    onChange={e => setForm(prev => ({ ...prev, preview_video_url: e.target.value }))} 
                  />
                </div>

                {/* GitHub URL */}
                <div className="modal-form__field">
                  <label className="modal-form__label" htmlFor="github-url">GITHUB REPO URL</label>
                  <input 
                    id="github-url" 
                    className={`modal-form__input ${form.github_url && !isUrlValid(form.github_url) ? 'modal-form__input--error' : ''}`}
                    type="url" 
                    placeholder="https://github.com/user/dotfiles" 
                    value={form.github_url ?? ''} 
                    onChange={e => setForm(prev => ({ ...prev, github_url: e.target.value }))} 
                  />
                </div>
              </div>
            )}
          </div>

          {/* SECTION 3: DETAILS */}
          <div className="modal-section">
            <div className="modal-section__header" onClick={() => toggleSection('details')}>
              <h3>3. DETAILS & TAGS</h3>
              <span className="modal-section__toggle">{expandedSections.details ? '−' : '+'}</span>
            </div>
            {expandedSections.details && (
              <div className="modal-section__content">
                {/* 🛠️ DESCRIPTION WITH COUNTER */}
                <div className="modal-form__field">
                  <label className="modal-form__label" htmlFor="description">
                    DESCRIPTION 
                    <span className="modal-form__char-count">{descLength}/500</span>
                  </label>
                  <textarea
                    id="description"
                    className="modal-form__textarea"
                    placeholder="Describe your rice... colorscheme, keybinds, workflow..."
                    rows={4}
                    maxLength={500}
                    value={form.description ?? ''}
                    onChange={e => {
                      setForm(prev => ({ ...prev, description: e.target.value }));
                      setDescLength(e.target.value.length);
                    }}
                  />
                </div>

                {/* Tags */}
                <div className="modal-form__field">
                  <label className="modal-form__label" htmlFor="tags">TAGS <span className="hint">(comma-separated)</span></label>
                  <div className="modal-form__tags-input-row">
                    <input
                      id="tags"
                      className="modal-form__input"
                      type="text"
                      placeholder="catppuccin, wayland, tiling"
                      value={tagInput}
                      onChange={e => setTagInput(e.target.value)}
                      onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleTagAdd(); } }}
                    />
                    <button type="button" className="modal-form__tag-add-btn" onClick={handleTagAdd}>+ ADD</button>
                  </div>
                  {form.tags && form.tags.length > 0 && (
                    <div className="modal-form__tags-list">
                      {form.tags.map(tag => (
                        <span key={tag} className="modal-form__tag-chip">
                          #{tag}
                          <button type="button" onClick={() => handleTagRemove(tag)}>×</button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Submit */}
          <div className="modal-form__actions">
            <button type="button" className="btn btn--secondary" onClick={onClose} disabled={isSubmitting}>CANCEL</button>
            <button type="submit" id="submit-dotfile-btn" className="btn btn--primary" disabled={isSubmitting}>
              {isSubmitting ? 'SAVING...' : 'COMMIT →'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
