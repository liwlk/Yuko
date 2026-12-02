import Lenis, { type ScrollToOptions } from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

interface AstroBeforeSwapEvent extends Event {
  navigationType?: string;
  to?: URL;
}

let lenisInstance: Lenis | null = null;
let tickerCallback: ((time: number) => void) | null = null;
let pluginRegistered = false;
let listenersBound = false;
let pendingSwapHash: string | null = null;

function resolveHashTarget(hash: string): HTMLElement | null {
  if (typeof document === 'undefined' || !hash || hash.length <= 1) return null;
  let id = hash.startsWith('#') ? hash.slice(1) : hash;
  try {
    id = decodeURIComponent(id);
  } catch {
    // Keep raw id if URI decoding fails
  }
  return id ? document.getElementById(id) : null;
}

function ensureScrolledToHash(hash: string): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const target = resolveHashTarget(hash);
  if (!target) return;
  const rect = target.getBoundingClientRect();
  const scrollMarginTop = Number.parseFloat(window.getComputedStyle(target).scrollMarginTop) || 0;
  const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  const atBottom = window.scrollY >= maxScroll - 2;
  const needsScrollDown = rect.top > scrollMarginTop + 4 && !atBottom;
  const needsScrollUp = rect.top < -4 && window.scrollY > 0;
  if (needsScrollDown || needsScrollUp) {
    const targetY = Math.max(0, window.scrollY + rect.top - scrollMarginTop);
    window.scrollTo({ top: Math.min(maxScroll, targetY), behavior: 'auto' });
  }
}

function syncLenisToNativeScroll(): void {
  if (!lenisInstance) return;
  if (!lenisInstance.isStopped) {
    lenisInstance.stop();
    lenisInstance.start();
  }
  lenisInstance.resize();
}

function ensureScrollTrigger(): void {
  if (!pluginRegistered && typeof window !== 'undefined') {
    try {
      gsap.registerPlugin(ScrollTrigger);
      pluginRegistered = true;
    } catch {
      // Safe no-op in headless/JSDOM if plugin registration fails
    }
  }
}

function isReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function isCalmMotion(): boolean {
  if (typeof document === 'undefined') return false;
  return document.documentElement.getAttribute('data-motion') === 'calm';
}

function shouldDisableSmoothScroll(): boolean {
  return isReducedMotion() || isCalmMotion();
}

export function destroyLenis(): void {
  const hadActiveLenis = Boolean(lenisInstance || tickerCallback);

  if (tickerCallback) {
    gsap.ticker.remove(tickerCallback);
    tickerCallback = null;
  }

  if (lenisInstance) {
    lenisInstance.destroy();
    lenisInstance = null;
  }

  if (hadActiveLenis) {
    gsap.ticker.lagSmoothing(500, 33);
  }
}

export function getLenis(): Lenis | null {
  return lenisInstance;
}

function bindGlobalLifecycleListeners(): void {
  if (listenersBound || typeof window === 'undefined' || typeof document === 'undefined') {
    return;
  }
  listenersBound = true;

  document.addEventListener('astro:before-swap', (ev) => {
    const swapEv = ev as AstroBeforeSwapEvent;
    pendingSwapHash =
      swapEv.navigationType !== 'traverse' && swapEv.to?.hash ? swapEv.to.hash : null;
    destroyLenis();
  });

  document.addEventListener('astro:after-swap', () => {
    const hash = pendingSwapHash;
    pendingSwapHash = null;
    if (hash) {
      ensureScrolledToHash(hash);
    }
  });

  document.addEventListener('astro:page-load', () => {
    initLenis();
  });

  document.addEventListener(
    'click',
    (ev) => {
      if (
        ev.defaultPrevented ||
        ev.button !== 0 ||
        ev.metaKey ||
        ev.ctrlKey ||
        ev.shiftKey ||
        ev.altKey
      ) {
        return;
      }
      const target = ev.target instanceof Element ? ev.target : null;
      const anchor = target?.closest('a[href]');
      if (!(anchor instanceof HTMLAnchorElement)) return;
      if (anchor.target && anchor.target !== '_self') return;
      if (anchor.hasAttribute('download') || anchor.hasAttribute('data-astro-reload')) return;
      let url: URL;
      try {
        url = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }
      if (
        url.origin === window.location.origin &&
        url.pathname === window.location.pathname &&
        url.hash
      ) {
        syncLenisToNativeScroll();
        queueMicrotask(() => {
          syncLenisToNativeScroll();
        });
      }
    },
    { capture: true }
  );

  window.addEventListener('hashchange', () => {
    syncLenisToNativeScroll();
  });

  window.addEventListener('popstate', () => {
    queueMicrotask(() => {
      syncLenisToNativeScroll();
    });
  });

  window.addEventListener('yuko:motion-change', () => {
    initLenis();
  });

  if (typeof window.matchMedia === 'function') {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    mq.addEventListener?.('change', () => {
      initLenis();
    });
  }
}

export function initLenis(): Lenis | null {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return null;
  }

  ensureScrollTrigger();
  bindGlobalLifecycleListeners();
  destroyLenis();

  if (shouldDisableSmoothScroll()) {
    return null;
  }

  const lenis = new Lenis({
    duration: 1.15,
    easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    autoRaf: false,
    stopInertiaOnNavigate: true,
    respectReducedMotion: true,
  });

  lenis.on('scroll', () => {
    ScrollTrigger.update();
  });

  tickerCallback = (time: number) => {
    lenis.raf(time * 1000);
  };

  gsap.ticker.add(tickerCallback);
  gsap.ticker.lagSmoothing(0);

  lenisInstance = lenis;
  return lenis;
}

export function scrollToTarget(
  elOrY: number | string | HTMLElement,
  options?: ScrollToOptions
): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return;
  }

  const immediate = Boolean(options?.immediate || shouldDisableSmoothScroll());

  if (lenisInstance && !shouldDisableSmoothScroll()) {
    lenisInstance.scrollTo(elOrY, {
      ...options,
      immediate,
    });
    return;
  }

  const behavior: ScrollBehavior = immediate ? 'auto' : 'smooth';
  const offset = options?.offset ?? 0;

  if (typeof elOrY === 'number') {
    window.scrollTo({
      top: Math.max(0, elOrY + offset),
      behavior,
    });
    return;
  }

  const targetEl =
    typeof elOrY === 'string' ? document.querySelector<HTMLElement>(elOrY) : elOrY;

  if (!targetEl) return;

  if (offset !== 0) {
    const top = targetEl.getBoundingClientRect().top + window.scrollY + offset;
    window.scrollTo({
      top: Math.max(0, top),
      behavior,
    });
    return;
  }

  targetEl.scrollIntoView({ behavior, block: 'start' });
}
