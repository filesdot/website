// src/App.tsx
import './index.css';
import { Routes, Route } from 'react-router-dom';
import { Home } from './pages/home';
import { Auth } from './pages/auth';
import { Account } from './pages/account';
import { ExplorePage } from './pages/ExplorePage';
import { FeedPage } from './pages/FeedPage';
import { DotfilesPage } from './pages/DotfilesPage';
import { DotfileDetailPage } from './pages/DotfileDetailPage';
import { PostsPage } from './pages/PostsPage';
import { PostDetailPage } from './pages/PostDetailPage';
import { TagsPage } from './pages/TagsPage';
import { ProfilePage } from './pages/ProfilePage';
import { SearchPage } from './pages/SearchPage';
import { BookmarksPage } from './pages/BookmarksPage';
import { SettingsPage } from './pages/SettingsPage';

export function App() {
  return (
    <Routes>
      {/* Home / Landing Page */}
      <Route path="/" element={<Home />} />

      {/* Authentication & Identity */}
      <Route path="/auth/*" element={<Auth />} />
      <Route path="/account/*" element={<Account />} />

      {/* Discovery & Feed */}
      <Route path="/explore" element={<ExplorePage />} />
      <Route path="/feed" element={<FeedPage />} />

      {/* Dotfiles Directory & Showcase */}
      <Route path="/dotfiles" element={<DotfilesPage />} />
      <Route path="/dotfiles/:id" element={<DotfileDetailPage />} />
      <Route path="/gallery" element={<DotfilesPage />} />

      {/* Social Threads & Discussions */}
      <Route path="/posts" element={<PostsPage />} />
      <Route path="/posts/:id" element={<PostDetailPage />} />

      {/* Tags & Ecosystems */}
      <Route path="/tags" element={<TagsPage />} />
      <Route path="/tags/:tag" element={<TagsPage />} />

      {/* GitHub Creator Profiles */}
      <Route path="/users/:username" element={<ProfilePage />} />
      <Route path="/u/:username" element={<ProfilePage />} />

      {/* Search, Bookmarks, and Settings */}
      <Route path="/search" element={<SearchPage />} />
      <Route path="/bookmarks" element={<BookmarksPage />} />
      <Route path="/settings" element={<SettingsPage />} />
    </Routes>
  );
}
