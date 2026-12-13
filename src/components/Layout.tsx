import React, { useState } from 'react';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { MobileActionBar } from './MobileActionBar';
import { ScrollProgress } from './ScrollProgress';

interface LayoutProps {
  children: React.ReactNode;
  overHero?: boolean;
}

/**
 * Global Atelier exhibition shell:
 * skip-to-content accessibility link, luminous limewash air,
 * scroll hairline, edge-aligned navbar, main landmark, mobile action bar, and colophon footer.
 */
export const Layout: React.FC<LayoutProps> = ({ children, overHero = false }) => {
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <div className="ck-air relative min-h-screen flex flex-col bg-paper text-ink-2">
      <a href="#main-content" className="ck-skip-link">
        Skip to exhibition content
      </a>

      <ScrollProgress />
      <Navbar overHero={overHero} onMobileOpenChange={setDrawerOpen} />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 outline-none"
        style={{ paddingTop: 'var(--header-h, 84px)' }}
      >
        {children}
      </main>

      <Footer />
      <MobileActionBar drawerOpen={drawerOpen} />
    </div>
  );
};
