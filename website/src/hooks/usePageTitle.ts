// src/hooks/usePageTitle.ts
import { useEffect } from 'react';

/**
 * Updates document.title and Open Graph title for SEO and browser tab UX.
 */
export function usePageTitle(title: string, description?: string) {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = title;

    // Update og:title if present
    const ogTitleEl = document.querySelector('meta[property="og:title"]');
    if (ogTitleEl) {
      ogTitleEl.setAttribute('content', title);
    }

    // Update description if provided
    if (description) {
      const descEl = document.querySelector('meta[name="description"]');
      if (descEl) {
        descEl.setAttribute('content', description);
      }
      const ogDescEl = document.querySelector('meta[property="og:description"]');
      if (ogDescEl) {
        ogDescEl.setAttribute('content', description);
      }
    }

    return () => {
      document.title = previousTitle;
    };
  }, [title, description]);
}
