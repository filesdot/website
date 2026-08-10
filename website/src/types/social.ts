// src/types/social.ts

export interface CachedGitHubUser {
  user_id: string;
  github_user_id?: string;
  github_username?: string;
  name?: string;
  avatar_url?: string;
  bio?: string;
  profile_url?: string;
  public_repos?: number;
  followers?: number;
  following?: number;
  created_at: string;
  updated_at?: string;
}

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
