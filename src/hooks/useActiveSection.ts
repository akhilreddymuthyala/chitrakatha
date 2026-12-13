import { useEffect, useState } from 'react';
import { getHeaderHeight } from '@/lib/navigation';

/**
 * Observes homepage exhibition rooms with an IntersectionObserver whose `rootMargin`
 * tracks the live sticky header height (`-${headerH}px 0px -60% 0px`), keeping active
 * nav highlighting aligned with the section right beneath the sticky bar.
 */
export function useActiveSection(
  sectionIds: readonly string[],
  defaultId = 'home',
  enabled = true
): string {
  const [activeId, setActiveId] = useState<string>(defaultId);

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') {
      return;
    }

    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    let observer: IntersectionObserver | null = null;
    const observed = new Map<string, IntersectionObserverEntry>();
    let rafId = 0;

    const pickActiveSection = () => {
      rafId = 0;

      if (window.scrollY < 40 && sectionIds[0]) {
        setActiveId(sectionIds[0]);
        return;
      }

      const lastId = sectionIds[sectionIds.length - 1];
      const nearBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24;
      if (nearBottom && lastId) {
        const lastEl = document.getElementById(lastId);
        if (lastEl && lastEl.getBoundingClientRect().top < window.innerHeight) {
          setActiveId(lastId);
          return;
        }
      }

      const headerH = getHeaderHeight();
      const intersecting = Array.from(observed.values()).filter((entry) => entry.isIntersecting);

      if (intersecting.length > 0) {
        // Prefer the section whose top edge sits closest to the header bottom, or highest band coverage
        intersecting.sort((a, b) => {
          const distA = Math.abs(a.target.getBoundingClientRect().top - headerH);
          const distB = Math.abs(b.target.getBoundingClientRect().top - headerH);
          const heightDiff = b.intersectionRect.height - a.intersectionRect.height;
          if (Math.abs(heightDiff) > 24) return heightDiff;
          return distA - distB;
        });

        const match = intersecting[0]?.target.id;
        if (match) {
          setActiveId(match);
          return;
        }
      }

      const bandLine = headerH + Math.max(40, Math.round((window.innerHeight - headerH) * 0.2));
      let fallbackId = sectionIds[0] ?? defaultId;
      for (const el of elements) {
        if (el.getBoundingClientRect().top <= bandLine) {
          fallbackId = el.id;
        }
      }
      setActiveId(fallbackId);
    };

    const schedulePick = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(pickActiveSection);
      }
    };

    const setupObserver = () => {
      observer?.disconnect();
      observed.clear();

      if (typeof IntersectionObserver === 'undefined') return;
      const headerH = getHeaderHeight();
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.target.id) {
              observed.set(entry.target.id, entry);
            }
          }
          schedulePick();
        },
        {
          rootMargin: `-${headerH}px 0px -60% 0px`,
          threshold: [0, 0.05, 0.25, 0.5, 1],
        }
      );

      elements.forEach((el) => observer?.observe(el));
    };

    setupObserver();
    pickActiveSection();

    const headerEl = document.querySelector('header');
    const headerRo =
      typeof ResizeObserver !== 'undefined' && headerEl
        ? new ResizeObserver(() => setupObserver())
        : null;
    if (headerRo && headerEl) headerRo.observe(headerEl);

    window.addEventListener('scroll', schedulePick, { passive: true });
    window.addEventListener('resize', setupObserver, { passive: true });
    window.addEventListener('hashchange', schedulePick);

    return () => {
      observer?.disconnect();
      headerRo?.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedulePick);
      window.removeEventListener('resize', setupObserver);
      window.removeEventListener('hashchange', schedulePick);
    };
  }, [sectionIds, defaultId, enabled]);

  return activeId;
}
