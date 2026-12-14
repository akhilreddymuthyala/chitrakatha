/**
 * Single source of truth for in-page navigation, `--header-h` synchronization,
 * smooth scrolling, and post-scroll layout-shift correction.
 */

const DEFAULT_HEADER_HEIGHT = 84;
const ACTIVE_SCROLLEND_CLEANUPS = new WeakMap<Window, () => void>();
let suppressPopUntil = 0;
let activeHashWatchStop: (() => void) | null = null;

export function stopActiveHashWatcher(): void {
  if (activeHashWatchStop) {
    const fn = activeHashWatchStop;
    activeHashWatchStop = null;
    fn();
  }
}

export function markClosingRailHistory(): void {
  suppressPopUntil = performance.now() + 500;
}

export function consumeClosingRailHistory(): boolean {
  if (performance.now() <= suppressPopUntil) {
    suppressPopUntil = 0;
    return true;
  }
  return false;
}

export function syncHeaderHeightVar(headerEl?: HTMLElement | null): number {
  if (typeof document === 'undefined') return DEFAULT_HEADER_HEIGHT;
  const el = headerEl ?? (document.querySelector('header') as HTMLElement | null);
  const height = el ? Math.round(el.getBoundingClientRect().height) : DEFAULT_HEADER_HEIGHT;
  const safeHeight = height > 0 ? height : DEFAULT_HEADER_HEIGHT;
  document.documentElement.style.setProperty('--header-h', `${safeHeight}px`);
  return safeHeight;
}

export function getHeaderHeight(): number {
  if (typeof document === 'undefined') return DEFAULT_HEADER_HEIGHT;
  const el = document.querySelector('header') as HTMLElement | null;
  if (el) {
    const measured = Math.round(el.getBoundingClientRect().height);
    if (measured > 0) return measured;
  }
  const cssVal = parseFloat(
    getComputedStyle(document.documentElement).getPropertyValue('--header-h')
  );
  return Number.isFinite(cssVal) && cssVal > 0 ? cssVal : DEFAULT_HEADER_HEIGHT;
}

export function prefersReducedMotionNow(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function resolveTargetElement(targetId: string): HTMLElement | null {
  if (!targetId) return null;
  const cleanId = targetId.replace(/^#/, '');
  return document.getElementById(cleanId);
}

function getExtraTopGap(targetId: string): number {
  // Inner card anchor (#contact-inquiry) gets subtle breathing room below header;
  // full section wrappers (<section id="...">) already carry consistent section top padding.
  return targetId === 'contact-inquiry' ? 16 : 0;
}

export function computeTargetScrollY(targetId: string): number | null {
  const cleanId = targetId.replace(/^#/, '');
  if (cleanId === 'home') return 0;

  const el = resolveTargetElement(cleanId);
  if (!el) return null;

  const headerH = syncHeaderHeightVar();
  const extraGap = getExtraTopGap(cleanId);
  const rawTop = el.getBoundingClientRect().top + window.scrollY - headerH - extraGap;
  const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  return Math.max(0, Math.min(Math.round(rawTop), maxScroll));
}

/**
 * Corrects scroll alignment once if height shifted mid-scroll due to lazy images or webfont swap.
 */
export function alignTargetImmediately(targetId: string): void {
  const cleanId = targetId.replace(/^#/, '');
  const el = resolveTargetElement(cleanId);
  if (!el) return;

  if (cleanId === 'home') {
    if (window.scrollY > 2) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    return;
  }

  const headerH = syncHeaderHeightVar();
  const extraGap = getExtraTopGap(cleanId);
  const desiredScreenTop = headerH + extraGap;
  const currentScreenTop = el.getBoundingClientRect().top;
  const diff = currentScreenTop - desiredScreenTop;

  if (Math.abs(diff) > 2) {
    const corrected = computeTargetScrollY(cleanId);
    if (corrected !== null) {
      window.scrollTo({ top: corrected, behavior: 'auto' });
    }
  }
}

export interface ScrollTargetOptions {
  updateHistory?: boolean;
  replaceHistory?: boolean;
  instant?: boolean;
}

export function scrollToTarget(
  targetId: string,
  options: ScrollTargetOptions = {}
): void {
  if (typeof window === 'undefined') return;
  stopActiveHashWatcher();
  const cleanId = targetId.replace(/^#/, '');
  const { updateHistory = true, replaceHistory = false, instant = false } = options;

  const targetY = computeTargetScrollY(cleanId);
  if (targetY === null) return;

  if (updateHistory) {
    const nextUrl = cleanId === 'home' ? '/' : `/#${cleanId}`;
    if (replaceHistory) {
      window.history.replaceState(null, '', nextUrl);
    } else if (`${window.location.pathname}${window.location.hash}` !== nextUrl) {
      window.history.pushState(null, '', nextUrl);
    }
  }

  // Cancel any pending post-scroll correction listener from a prior click
  const prevCleanup = ACTIVE_SCROLLEND_CLEANUPS.get(window);
  if (prevCleanup) {
    prevCleanup();
    ACTIVE_SCROLLEND_CLEANUPS.delete(window);
  }

  const useInstant = instant || prefersReducedMotionNow();

  if (useInstant || Math.abs(window.scrollY - targetY) <= 1) {
    window.scrollTo({ top: targetY, behavior: 'auto' });
    window.requestAnimationFrame(() => alignTargetImmediately(cleanId));
    return;
  }

  let finished = false;
  let settleTimer = 0;
  let fallbackTimer = 0;

  const cleanup = () => {
    window.removeEventListener('scrollend', onScrollEnd);
    window.removeEventListener('scroll', onScrollTick);
    window.clearTimeout(settleTimer);
    window.clearTimeout(fallbackTimer);
  };

  const finalize = () => {
    if (finished) return;
    finished = true;
    cleanup();
    ACTIVE_SCROLLEND_CLEANUPS.delete(window);
    alignTargetImmediately(cleanId);
  };

  const onScrollEnd = () => {
    finalize();
  };

  const onScrollTick = () => {
    window.clearTimeout(settleTimer);
    settleTimer = window.setTimeout(finalize, 160);
  };

  ACTIVE_SCROLLEND_CLEANUPS.set(window, cleanup);
  window.addEventListener('scrollend', onScrollEnd, { once: true });
  window.addEventListener('scroll', onScrollTick, { passive: true });
  fallbackTimer = window.setTimeout(finalize, 1100);

  window.scrollTo({ top: targetY, behavior: 'smooth' });
}

/**
 * Keeps an initial `#hash` target aligned through late font swaps or image decodes
 * until the user manually scrolls or interacts.
 */
export function watchHashAlignmentUntilUserInput(targetId: string): () => void {
  if (typeof window === 'undefined') return () => {};
  const cleanId = targetId.replace(/^#/, '');
  if (!cleanId) return () => {};

  stopActiveHashWatcher();
  let active = true;

  const realign = () => {
    if (!active) return;
    alignTargetImmediately(cleanId);
  };

  const stop = () => {
    if (!active) return;
    active = false;
    if (activeHashWatchStop === stop) {
      activeHashWatchStop = null;
    }
    cleanup();
  };

  activeHashWatchStop = stop;

  const ro =
    typeof ResizeObserver !== 'undefined' && document.body
      ? new ResizeObserver(() => realign())
      : null;
  if (ro && document.body) ro.observe(document.body);

  const onFontsDone = () => realign();
  document.fonts?.addEventListener?.('loadingdone', onFontsDone);
  void document.fonts?.ready?.then(onFontsDone);

  const onLoad = () => realign();
  window.addEventListener('load', onLoad, { once: true });
  window.addEventListener('scrollend', realign);
  window.addEventListener('wheel', stop, { passive: true, once: true });
  window.addEventListener('touchstart', stop, { passive: true, once: true });
  window.addEventListener('pointerdown', stop, { passive: true, once: true });
  window.addEventListener('keydown', stop, { passive: true, once: true });

  const expireTimer = window.setTimeout(stop, 12_000);

  function cleanup() {
    ro?.disconnect();
    document.fonts?.removeEventListener?.('loadingdone', onFontsDone);
    window.removeEventListener('load', onLoad);
    window.removeEventListener('scrollend', realign);
    window.removeEventListener('wheel', stop);
    window.removeEventListener('touchstart', stop);
    window.removeEventListener('pointerdown', stop);
    window.removeEventListener('keydown', stop);
    window.clearTimeout(expireTimer);
  }

  return stop;
}
