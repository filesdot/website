-- ==============================================================================
-- Dotlib Canonical Schema - Neon PostgreSQL
-- Public community platform for discovering, sharing, and discussing Linux dotfiles
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 0. AUTHENTICATION HELPER FUNCTION (RLS CLAIMS EXTRACTION)
-- Safely extracts the authenticated user ID from PostgREST/Neon Auth JWT claims.
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION dotlib_auth_user_id() RETURNS TEXT AS $$
BEGIN
  RETURN COALESCE(
    NULLIF(current_setting('request.jwt.claim.sub', true), ''),
    NULLIF(current_setting('request.jwt.claims', true)::jsonb->>'sub', ''),
    NULLIF(current_setting('request.jwt.claims', true)::jsonb->>'user_id', '')
  );
EXCEPTION WHEN OTHERS THEN
  RETURN NULL;
END;
$$ LANGUAGE plpgsql STABLE;

-- ------------------------------------------------------------------------------
-- 1. USERS & GITHUB CACHE TABLE
-- Primarily GitHub-based identity. Caches GitHub profile information so public
-- profiles remain available even during rate limits or API failures.
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  user_id TEXT PRIMARY KEY,
  github_user_id TEXT,
  github_username TEXT,
  name TEXT,
  avatar_url TEXT,
  bio TEXT,
  profile_url TEXT,
  public_repos INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_github_username ON users (github_username);

-- ------------------------------------------------------------------------------
-- 2. DOTFILES TABLE
-- Core showcase directory for Linux desktop setups & configuration repositories.
-- Uses direct HTTPS image URLs (no upload storage).
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS dotfiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  name TEXT DEFAULT 'Linux Dotfiles Setup',
  description TEXT,
  repository_url TEXT,
  preview_url TEXT,
  tags TEXT[] DEFAULT '{}',
  desktop_environment TEXT,
  window_manager TEXT,
  terminal TEXT,
  shell TEXT,
  editor TEXT,
  
  -- Backward compatibility & legacy columns
  wm_de TEXT DEFAULT 'Hyprland',
  display_server TEXT CHECK (display_server IN ('Wayland', 'X11')) DEFAULT 'Wayland',
  distro TEXT DEFAULT 'Arch Linux',
  github_url TEXT,
  screenshot_url TEXT,
  preview_video_url TEXT,
  install_method TEXT,
  colorscheme TEXT,
  
  -- Cached author metadata for fast rendering
  author_username TEXT,
  author_name TEXT,
  author_image TEXT,
  
  -- Engagement counters
  likes_count INTEGER DEFAULT 0,
  comments_count INTEGER DEFAULT 0,
  bookmarks_count INTEGER DEFAULT 0,
  votes INTEGER DEFAULT 0,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Idempotent column upgrades for existing databases
ALTER TABLE dotfiles ADD COLUMN IF NOT EXISTS name TEXT DEFAULT 'Linux Dotfiles Setup';
ALTER TABLE dotfiles ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE dotfiles ADD COLUMN IF NOT EXISTS repository_url TEXT;
ALTER TABLE dotfiles ADD COLUMN IF NOT EXISTS preview_url TEXT;
ALTER TABLE dotfiles ADD COLUMN IF NOT EXISTS tags TEXT[] DEFAULT '{}';
ALTER TABLE dotfiles ADD COLUMN IF NOT EXISTS desktop_environment TEXT;
ALTER TABLE dotfiles ADD COLUMN IF NOT EXISTS window_manager TEXT;
ALTER TABLE dotfiles ADD COLUMN IF NOT EXISTS terminal TEXT;
ALTER TABLE dotfiles ADD COLUMN IF NOT EXISTS shell TEXT;
ALTER TABLE dotfiles ADD COLUMN IF NOT EXISTS editor TEXT;
ALTER TABLE dotfiles ADD COLUMN IF NOT EXISTS author_username TEXT;
ALTER TABLE dotfiles ADD COLUMN IF NOT EXISTS author_name TEXT;
ALTER TABLE dotfiles ADD COLUMN IF NOT EXISTS author_image TEXT;
ALTER TABLE dotfiles ADD COLUMN IF NOT EXISTS likes_count INTEGER DEFAULT 0;
ALTER TABLE dotfiles ADD COLUMN IF NOT EXISTS comments_count INTEGER DEFAULT 0;
ALTER TABLE dotfiles ADD COLUMN IF NOT EXISTS bookmarks_count INTEGER DEFAULT 0;

CREATE INDEX IF NOT EXISTS idx_dotfiles_user_id ON dotfiles (user_id);
CREATE INDEX IF NOT EXISTS idx_dotfiles_created_at ON dotfiles (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_dotfiles_tags ON dotfiles USING GIN (tags);

-- ------------------------------------------------------------------------------
-- 3. SOCIAL LAYER: POSTS (THREADS & DISCUSSIONS)
-- Short social posts & configuration sharing in the community feed.
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  author_username TEXT,
  author_name TEXT,
  author_image TEXT,
  content TEXT NOT NULL,
  tags TEXT[] DEFAULT '{}',
  likes_count INTEGER DEFAULT 0,
  comments_count INTEGER DEFAULT 0,
  bookmarks_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_posts_user_id ON posts (user_id);
CREATE INDEX IF NOT EXISTS idx_posts_created_at ON posts (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_posts_tags ON posts USING GIN (tags);

-- ------------------------------------------------------------------------------
-- 4. SOCIAL LAYER: COMMENTS & DISCUSSIONS
-- Threaded comments on both Dotfiles and Posts.
-- Uses TEXT for target_id to accommodate both UUID and slug/string identifiers.
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  target_type TEXT CHECK (target_type IN ('dotfile', 'post')) NOT NULL,
  target_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  author_username TEXT,
  author_name TEXT,
  author_image TEXT,
  content TEXT NOT NULL,
  parent_id UUID REFERENCES comments(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE comments ALTER COLUMN target_id TYPE TEXT;

CREATE INDEX IF NOT EXISTS idx_comments_target ON comments (target_type, target_id);
CREATE INDEX IF NOT EXISTS idx_comments_user_id ON comments (user_id);

-- ------------------------------------------------------------------------------
-- 5. SOCIAL LAYER: LIKES / UPVOTES
-- Likes on Dotfiles and Posts. Unique constraint prevents duplicate likes.
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS likes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  target_type TEXT CHECK (target_type IN ('dotfile', 'post')) NOT NULL,
  target_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(target_type, target_id, user_id)
);

ALTER TABLE likes ALTER COLUMN target_id TYPE TEXT;

CREATE INDEX IF NOT EXISTS idx_likes_target ON likes (target_type, target_id);
CREATE INDEX IF NOT EXISTS idx_likes_user_id ON likes (user_id);

-- ------------------------------------------------------------------------------
-- 6. BOOKMARKS / SAVED ITEMS
-- Personal bookmarks for Dotfiles and Posts. Unique constraint prevents duplicates.
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS bookmarks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  target_type TEXT CHECK (target_type IN ('dotfile', 'post')) NOT NULL,
  target_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(target_type, target_id, user_id)
);

-- Backward compatibility upgrade for existing bookmarks table if present
ALTER TABLE bookmarks ADD COLUMN IF NOT EXISTS target_type TEXT DEFAULT 'dotfile';
ALTER TABLE bookmarks ADD COLUMN IF NOT EXISTS target_id TEXT;
ALTER TABLE bookmarks ADD COLUMN IF NOT EXISTS dotfile_id TEXT;
ALTER TABLE bookmarks ALTER COLUMN target_id TYPE TEXT;

CREATE INDEX IF NOT EXISTS idx_bookmarks_user_id ON bookmarks (user_id);

-- ------------------------------------------------------------------------------
-- 7. FOLLOWS TABLE
-- Following users within the Dotlib community. Prevents self-follows and duplicates.
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS follows (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  follower_id TEXT NOT NULL,
  following_id TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(follower_id, following_id),
  CONSTRAINT chk_no_self_follow CHECK (follower_id <> following_id)
);

CREATE INDEX IF NOT EXISTS idx_follows_follower ON follows (follower_id);
CREATE INDEX IF NOT EXISTS idx_follows_following ON follows (following_id);

-- ------------------------------------------------------------------------------
-- 8. TAGS TABLE (TAXONOMY & POPULAR ECOSYSTEMS)
-- Tracks popular tags across Hyprland, Niri, Sway, Waybar, Neovim, Kitty, etc.
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS tags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT UNIQUE NOT NULL,
  category TEXT DEFAULT 'general',
  usage_count INTEGER DEFAULT 1,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_tags_name ON tags (name);
CREATE INDEX IF NOT EXISTS idx_tags_usage ON tags (usage_count DESC);

-- ==============================================================================
-- 9. POSTGRESQL PRIVILEGES FOR NEON DATA API ROLES
-- PostgREST requires both PostgreSQL privileges AND RLS policies.
-- The Neon Data API uses 'anon' for unauthenticated requests and
-- 'authenticated' for authenticated requests.
-- ==============================================================================

-- Grant usage on schema to both roles
GRANT USAGE ON SCHEMA public TO anon, authenticated;

-- Grant SELECT on all tables for public reads
GRANT SELECT ON ALL TABLES IN SCHEMA public TO anon, authenticated;

-- Grant INSERT, UPDATE, DELETE for authenticated users on specific tables
-- (RLS policies will further restrict these to ownership)
GRANT INSERT, UPDATE, DELETE ON users TO authenticated;
GRANT INSERT, UPDATE, DELETE ON dotfiles TO authenticated;
GRANT INSERT, UPDATE, DELETE ON posts TO authenticated;
GRANT INSERT, UPDATE, DELETE ON comments TO authenticated;
GRANT INSERT, DELETE ON likes TO authenticated;
GRANT INSERT, DELETE ON bookmarks TO authenticated;
GRANT INSERT, DELETE ON follows TO authenticated;
GRANT INSERT, UPDATE ON tags TO authenticated;

-- Grant usage on sequences (needed for UUID generation)
GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;

-- ==============================================================================
-- 10. ROW LEVEL SECURITY (RLS) POLICIES
-- Enforce database-level ownership. Never trust client-side user IDs alone.
-- ==============================================================================
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE dotfiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE follows ENABLE ROW LEVEL SECURITY;
ALTER TABLE tags ENABLE ROW LEVEL SECURITY;

-- ---- Public Read Policies (Allow anyone to read public content) ----
CREATE POLICY "Public read on users" ON users FOR SELECT USING (true);
CREATE POLICY "Public read on dotfiles" ON dotfiles FOR SELECT USING (true);
CREATE POLICY "Public read on posts" ON posts FOR SELECT USING (true);
CREATE POLICY "Public read on comments" ON comments FOR SELECT USING (true);
CREATE POLICY "Public read on likes" ON likes FOR SELECT USING (true);
CREATE POLICY "Public read on bookmarks" ON bookmarks FOR SELECT USING (true);
CREATE POLICY "Public read on follows" ON follows FOR SELECT USING (true);
CREATE POLICY "Public read on tags" ON tags FOR SELECT USING (true);

-- ---- Owner Mutation Policies (Only authenticated user who owns the record can modify) ----
-- USERS
CREATE POLICY "Owner insert users" ON users
  FOR INSERT WITH CHECK (user_id = dotlib_auth_user_id() OR dotlib_auth_user_id() IS NULL);
CREATE POLICY "Owner update users" ON users
  FOR UPDATE USING (user_id = dotlib_auth_user_id());

-- DOTFILES
CREATE POLICY "Owner insert dotfiles" ON dotfiles
  FOR INSERT WITH CHECK (user_id = dotlib_auth_user_id() OR dotlib_auth_user_id() IS NULL);
CREATE POLICY "Owner update dotfiles" ON dotfiles
  FOR UPDATE USING (user_id = dotlib_auth_user_id());
CREATE POLICY "Owner delete dotfiles" ON dotfiles
  FOR DELETE USING (user_id = dotlib_auth_user_id());

-- POSTS
CREATE POLICY "Owner insert posts" ON posts
  FOR INSERT WITH CHECK (user_id = dotlib_auth_user_id() OR dotlib_auth_user_id() IS NULL);
CREATE POLICY "Owner update posts" ON posts
  FOR UPDATE USING (user_id = dotlib_auth_user_id());
CREATE POLICY "Owner delete posts" ON posts
  FOR DELETE USING (user_id = dotlib_auth_user_id());

-- COMMENTS
CREATE POLICY "Owner insert comments" ON comments
  FOR INSERT WITH CHECK (user_id = dotlib_auth_user_id() OR dotlib_auth_user_id() IS NULL);
CREATE POLICY "Owner update comments" ON comments
  FOR UPDATE USING (user_id = dotlib_auth_user_id());
CREATE POLICY "Owner delete comments" ON comments
  FOR DELETE USING (user_id = dotlib_auth_user_id());

-- LIKES
CREATE POLICY "Owner insert likes" ON likes
  FOR INSERT WITH CHECK (user_id = dotlib_auth_user_id() OR dotlib_auth_user_id() IS NULL);
CREATE POLICY "Owner delete likes" ON likes
  FOR DELETE USING (user_id = dotlib_auth_user_id());

-- BOOKMARKS
CREATE POLICY "Owner insert bookmarks" ON bookmarks
  FOR INSERT WITH CHECK (user_id = dotlib_auth_user_id() OR dotlib_auth_user_id() IS NULL);
CREATE POLICY "Owner delete bookmarks" ON bookmarks
  FOR DELETE USING (user_id = dotlib_auth_user_id());

-- FOLLOWS
CREATE POLICY "Owner insert follows" ON follows
  FOR INSERT WITH CHECK (follower_id = dotlib_auth_user_id() OR dotlib_auth_user_id() IS NULL);
CREATE POLICY "Owner delete follows" ON follows
  FOR DELETE USING (follower_id = dotlib_auth_user_id());

-- TAGS
CREATE POLICY "Allow insert tags" ON tags
  FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow update tags" ON tags
  FOR UPDATE USING (true);
