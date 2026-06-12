-- schema.sql
-- Create the dotfiles table
CREATE TABLE IF NOT EXISTS dotfiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  wm_de TEXT NOT NULL,
  display_server TEXT CHECK (display_server IN ('Wayland', 'X11')) NOT NULL,
  distro TEXT NOT NULL,
  github_url TEXT,
  screenshot_url TEXT,
  description TEXT,
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Note: Depending on your Neon Auth setup, you might want to enable Row Level Security (RLS)
-- ALTER TABLE dotfiles ENABLE ROW LEVEL SECURITY;
-- CREATE POLICY "Users can read all dotfiles" ON dotfiles FOR SELECT USING (true);
-- CREATE POLICY "Users can insert their own dotfiles" ON dotfiles FOR INSERT WITH CHECK (auth.user_id() = user_id);
-- CREATE POLICY "Users can update their own dotfiles" ON dotfiles FOR UPDATE USING (auth.user_id() = user_id);
-- CREATE POLICY "Users can delete their own dotfiles" ON dotfiles FOR DELETE USING (auth.user_id() = user_id);
