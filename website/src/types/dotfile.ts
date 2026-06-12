// src/types/dotfile.ts

export interface Dotfile {
  id: string;
  wm_de: string;
  distro: string;
  user_id: string;
  display_server: string;
  screenshot_url?: string;
  preview_video_url?: string; // For hover video
  description?: string;
  tags?: string[];
  github_url?: string;
  votes?: number;
  created_at: string;
  author?: { name: string; avatar: string };
  install_method?: string; // e.g., 'Nix', 'Stow', 'Ansible', 'Manual'
  comments_count?: number;
}

export interface CreateDotfileInput {
  wm_de: string;
  display_server: DisplayServer;
  distro: string;
  github_url?: string;
  screenshot_url?: string;
  preview_video_url?: string; // 🛠️ NEW
  description?: string;
  tags?: string[];
  install_method?: string; // 🛠️ NEW
  colorscheme?: string; // 🛠️ NEW
}

export type DisplayServer = 'Wayland' | 'X11';