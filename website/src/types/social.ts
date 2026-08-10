// src/types/social.ts

/**
 * GitHub profile as returned by the GitHub API.
 * This is the real, authoritative GitHub profile data.
 * All fields come directly from https://api.github.com/users/:login
 */
export interface GitHubProfile {
  /** Neon Auth user ID (internal only, never displayed) */
  user_id: string;
  /** GitHub user ID (numeric) */
  github_user_id: number;
  /** GitHub username/login (e.g. "flessan") */
  github_username: string;
  /** Display name from GitHub (e.g. "Thio Saputra") */
  name: string;
  /** GitHub avatar URL */
  avatar_url: string;
  /** GitHub profile URL (e.g. "https://github.com/flessan") */
  profile_url: string;
  /** GitHub bio */
  bio: string | null;
  /** Company from GitHub profile */
  company: string | null;
  /** Location from GitHub profile */
  location: string | null;
  /** Blog/website from GitHub profile */
  blog: string | null;
  /** Public repositories count */
  public_repos: number;
  /** Public gists count */
  public_gists: number;
  /** Followers count */
  followers: number;
  /** Following count */
  following: number;
  /** GitHub account creation date */
  created_at: string;
  /** Last update from GitHub */
  updated_at: string;
  /** When this record was cached locally */
  cached_at: string;
}

/**
 * CachedGitHubUser is now an alias for GitHubProfile.
 * Kept for backward compatibility during migration.
 */
export type CachedGitHubUser = GitHubProfile;

export interface SocialPost {
  id: string;
  user_id: string;
  author_username?: string;
  author_name?: string;
  author_image?: string;
  content: string;
  tags?: string[];
  likes_count: number;
  comments_count: number;
  bookmarks_count: number;
  created_at: string;
  updated_at?: string;
  is_liked?: boolean;
  is_bookmarked?: boolean;
}

export interface SocialComment {
  id: string;
  target_type: 'dotfile' | 'post';
  target_id: string;
  user_id: string;
  author_username?: string;
  author_name?: string;
  author_image?: string;
  content: string;
  parent_id?: string;
  created_at: string;
  replies?: SocialComment[];
}

export interface SocialTag {
  id: string;
  name: string;
  category?: 'wm' | 'terminal' | 'editor' | 'shell' | 'distro' | 'general';
  usage_count: number;
  created_at: string;
}

export interface FollowRelationship {
  id: string;
  follower_id: string;
  following_id: string;
  created_at: string;
}
