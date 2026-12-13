import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { DriveImage } from '@/components/DriveImage';
import { BRAND, BRAND_MEDIA, NAV_ITEMS } from '@/data/siteConfig';
import { useActiveSection } from '@/hooks/useActiveSection';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { editorialTransition, MOTION_TIMING } from '@/lib/motion';
import { scrollToTarget, syncHeaderHeightVar } from '@/lib/navigation';

const SECTION_IDS = NAV_ITEMS.map((item) => item.id);

interface NavbarProps {
  overHero?: boolean;
  onMobileOpenChange?: (open: boolean) => void;
}

function setDocumentScrollLock(locked: boolean) {
  if (typeof document === 'undefined') return;
  document.documentElement.style.overflowY = locked ? 'hidden' : '';
  document.documentElement.style.overscrollBehavior = locked ? 'none' : '';
}

/**
 * Sticky exhibition navigation bar.
 * Measures real header height via ResizeObserver into `--header-h`, and renders the mobile
 * drawer via a body portal so scroll locking and opaque layering remain rock solid.
 */
export const Navbar: React.FC<NavbarProps> = ({ onMobileOpenChange }) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const headerRef = useRef<HTMLElement | null>(null);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const drawerRef = useRef<HTMLDivElement | null>(null);
  const savedScrollYRef = useRef(0);
  const location = useLocation();
  const navigate = useNavigate();
  const isHome = location.pathname === '/';
  const activeSection = useActiveSection(SECTION_IDS, 'home', isHome);
  const prefersReducedMotion = useReducedMotion();

  useLayoutEffect(() => {
    const header = headerRef.current;
    const updateHeight = () => syncHeaderHeightVar(header);
    updateHeight();

    const ro =
      typeof ResizeObserver !== 'undefined' && header
        ? new ResizeObserver(() => updateHeight())
        : null;
    if (ro && header) ro.observe(header);

    window.addEventListener('resize', updateHeight, { passive: true });
    window.visualViewport?.addEventListener('resize', updateHeight);

    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', updateHeight);
      window.visualViewport?.removeEventListener('resize', updateHeight);
    };
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const routeKey = `${location.pathname}${location.hash}`;
  const [prevRouteKey, setPrevRouteKey] = useState(routeKey);
  if (prevRouteKey !== routeKey) {
    setPrevRouteKey(routeKey);
    if (mobileOpen) {
      setMobileOpen(false);
      setDocumentScrollLock(false);
    }
  }

  useEffect(() => {
    onMobileOpenChange?.(mobileOpen);
  }, [mobileOpen, onMobileOpenChange]);

  useEffect(() => {
    if (!mobileOpen) {
      setDocumentScrollLock(false);
      return;
    }

    const savedY = savedScrollYRef.current;
    setDocumentScrollLock(true);
    if (Math.abs(window.scrollY - savedY) > 1) {
      window.scrollTo({ top: savedY, behavior: 'auto' });
    }

    const closeDrawer = (restoreFocus = false) => {
      setMobileOpen(false);
      setDocumentScrollLock(false);
      if (Math.abs(window.scrollY - savedScrollYRef.current) > 1) {
        window.scrollTo({ top: savedScrollYRef.current, behavior: 'auto' });
      }
      if (restoreFocus) {
        window.requestAnimationFrame(() => menuButtonRef.current?.focus());
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeDrawer(true);
        return;
      }
      if (event.key !== 'Tab') return;
      const drawer = drawerRef.current;
      if (!drawer) return;
      const focusables = [
        menuButtonRef.current,
        ...drawer.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'),
      ].filter((el): el is HTMLElement => Boolean(el));
      const first = focusables[0];
      const last = focusables.at(-1);
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (drawerRef.current?.contains(target) || menuButtonRef.current?.contains(target)) {
        return;
      }
      closeDrawer(false);
    };

    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);

    return () => {
      setDocumentScrollLock(false);
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [mobileOpen]);

  const handleToggleMobile = () => {
    if (!mobileOpen) {
      savedScrollYRef.current = window.scrollY;
      setMobileOpen(true);
    } else {
      setMobileOpen(false);
      setDocumentScrollLock(false);
      if (Math.abs(window.scrollY - savedScrollYRef.current) > 1) {
        window.scrollTo({ top: savedScrollYRef.current, behavior: 'auto' });
      }
    }
  };

  const handleNavClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    sectionId: string,
    fromDrawer = false
  ) => {
    event.preventDefault();

    if (!isHome) {
      setMobileOpen(false);
      setDocumentScrollLock(false);
      navigate(sectionId === 'home' ? '/' : `/#${sectionId}`);
      return;
    }

    if (fromDrawer || mobileOpen) {
      const restoreY = savedScrollYRef.current;
      setMobileOpen(false);
      setDocumentScrollLock(false);
      if (Math.abs(window.scrollY - restoreY) > 1) {
        window.scrollTo({ top: restoreY, behavior: 'auto' });
      }
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          scrollToTarget(sectionId);
        });
      });
      return;
    }

    scrollToTarget(sectionId);
  };

  const drawerPortal =
    typeof document !== 'undefined'
      ? createPortal(
          <AnimatePresence>
            {mobileOpen && (
              <motion.div
                ref={drawerRef}
                id="mobile-exhibition-menu"
                role="dialog"
                aria-modal="true"
                aria-label="Exhibition navigation"
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={editorialTransition(MOTION_TIMING.micro)}
                onClick={(e) => {
                  if (e.target === e.currentTarget) {
                    setMobileOpen(false);
                    setDocumentScrollLock(false);
                  }
                }}
                className="lg:hidden fixed inset-x-0 bottom-0 z-[290] bg-paper border-t border-rule text-ink overflow-y-auto"
                style={{
                  top: 'var(--header-h, 64px)',
                  paddingBottom: 'calc(1.5rem + env(safe-area-inset-bottom))',
                }}
              >
                <div className="ck-container py-6 flex flex-col justify-between min-h-full gap-8">
                  <div className="ck-ruled">
                    {NAV_ITEMS.map((item, idx) => {
                      const isActive = isHome && activeSection === item.id;
                      return (
                        <a
                          key={item.id}
                          href={isHome ? item.href : `/${item.href}`}
                          onClick={(e) => handleNavClick(e, item.id, true)}
                          aria-current={isActive ? 'location' : undefined}
                          className={`flex items-center justify-between min-h-[52px] py-3.5 transition-colors ${
                            isActive ? 'text-accent font-medium' : 'text-ink hover:text-accent'
                          }`}
                        >
                          <span className="font-display text-2xl">{item.label}</span>
                          <span className="ck-pencil num">0{idx + 1}</span>
                        </a>
                      );
                    })}
                  </div>

                  <div className="pt-4 border-t border-rule space-y-2">
                    <p className="text-sm text-muted font-body">“{BRAND.philosophy}”</p>
                    <p className="font-display italic text-sm text-ink-2">
                      Made with love, just for you!
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )
      : null;

  return (
    <>
      <header
        ref={headerRef}
        className={`fixed top-0 inset-x-0 z-(--z-sticky-nav) bg-paper border-b border-rule text-ink transition-shadow duration-200 ${
          scrolled || mobileOpen ? 'shadow-card' : ''
        }`}
      >
        <nav
          className="ck-container flex items-center justify-between h-16 md:h-20 lg:h-[84px] gap-3 sm:gap-6"
          aria-label="Primary exhibition navigation"
        >
          <Link
            to="/"
            onClick={(e) => handleNavClick(e, 'home')}
            className="group flex items-center gap-3 leading-none shrink-0 min-h-[44px]"
            aria-label={`${BRAND.name}, Home`}
          >
            <DriveImage
              driveId={BRAND_MEDIA.logoId}
              alt="Chitrakatha logo"
              width={160}
              height={160}
              sizes="(max-width: 767px) 48px, (max-width: 1023px) 56px, 64px"
              priority="hero"
              fallbackMonogram="C"
              style={{
                width: 'clamp(2.875rem, 1.5rem + 4.1vw, 4rem)',
                height: 'clamp(2.875rem, 1.5rem + 4.1vw, 4rem)',
                boxShadow:
                  '0 0 0 1px var(--color-rule), 0 2px 6px oklch(20% 0.02 55 / 0.12)',
              }}
              className="rounded-full overflow-hidden shrink-0"
              imgClassName="scale-[1.06]"
            />
            <span className="font-display text-lg sm:text-xl md:text-2xl font-normal text-ink tracking-display">
              Chitrakatha
            </span>
          </Link>

          {/* Desktop Links */}
          <ul className="hidden lg:flex items-center gap-7">
            {NAV_ITEMS.filter((item) => item.id !== 'contact').map((item) => {
              const isActive = isHome && activeSection === item.id;
              return (
                <li key={item.id} className="relative">
                  <a
                    href={isHome ? item.href : `/${item.href}`}
                    onClick={(e) => handleNavClick(e, item.id)}
                    aria-current={isActive ? 'location' : undefined}
                    className={`py-1 text-sm font-body transition-colors duration-200 whitespace-nowrap ${
                      isActive
                        ? 'text-ink underline decoration-accent underline-offset-4'
                        : 'text-ink-2 hover:text-ink'
                    }`}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <a
              href={isHome ? '#contact-inquiry' : '/#contact-inquiry'}
              onClick={(e) => handleNavClick(e, 'contact-inquiry')}
              aria-current={isHome && activeSection === 'contact' ? 'location' : undefined}
              className={`inline-flex ck-btn ck-btn-sm min-h-[44px] px-3.5 sm:px-4 text-xs sm:text-sm whitespace-nowrap ${
                isHome && activeSection === 'contact' ? 'bg-ink text-paper' : ''
              }`}
            >
              Inquire
            </a>

            {/* Mobile Menu Trigger */}
            <button
              ref={menuButtonRef}
              type="button"
              onClick={handleToggleMobile}
              aria-expanded={mobileOpen}
              aria-controls="mobile-exhibition-menu"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="lg:hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] -mr-2 rounded-pill text-ink hover:bg-paper-2 transition-colors cursor-pointer"
            >
              {mobileOpen ? <X size={20} strokeWidth={1.5} /> : <Menu size={20} strokeWidth={1.5} />}
            </button>
          </div>
        </nav>
      </header>
      {drawerPortal}
    </>
  );
};
