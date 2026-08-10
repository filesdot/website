// src/services/bookmarkService.ts
import { postgrestFetch } from './neonClient';
import type { Dotfile } from '../types/dotfile';

export interface BookmarkedDotfile extends Dotfile {
  bookmarked_at: string;
}

export const bookmarkService = {
  async getMyBookmarks(userId: string): Promise<BookmarkedDotfile[]> {
    // Authenticated request - requires valid JWT
    const data = await postgrestFetch(
      `/bookmarks?user_id=eq.${userId}&select=created_at,dotfiles(*)`,
      true
    );
    // Flatten the response so it matches the DotfileCard props
    return data.map((b: { created_at: string; dotfiles: Dotfile }) => ({
      ...b.dotfiles,
      bookmarked_at: b.created_at
    }));
  },

  async toggleBookmark(dotfileId: string, userId: string, isCurrentlyBookmarked: boolean) {
    if (isCurrentlyBookmarked) {
      // Authenticated request - requires valid JWT
      await postgrestFetch(`/bookmarks?user_id=eq.${userId}&dotfile_id=eq.${dotfileId}`, true, {
        method: 'DELETE'
      });
      return false;
    } else {
      // Authenticated request - requires valid JWT
      await postgrestFetch('/bookmarks', true, {
        method: 'POST',
        body: JSON.stringify({ user_id: userId, dotfile_id: dotfileId })
      });
      return true;
    }
  }
};
