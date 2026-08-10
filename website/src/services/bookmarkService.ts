// src/services/bookmarkService.ts
import { postgrestFetch } from './neonClient';
import type { Dotfile } from '../types/dotfile';

export interface BookmarkedDotfile extends Dotfile {
  bookmarked_at: string;
}

export const bookmarkService = {
  async getMyBookmarks(userId: string, token: string | null): Promise<BookmarkedDotfile[]> {
    // Fetch bookmarks and join the dotfile data automatically!
    const data = await postgrestFetch(
      `/bookmarks?user_id=eq.${userId}&select=dotfile_id,created_at,dotfiles(*)`, 
      token
    );
    // Flatten the response so it matches the DotfileCard props
    return data.map((b: { created_at: string; dotfiles: Dotfile }) => ({
      ...b.dotfiles,
      bookmarked_at: b.created_at
    }));
  },

  async toggleBookmark(dotfileId: string, userId: string, isCurrentlyBookmarked: boolean, token: string | null) {
    if (isCurrentlyBookmarked) {
      await postgrestFetch(`/bookmarks?user_id=eq.${userId}&dotfile_id=eq.${dotfileId}`, token, {
        method: 'DELETE'
      });
      return false;
    } else {
      await postgrestFetch('/bookmarks', token, {
        method: 'POST',
        body: JSON.stringify({ user_id: userId, dotfile_id: dotfileId })
      });
      return true;
    }
  }
};
