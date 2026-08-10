// src/services/socialService.ts
import type { SocialPost, SocialComment, SocialTag } from '../types/social';
import type { Dotfile } from '../types/dotfile';
import { INITIAL_POSTS, INITIAL_COMMENTS, INITIAL_TAGS } from './mockData';
import { postgrestFetch } from './neonClient';

const STORAGE_KEY_POSTS = 'dotlib_posts_v1';
const STORAGE_KEY_COMMENTS = 'dotlib_comments_v1';
const STORAGE_KEY_TAGS = 'dotlib_tags_v1';
const STORAGE_KEY_LIKES = 'dotlib_likes_v1';
const STORAGE_KEY_BOOKMARKS = 'dotlib_bookmarks_v1';
const STORAGE_KEY_FOLLOWS = 'dotlib_follows_v1';
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour TTL for local cache

interface CacheEntry<T> {
  data: T[];
  timestamp: number;
}

function loadListFromStorage<T>(key: string, defaultList: T[], allowMock: boolean): T[] {
  try {
    const saved = localStorage.getItem(key);
    if (saved) {
      const parsed = JSON.parse(saved) as CacheEntry<T> | T[];
      if (Array.isArray(parsed)) {
        return parsed;
      }
      if (parsed.data && Array.isArray(parsed.data)) {
        if (Date.now() - parsed.timestamp < CACHE_TTL_MS || allowMock) {
          return parsed.data;
        }
      }
    }
  } catch {
    // Ignore error
  }

  if (import.meta.env.PROD && import.meta.env.VITE_NEON_DATA_API_URL) {
    return [];
  }
  return allowMock ? defaultList : [];
}

function saveListToStorage<T>(key: string, list: T[]): void {
  try {
    const entry: CacheEntry<T> = {
      data: list,
      timestamp: Date.now(),
    };
    localStorage.setItem(key, JSON.stringify(entry));
  } catch {
    // Ignore storage quota
  }
}

/**
 * Deterministic Feed Scoring (Trending)
 * Score based on: recency + likes*2 + comments*3 + bookmarks*2
 */
export function calculateTrendingScore(
  createdAt: string,
  likes = 0,
  comments = 0,
  bookmarks = 0
): number {
  const ageInHours = Math.max(
    0.5,
    (Date.now() - new Date(createdAt).getTime()) / (3600 * 1000)
  );
  const engagement = likes * 2 + comments * 3 + bookmarks * 2 + 5;
  return Number((engagement / Math.pow(ageInHours + 2, 1.2)).toFixed(2));
}

export const socialService = {
  // -------------------------------------------------------------------------
  // POSTS (THREADS / DISCUSSIONS)
  // -------------------------------------------------------------------------
  async getPosts(
    view: 'discover' | 'following' | 'trending' = 'discover',
    userId?: string
  ): Promise<SocialPost[]> {
    try {
      if (import.meta.env.VITE_NEON_DATA_API_URL) {
        // Public read - no auth required
        const data = await postgrestFetch('/posts?select=*&order=created_at.desc', false);
        if (Array.isArray(data)) {
          saveListToStorage(STORAGE_KEY_POSTS, data);
          let apiPosts = data;
          if (view === 'trending') {
            apiPosts = [...apiPosts].sort((a, b) => {
              const scoreA = calculateTrendingScore(
                a.created_at,
                a.likes_count,
                a.comments_count,
                a.bookmarks_count
              );
              const scoreB = calculateTrendingScore(
                b.created_at,
                b.likes_count,
                b.comments_count,
                b.bookmarks_count
              );
              return scoreB - scoreA;
            });
          } else if (view === 'following' && userId) {
            const followedUsers = this.getFollowedUserIds(userId);
            apiPosts = apiPosts.filter(
              p =>
                followedUsers.includes(p.user_id) ||
                followedUsers.includes(p.author_username || '')
            );
          }
          if (userId) {
            const likedIds = this.getLikedTargetIds(userId, 'post');
            const bookmarkedIds = this.getBookmarkedTargetIds(userId, 'post');
            apiPosts = apiPosts.map(p => ({
              ...p,
              is_liked: likedIds.includes(p.id),
              is_bookmarked: bookmarkedIds.includes(p.id),
            }));
          }
          return apiPosts;
        }
      }
    } catch (err) {
      console.warn('[Dotlib API] Failed to fetch posts from Neon:', err);
      if (import.meta.env.PROD && import.meta.env.VITE_NEON_DATA_API_URL) {
        return loadListFromStorage<SocialPost>(STORAGE_KEY_POSTS, [], false);
      }
    }

    let posts = loadListFromStorage<SocialPost>(STORAGE_KEY_POSTS, INITIAL_POSTS, true);

    if (view === 'trending') {
      posts = [...posts].sort((a, b) => {
        const scoreA = calculateTrendingScore(
          a.created_at,
          a.likes_count,
          a.comments_count,
          a.bookmarks_count
        );
        const scoreB = calculateTrendingScore(
          b.created_at,
          b.likes_count,
          b.comments_count,
          b.bookmarks_count
        );
        return scoreB - scoreA;
      });
    } else if (view === 'following' && userId) {
      const followedUsers = this.getFollowedUserIds(userId);
      posts = posts.filter(
        p =>
          followedUsers.includes(p.user_id) ||
          followedUsers.includes(p.author_username || '')
      );
    } else {
      posts = [...posts].sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
    }

    if (userId) {
      const likedIds = this.getLikedTargetIds(userId, 'post');
      const bookmarkedIds = this.getBookmarkedTargetIds(userId, 'post');
      posts = posts.map(p => ({
        ...p,
        is_liked: likedIds.includes(p.id),
        is_bookmarked: bookmarkedIds.includes(p.id),
      }));
    }

    return posts;
  },

  async getPostById(id: string, userId?: string): Promise<SocialPost | null> {
    const posts = await this.getPosts('discover', userId);
    return posts.find(p => p.id === id) || null;
  },

  async createPost(
    user: { id: string; name?: string; username?: string; image?: string },
    content: string,
    tags: string[] = []
  ): Promise<SocialPost> {
    if (!user.id) {
      throw new Error('User must be authenticated to post a thread.');
    }

    const newPost: SocialPost = {
      id: `post-${Date.now()}`,
      user_id: user.id,
      author_username: user.username || user.name || 'anonymous',
      author_name: user.name || user.username || 'Anonymous Linux User',
      author_image: user.image || `https://github.com/${user.username || 'ghost'}.png`,
      content: content.trim(),
      tags: tags.map(t => t.trim().toLowerCase()).filter(Boolean),
      likes_count: 0,
      comments_count: 0,
      bookmarks_count: 0,
      created_at: new Date().toISOString(),
    };

    try {
      if (import.meta.env.VITE_NEON_DATA_API_URL) {
        // Authenticated request - requires valid JWT
        const res = await postgrestFetch('/posts', true, {
          method: 'POST',
          body: JSON.stringify(newPost),
        });
        const created = Array.isArray(res) ? res[0] : res;
        if (created) {
          const posts = loadListFromStorage<SocialPost>(STORAGE_KEY_POSTS, INITIAL_POSTS, true);
          saveListToStorage(STORAGE_KEY_POSTS, [created, ...posts]);
          return created;
        }
      }
    } catch (err) {
      console.warn('[Dotlib API] Failed to create post in Neon:', err);
      if (import.meta.env.PROD && import.meta.env.VITE_NEON_DATA_API_URL) {
        throw err;
      }
    }

    const posts = loadListFromStorage<SocialPost>(STORAGE_KEY_POSTS, INITIAL_POSTS, true);
    const updated = [newPost, ...posts];
    saveListToStorage(STORAGE_KEY_POSTS, updated);
    return newPost;
  },

  // -------------------------------------------------------------------------
  // COMMENTS
  // -------------------------------------------------------------------------
  async getComments(
    targetType: 'dotfile' | 'post',
    targetId: string
  ): Promise<SocialComment[]> {
    try {
      if (import.meta.env.VITE_NEON_DATA_API_URL) {
        // Public read - no auth required
        const data = await postgrestFetch(
          `/comments?target_type=eq.${targetType}&target_id=eq.${targetId}&order=created_at.asc`,
          false
        );
        if (Array.isArray(data)) {
          return data;
        }
      }
    } catch (err) {
      console.warn('[Dotlib API] Failed to fetch comments from Neon:', err);
    }

    const allComments = loadListFromStorage<SocialComment>(
      STORAGE_KEY_COMMENTS,
      INITIAL_COMMENTS,
      true
    );
    const filtered = allComments.filter(
      c => c.target_type === targetType && c.target_id === targetId
    );

    const rootComments: SocialComment[] = [];
    const commentMap = new Map<string, SocialComment>();

    for (const c of filtered) {
      commentMap.set(c.id, { ...c, replies: [] });
    }

    for (const c of commentMap.values()) {
      if (c.parent_id && commentMap.has(c.parent_id)) {
        commentMap.get(c.parent_id)!.replies!.push(c);
      } else {
        rootComments.push(c);
      }
    }

    return rootComments;
  },

  async addComment(
    targetType: 'dotfile' | 'post',
    targetId: string,
    user: { id: string; name?: string; username?: string; image?: string },
    content: string,
    parentId?: string
  ): Promise<SocialComment> {
    if (!user.id) {
      throw new Error('User must be authenticated to comment.');
    }

    const newComment: SocialComment = {
      id: `c-${Date.now()}`,
      target_type: targetType,
      target_id: targetId,
      user_id: user.id,
      author_username: user.username || 'linux_user',
      author_name: user.name || user.username || 'Linux User',
      author_image: user.image || `https://github.com/${user.username || 'ghost'}.png`,
      content: content.trim(),
      parent_id: parentId,
      created_at: new Date().toISOString(),
    };

    try {
      if (import.meta.env.VITE_NEON_DATA_API_URL) {
        // Authenticated request - requires valid JWT
        const res = await postgrestFetch('/comments', true, {
          method: 'POST',
          body: JSON.stringify(newComment),
        });
        const created = Array.isArray(res) ? res[0] : res;
        if (created) return created;
      }
    } catch (err) {
      console.warn('[Dotlib API] Failed to insert comment in Neon:', err);
      if (import.meta.env.PROD && import.meta.env.VITE_NEON_DATA_API_URL) {
        throw err;
      }
    }

    const allComments = loadListFromStorage<SocialComment>(
      STORAGE_KEY_COMMENTS,
      INITIAL_COMMENTS,
      true
    );
    saveListToStorage(STORAGE_KEY_COMMENTS, [...allComments, newComment]);

    if (targetType === 'post') {
      const posts = loadListFromStorage<SocialPost>(
        STORAGE_KEY_POSTS,
        INITIAL_POSTS,
        true
      );
      const idx = posts.findIndex(p => p.id === targetId);
      if (idx !== -1) {
        posts[idx].comments_count = (posts[idx].comments_count || 0) + 1;
        saveListToStorage(STORAGE_KEY_POSTS, posts);
      }
    }

    return newComment;
  },

  // -------------------------------------------------------------------------
  // LIKES
  // -------------------------------------------------------------------------
  getLikedTargetIds(userId: string, targetType: 'dotfile' | 'post'): string[] {
    const allLikes = loadListFromStorage<{
      target_type: string;
      target_id: string;
      user_id: string;
    }>(STORAGE_KEY_LIKES, [
      { target_type: 'dotfile', target_id: 'df-01', user_id: 'user_flessan' },
      { target_type: 'post', target_id: 'post-1', user_id: 'user_flessan' },
    ], true);

    return allLikes
      .filter(l => l.user_id === userId && l.target_type === targetType)
      .map(l => l.target_id);
  },

  async toggleLike(
    userId: string,
    targetType: 'dotfile' | 'post',
    targetId: string
  ): Promise<boolean> {
    if (!userId) {
      throw new Error('User must be authenticated to like content.');
    }

    try {
      if (import.meta.env.VITE_NEON_DATA_API_URL) {
        // Authenticated request - requires valid JWT
        const check = await postgrestFetch(
          `/likes?target_type=eq.${targetType}&target_id=eq.${targetId}&user_id=eq.${userId}`,
          true
        );
        const exists = Array.isArray(check) && check.length > 0;
        if (exists) {
          await postgrestFetch(
            `/likes?target_type=eq.${targetType}&target_id=eq.${targetId}&user_id=eq.${userId}`,
            true,
            { method: 'DELETE' }
          );
          return false;
        } else {
          await postgrestFetch('/likes', true, {
            method: 'POST',
            body: JSON.stringify({
              target_type: targetType,
              target_id: targetId,
              user_id: userId,
            }),
          });
          return true;
        }
      }
    } catch (err) {
      console.warn('[Dotlib API] Failed to toggle like in Neon:', err);
      if (import.meta.env.PROD && import.meta.env.VITE_NEON_DATA_API_URL) {
        throw err;
      }
    }

    const allLikes = loadListFromStorage<{
      target_type: string;
      target_id: string;
      user_id: string;
    }>(STORAGE_KEY_LIKES, [], true);

    const existingIndex = allLikes.findIndex(
      l => l.user_id === userId && l.target_type === targetType && l.target_id === targetId
    );

    const isLiked = existingIndex !== -1;

    if (isLiked) {
      allLikes.splice(existingIndex, 1);
    } else {
      allLikes.push({ target_type: targetType, target_id: targetId, user_id: userId });
    }

    saveListToStorage(STORAGE_KEY_LIKES, allLikes);

    if (targetType === 'post') {
      const posts = loadListFromStorage<SocialPost>(
        STORAGE_KEY_POSTS,
        INITIAL_POSTS,
        true
      );
      const p = posts.find(item => item.id === targetId);
      if (p) {
        p.likes_count = Math.max(0, p.likes_count + (isLiked ? -1 : 1));
        saveListToStorage(STORAGE_KEY_POSTS, posts);
      }
    }

    return !isLiked;
  },

  // -------------------------------------------------------------------------
  // BOOKMARKS
  // -------------------------------------------------------------------------
  getBookmarkedTargetIds(userId: string, targetType: 'dotfile' | 'post'): string[] {
    const allBookmarks = loadListFromStorage<{
      target_type: string;
      target_id: string;
      user_id: string;
    }>(STORAGE_KEY_BOOKMARKS, [
      { target_type: 'dotfile', target_id: 'df-01', user_id: 'user_flessan' },
    ], true);

    return allBookmarks
      .filter(b => b.user_id === userId && (b.target_type || 'dotfile') === targetType)
      .map(b => b.target_id);
  },

  async toggleBookmark(
    userId: string,
    targetType: 'dotfile' | 'post',
    targetId: string
  ): Promise<boolean> {
    if (!userId) {
      throw new Error('User must be authenticated to bookmark content.');
    }

    try {
      if (import.meta.env.VITE_NEON_DATA_API_URL) {
        // Authenticated request - requires valid JWT
        const check = await postgrestFetch(
          `/bookmarks?target_type=eq.${targetType}&target_id=eq.${targetId}&user_id=eq.${userId}`,
          true
        );
        const exists = Array.isArray(check) && check.length > 0;
        if (exists) {
          await postgrestFetch(
            `/bookmarks?target_type=eq.${targetType}&target_id=eq.${targetId}&user_id=eq.${userId}`,
            true,
            { method: 'DELETE' }
          );
          return false;
        } else {
          await postgrestFetch('/bookmarks', true, {
            method: 'POST',
            body: JSON.stringify({
              target_type: targetType,
              target_id: targetId,
              user_id: userId,
            }),
          });
          return true;
        }
      }
    } catch (err) {
      console.warn('[Dotlib API] Failed to toggle bookmark in Neon:', err);
      if (import.meta.env.PROD && import.meta.env.VITE_NEON_DATA_API_URL) {
        throw err;
      }
    }

    const allBookmarks = loadListFromStorage<{
      target_type: string;
      target_id: string;
      user_id: string;
    }>(STORAGE_KEY_BOOKMARKS, [], true);

    const idx = allBookmarks.findIndex(
      b =>
        b.user_id === userId &&
        (b.target_type || 'dotfile') === targetType &&
        b.target_id === targetId
    );

    const isBookmarked = idx !== -1;

    if (isBookmarked) {
      allBookmarks.splice(idx, 1);
    } else {
      allBookmarks.push({ target_type: targetType, target_id: targetId, user_id: userId });
    }

    saveListToStorage(STORAGE_KEY_BOOKMARKS, allBookmarks);

    if (targetType === 'post') {
      const posts = loadListFromStorage<SocialPost>(
        STORAGE_KEY_POSTS,
        INITIAL_POSTS,
        true
      );
      const p = posts.find(p => p.id === targetId);
      if (p) {
        p.bookmarks_count = Math.max(0, p.bookmarks_count + (isBookmarked ? -1 : 1));
        saveListToStorage(STORAGE_KEY_POSTS, posts);
      }
    }

    return !isBookmarked;
  },

  // -------------------------------------------------------------------------
  // FOLLOWS
  // -------------------------------------------------------------------------
  getFollowedUserIds(followerId: string): string[] {
    const follows = loadListFromStorage<{
      follower_id: string;
      following_id: string;
    }>(STORAGE_KEY_FOLLOWS, [
      { follower_id: 'user_flessan', following_id: 'user_unixrice' },
      { follower_id: 'user_flessan', following_id: 'user_dev_torvalds' },
    ], true);
    return follows
      .filter(f => f.follower_id === followerId)
      .map(f => f.following_id);
  },

  async toggleFollow(followerId: string, followingId: string): Promise<boolean> {
    if (!followerId) {
      throw new Error('User must be authenticated to follow creators.');
    }
    if (followerId === followingId) {
      throw new Error('You cannot follow yourself.');
    }

    const follows = loadListFromStorage<{
      follower_id: string;
      following_id: string;
    }>(STORAGE_KEY_FOLLOWS, [], true);

    const idx = follows.findIndex(
      f => f.follower_id === followerId && f.following_id === followingId
    );

    if (idx !== -1) {
      follows.splice(idx, 1);
      saveListToStorage(STORAGE_KEY_FOLLOWS, follows);
      return false;
    } else {
      follows.push({ follower_id: followerId, following_id: followingId });
      saveListToStorage(STORAGE_KEY_FOLLOWS, follows);
      return true;
    }
  },

  // -------------------------------------------------------------------------
  // TAGS & DISCOVERY
  // -------------------------------------------------------------------------
  async getTags(): Promise<SocialTag[]> {
    return loadListFromStorage<SocialTag>(STORAGE_KEY_TAGS, INITIAL_TAGS, true);
  },

  // -------------------------------------------------------------------------
  // GLOBAL SEARCH (Dotfiles, Posts, Users, Tags)
  // -------------------------------------------------------------------------
  async searchAll(
    query: string,
    dotfilesList: Dotfile[]
  ): Promise<{
    dotfiles: Dotfile[];
    posts: SocialPost[];
    tags: SocialTag[];
  }> {
    const q = query.trim().toLowerCase();
    if (!q) {
      return { dotfiles: [], posts: [], tags: [] };
    }

    const matchedDotfiles = dotfilesList.filter(d => {
      const nameMatch = (d.name || d.wm_de || '').toLowerCase().includes(q);
      const descMatch = (d.description || '').toLowerCase().includes(q);
      const wmMatch = (d.window_manager || d.wm_de || '').toLowerCase().includes(q);
      const distroMatch = (d.distro || '').toLowerCase().includes(q);
      const tagMatch = (d.tags || []).some(t => t.toLowerCase().includes(q));
      const authorMatch = (d.author_username || d.author_name || '').toLowerCase().includes(q);
      return nameMatch || descMatch || wmMatch || distroMatch || tagMatch || authorMatch;
    });

    const allPosts = await this.getPosts('discover');
    const matchedPosts = allPosts.filter(p => {
      const contentMatch = p.content.toLowerCase().includes(q);
      const tagMatch = (p.tags || []).some(t => t.toLowerCase().includes(q));
      const authorMatch = (p.author_username || p.author_name || '').toLowerCase().includes(q);
      return contentMatch || tagMatch || authorMatch;
    });

    const allTags = await this.getTags();
    const matchedTags = allTags.filter(t => t.name.toLowerCase().includes(q));

    return {
      dotfiles: matchedDotfiles,
      posts: matchedPosts,
      tags: matchedTags,
    };
  },
};
