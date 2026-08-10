// src/services/commentsService.ts
import { postgrestFetch } from './neonClient';

export const commentsService = {
  async getCommentsByUser(userId: string) {
    // Authenticated request - requires valid JWT
    const data = await postgrestFetch(
      `/comments?user_id=eq.${userId}&select=*,dotfiles(id,wm_de,distro)`,
      true
    );
    return data;
  },
  
  async addComment(dotfileId: string, userId: string, content: string) {
    // Authenticated request - requires valid JWT
    const data = await postgrestFetch('/comments', true, {
      method: 'POST',
      body: JSON.stringify({ dotfile_id: dotfileId, user_id: userId, content })
    });
    return data[0];
  }
};
