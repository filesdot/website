// src/types/dotfile.ts

export type DisplayServer = 'Wayland' | 'X11';

export interface Dotfile {
  id: string;
  user_id: string;
  name?: string;
  description?: string;
  repository_url?: string;
  preview_url?: string;
  tags?: string[];
  desktop_environment?: string;
  window_manager?: string;
  terminal?: string;
  shell?: string;
  editor?: string;

  // Backward compatibility & legacy fields
  wm_de: string;
  distro: string;
  display_server: string;
  github_url?: string;
  screenshot_url?: string;
  preview_video_url?: string;
  install_method?: string;
  colorscheme?: string;
  votes?: number;

  // Author & engagement metadata
  author_username?: string;
  author_name?: string;
  author_image?: string;
  author?: {
    name: string;
    avatar: string;
    username?: string;
  };

  likes_count?: number;
  comments_count?: number;
  bookmarks_count?: number;

  created_at: string;
  updated_at?: string;
}

export interface CreateDotfileInput {
  name?: string;
  description?: string;
  repository_url?: string;
  preview_url?: string;
  tags?: string[];
  desktop_environment?: string;
  window_manager?: string;
  terminal?: string;
  shell?: string;
  editor?: string;

  // Backward compatibility fields
  wm_de: string;
  display_server: DisplayServer;
  distro: string;
  github_url?: string;
  screenshot_url?: string;
  preview_video_url?: string;
  install_method?: string;
  colorscheme?: string;
}

// Helper functions for reading fields regardless of new or legacy schema
export function getDotfileName(dotfile: Dotfile): string {
  if (dotfile.name && dotfile.name.trim() !== '') return dotfile.name;
  return `${dotfile.window_manager || dotfile.wm_de || 'Linux'} Setup`;
}

export function getDotfileRepoUrl(dotfile: Dotfile): string | undefined {
  return dotfile.repository_url || dotfile.github_url;
}

export function getDotfilePreviewUrl(dotfile: Dotfile): string | undefined {
  return dotfile.preview_url || dotfile.screenshot_url;
}

export function getDotfileWmDe(dotfile: Dotfile): string {
  return dotfile.window_manager || dotfile.desktop_environment || dotfile.wm_de || 'Hyprland';
}
