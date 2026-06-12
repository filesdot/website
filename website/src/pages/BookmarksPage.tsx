// src/pages/BookmarksPage.tsx
import { useState, useEffect } from 'react';
import { DotfileCard } from '../components/DotfileCard';

export function BookmarksPage() {
  const [bookmarks, setBookmarks] = useState<any[]>([]); 
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchBookmarks() {
      // 🛠️ REPLACE with actual API call
      // const data = await bookmarkService.getMyBookmarks();
      await new Promise(r => setTimeout(r, 500));
      setBookmarks([]); // Mock empty
      setIsLoading(false);
    }
    fetchBookmarks();
  }, []);

  return (
    <div className="page-container">
      <div className="window-container">
        <div className="window-titlebar">
          <div className="window-dots"><span className="dot dot--red" /><span className="dot dot--yellow" /><span className="dot dot--green" /></div>
          <span className="window-title">saved_setups.sh</span>
          <div className="window-actions"></div>
        </div>
        <div className="window-body">
          <h2 className="page-title">♥ YOUR BOOKMARKS</h2>
          <p className="page-subtitle">Dotfiles you've saved for later inspiration.</p>
          
          {isLoading ? (
             <p>Loading...</p>
          ) : bookmarks.length > 0 ? (
            <div className="df-grid">
              {bookmarks.map(df => (
                <DotfileCard key={df.id} dotfile={df} isOwner={false} onDelete={() => {}} />
              ))}
            </div>
          ) : (
            <div className="empty-state-box">
              <span className="empty-icon">📂</span>
              <h3>No bookmarks yet</h3>
              <p>Start exploring the gallery and click the heart icon to save your favorite setups here!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}