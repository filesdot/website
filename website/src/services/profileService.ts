import { postgrestFetch } from './neonClient';

export interface UserProfile {
  id: string;
  user_id: string;
  username?: string;
  name?: string;
  bio?: string;
  avatar_url?: string;
  banner_url?: string;
  location?: string;
  socials?: Record<string, string>;
  created_at: string;
  stats?: { dotfiles: number; upvotes: number; comments: number };
  joinedDate?: string;
}

export const profileService = {
  // Get profile by username or user_id (public read)
  async getProfile(identifier: string): Promise<UserProfile | null> {
    const query = `or=(username.eq.${identifier},user_id.eq.${identifier})`;
    const data = await postgrestFetch(`/profiles?${query}&select=*`, false);
    return data[0] || null;
  },

  // Create or update profile (Upsert) - requires authentication
  async upsertProfile(userId: string, data: Partial<UserProfile>): Promise<UserProfile> {
    const payload = { user_id: userId, ...data, updated_at: new Date().toISOString() };

    // PostgREST upsert requires the header Prefer: resolution=merge-duplicates
    const res = await postgrestFetch(`/profiles`, true, {
      method: 'POST',
      body: JSON.stringify(payload),
      headers: { 'Prefer': 'return=representation,resolution=merge-duplicates' }
    });
    return res[0];
  },

  // Check if username is taken (public read)
  async checkUsername(username: string): Promise<boolean> {
    const data = await postgrestFetch(`/profiles?username=eq.${username}&select=id`, false);
    return data.length === 0; // True if available
  }
};
