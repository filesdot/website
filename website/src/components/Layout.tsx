// src/components/Layout.tsx
import type { ReactNode } from 'react';
import { Navbar } from './Navbar';
import { Footer } from './Footer';

interface LayoutProps {
  children: ReactNode;
  hideFooter?: boolean;
}

export function Layout({ children, hideFooter = false }: LayoutProps) {
  return (
    <div className="dotlib-app-root">
      <Navbar />
      <main className="dotlib-app-main">{children}</main>
      {!hideFooter && <Footer />}
    </div>
  );
}
