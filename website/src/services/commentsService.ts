import { postgrestFetch } from './neonClient';

export const commentsService = {
  async getCommentsByUser(userId: string, token: string | null) {
    // Fetch comments and join the dotfile title info
    const data = await postgrestFetch(
      `/comments?user_id=eq.${userId}&select=*,dotfiles(id,wm_de,distro)`, 
      token
    );
    return data;
  },
  
  async addComment(dotfileId: string, userId: string, content: string, token: string | null) {
    const data = await postgrestFetch('/comments', token, {
      method: 'POST',
      body: JSON.stringify({ dotfile_id: dotfileId, user_id: userId, content })
    });
    return data[0];
  }
};