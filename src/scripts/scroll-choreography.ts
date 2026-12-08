import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const REVEAL_SELECTOR =
  '.section-head, .feature-card, .plan-card, .audience-card, .faq-item, .lab-panel, .m3-card:not([data-glossary-item]):not(#glossaryEmpty), .cta-banner, .control-table, .control-dl';

let pluginRegistered = false;
let listenersBound = false;
let progressTrigger: ScrollTrigger | null = null;
let batchTriggers: ScrollTrigger[] = [];
let scrollFallbackHandler: (() => void) | null = null;
let scrollReconcileHandler: (() => void) | null = null;
let resizeRefreshHandler: (() => void) | null = null;
let hashChangeHandler: (() => void) | null = null;
let popStateHandler: (() => void) | null = null;
let resizeTimer: number | null = null;
let choreographyEpoch = 0;
let lastObservedScrollY = 0;
let pendingRevealTargets = new Set<HTMLElement>();
const animatingRevealTargets = new Set<HTMLElement>();

function ensureScrollTrigger(): boolean {
  if (typeof window === 'undefined') return false;
  if (pluginRegistered) return true;
  try {
    gsap.registerPlugin(ScrollTrigger);
    pluginRegistered = true;
    return true;
  } catch {
    return false;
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

function shouldSimplifyMotion(): boolean {
  return isReducedMotion() || isCalmMotion();
}

function getRevealTargets(): HTMLElement[] {
  if (typeof document === 'undefined') return [];
  return Array.from(document.querySelectorAll<HTMLElement>(REVEAL_SELECTOR)).filter(
    (el) => !el.hidden && !el.hasAttribute('hidden')
  );
}

function getHashTargetElement(hashOverride?: string): HTMLElement | null {
  if (typeof window === 'undefined' || typeof document === 'undefined') return null;
  const rawHash = hashOverride ?? window.location.hash;
  if (!rawHash || rawHash.length <= 1) return null;
  let id = rawHash.startsWith('#') ? rawHash.slice(1) : rawHash;
  try {
    id = decodeURIComponent(id);
  } catch {
    // Keep raw id if URI decoding fails
  }
  return id ? document.getElementById(id) : null;
}

function isHashRelatedOrPreceding(el: HTMLElement, hashTarget: HTMLElement | null): boolean {
  if (!hashTarget) return false;
  if (el === hashTarget || hashTarget.contains(el) || el.contains(hashTarget)) {
    return true;
  }
  return Boolean(el.compareDocumentPosition(hashTarget) & Node.DOCUMENT_POSITION_FOLLOWING);
}

function isScrolledPastElement(el: HTMLElement, viewportHeight: number, isFastJump: boolean): boolean {
  const rect = el.getBoundingClientRect();
  if (rect.bottom <= 0) return true;
  if (rect.top < viewportHeight * 0.55) return true;
  if (isFastJump && rect.top <= viewportHeight) return true;
  return false;
}

function clearInlineRevealStyles(targets: HTMLElement[]): void {
  if (!targets.length) return;
  for (const el of targets) {
    pendingRevealTargets.delete(el);
    animatingRevealTargets.delete(el);
  }
  try {
    gsap.killTweensOf(targets);
  } catch {
    // Safe no-op in headless/JSDOM environments
  }

  const prevTransitions = targets.map((el) => ({
    el,
    value: el.style.getPropertyValue('transition'),
    priority: el.style.getPropertyPriority('transition'),
    hasInlineReveal:
      el.style.getPropertyValue('opacity') !== '' ||
      el.style.getPropertyValue('transform') !== '',
  }));

  let didClear = false;
  for (const entry of prevTransitions) {
    if (!entry.hasInlineReveal) continue;
    entry.el.style.setProperty('transition', 'none', 'important');
    entry.el.style.removeProperty('opacity');
    entry.el.style.removeProperty('transform');
    didClear = true;
  }

  if (didClear) {
    for (const entry of prevTransitions) {
      if (!entry.hasInlineReveal) continue;
      void entry.el.offsetHeight;
    }
    for (const entry of prevTransitions) {
      if (!entry.hasInlineReveal) continue;
      if (entry.value) {
        entry.el.style.setProperty('transition', entry.value, entry.priority);
      } else {
        entry.el.style.removeProperty('transition');
      }
    }
  }
}

function updateScrollProgress(progressOverride?: number): void {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  const bar = document.getElementById('yukoScrollProgress');
  if (!bar) return;

  let progress = progressOverride;
  if (typeof progress !== 'number' || Number.isNaN(progress)) {
    const docEl = document.documentElement;
    const maxScroll = Math.max(0, docEl.scrollHeight - window.innerHeight);
    progress = maxScroll > 0 ? window.scrollY / maxScroll : 0;
  }

  const clamped = Math.max(0, Math.min(1, progress));
  bar.style.transform = `scaleX(${clamped.toFixed(4)})`;
}

function bindGlobalLifecycleListeners(): void {
  if (listenersBound || typeof window === 'undefined' || typeof document === 'undefined') {
    return;
  }
  listenersBound = true;

  document.addEventListener('astro:before-swap', () => {
    destroyChoreography();
  });

  document.addEventListener('astro:page-load', () => {
    initChoreography();
  });

  window.addEventListener('yuko:motion-change', () => {
    initChoreography();
  });

  if (typeof window.matchMedia === 'function') {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleMotionPrefChange = () => {
      initChoreography();
    };
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', handleMotionPrefChange);
    }
  }
}

export function destroyChoreography(): void {
  choreographyEpoch += 1;
  pendingRevealTargets.clear();
  animatingRevealTargets.clear();

  if (typeof window !== 'undefined' && resizeTimer !== null) {
    window.clearTimeout(resizeTimer);
    resizeTimer = null;
  }

  if (progressTrigger) {
    progressTrigger.kill();
    progressTrigger = null;
  }

  if (batchTriggers.length > 0) {
    for (const trigger of batchTriggers) {
      trigger.kill();
    }
    batchTriggers = [];
  }

  if (typeof window !== 'undefined' && scrollFallbackHandler) {
    window.removeEventListener('scroll', scrollFallbackHandler);
    scrollFallbackHandler = null;
  }

  if (typeof window !== 'undefined' && scrollReconcileHandler) {
    window.removeEventListener('scroll', scrollReconcileHandler);
    scrollReconcileHandler = null;
  }

  if (typeof window !== 'undefined' && resizeRefreshHandler) {
    window.removeEventListener('resize', resizeRefreshHandler);
    resizeRefreshHandler = null;
  }

  if (typeof window !== 'undefined' && hashChangeHandler) {
    window.removeEventListener('hashchange', hashChangeHandler);
    hashChangeHandler = null;
  }

  if (typeof window !== 'undefined' && popStateHandler) {
    window.removeEventListener('popstate', popStateHandler);
    popStateHandler = null;
  }

  const targets = getRevealTargets();
  if (targets.length > 0) {
    clearInlineRevealStyles(targets);
  }
}

export function initChoreography(): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return;
  }

  bindGlobalLifecycleListeners();
  destroyChoreography();

  const epochAtInit = choreographyEpoch;
  const simplifyMotion = shouldSimplifyMotion();
  const stReady = simplifyMotion ? false : ensureScrollTrigger();
  lastObservedScrollY = window.scrollY;

  updateScrollProgress();

  const attachScrollFallback = () => {
    if (scrollFallbackHandler) return;
    scrollFallbackHandler = () => {
      updateScrollProgress();
    };
    window.addEventListener('scroll', scrollFallbackHandler, { passive: true });
  };

  if (stReady) {
    try {
      progressTrigger = ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate: (self) => {
          updateScrollProgress(self.progress);
        },
      });
    } catch {
      progressTrigger = null;
      attachScrollFallback();
    }
  } else {
    attachScrollFallback();
  }

  const reconcileScrolledPastTargets = (isFastJump: boolean) => {
    if (epochAtInit !== choreographyEpoch) return;
    if (pendingRevealTargets.size === 0 && animatingRevealTargets.size === 0) return;

    const vh = window.innerHeight;
    const hashTarget = getHashTargetElement();
    const toCompleteImmediately: HTMLElement[] = [];

    for (const el of pendingRevealTargets) {
      if (!el.isConnected) {
        pendingRevealTargets.delete(el);
        continue;
      }
      if (isScrolledPastElement(el, vh, isFastJump) || isHashRelatedOrPreceding(el, hashTarget)) {
        toCompleteImmediately.push(el);
      }
    }

    for (const el of animatingRevealTargets) {
      if (!el.isConnected) {
        animatingRevealTargets.delete(el);
        continue;
      }
      if (isScrolledPastElement(el, vh, isFastJump) || isHashRelatedOrPreceding(el, hashTarget)) {
        toCompleteImmediately.push(el);
      }
    }

    if (toCompleteImmediately.length > 0) {
      clearInlineRevealStyles(toCompleteImmediately);
    }
  };

  const revealPendingInFoldAndRefresh = (immediate = false) => {
    if (epochAtInit !== choreographyEpoch) return;
    updateScrollProgress();

    if (immediate) {
      reconcileScrolledPastTargets(true);
    }

    if (pendingRevealTargets.size > 0) {
      const vh = window.innerHeight;
      const threshold = vh * 0.92;
      const hashTarget = getHashTargetElement();
      const nowImmediate: HTMLElement[] = [];
      const nowAnimate: HTMLElement[] = [];

      for (const el of pendingRevealTargets) {
        if (!el.isConnected) {
          pendingRevealTargets.delete(el);
          continue;
        }
        const rect = el.getBoundingClientRect();
        const isInOrPrecedingTarget =
          rect.top <= threshold || isHashRelatedOrPreceding(el, hashTarget);

        if (shouldSimplifyMotion()) {
          pendingRevealTargets.delete(el);
          nowImmediate.push(el);
        } else if (isInOrPrecedingTarget) {
          pendingRevealTargets.delete(el);
          if (
            immediate ||
            isScrolledPastElement(el, vh, false) ||
            isHashRelatedOrPreceding(el, hashTarget)
          ) {
            nowImmediate.push(el);
          } else {
            nowAnimate.push(el);
          }
        }
      }

      if (nowImmediate.length > 0) {
        clearInlineRevealStyles(nowImmediate);
      }

      if (nowAnimate.length > 0) {
        for (const el of nowAnimate) {
          animatingRevealTargets.add(el);
        }
        try {
          gsap.to(nowAnimate, {
            opacity: 1,
            y: 0,
            duration: 0.48,
            stagger: 0.06,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
            overwrite: 'auto',
            onComplete: () => {
              for (const el of nowAnimate) {
                animatingRevealTargets.delete(el);
              }
            },
          });
        } catch {
          clearInlineRevealStyles(nowAnimate);
        }
      }
    }

    if (stReady) {
      try {
        ScrollTrigger.refresh();
      } catch {
        // Safe no-op in headless/JSDOM environments
      }
    }
  };

  scrollReconcileHandler = () => {
    const currentY = window.scrollY;
    const delta = Math.abs(currentY - lastObservedScrollY);
    lastObservedScrollY = currentY;
    const isFastJump = delta > window.innerHeight * 0.4;
    reconcileScrolledPastTargets(isFastJump);
  };
  window.addEventListener('scroll', scrollReconcileHandler, { passive: true });

  resizeRefreshHandler = () => {
    if (resizeTimer !== null) {
      window.clearTimeout(resizeTimer);
    }
    resizeTimer = window.setTimeout(() => {
      resizeTimer = null;
      revealPendingInFoldAndRefresh();
    }, 150);
  };
  window.addEventListener('resize', resizeRefreshHandler, { passive: true });

  hashChangeHandler = () => {
    revealPendingInFoldAndRefresh(true);
  };
  window.addEventListener('hashchange', hashChangeHandler);

  popStateHandler = () => {
    queueMicrotask(() => {
      revealPendingInFoldAndRefresh(true);
    });
  };
  window.addEventListener('popstate', popStateHandler);

  if (document.fonts && typeof document.fonts.ready?.then === 'function') {
    document.fonts.ready
      .then(() => {
        revealPendingInFoldAndRefresh();
      })
      .catch(() => {
        // Safe no-op
      });
  }

  const targets = getRevealTargets();
  if (!targets.length) return;

  if (simplifyMotion) {
    clearInlineRevealStyles(targets);
    return;
  }

  // Clear prior inline styles before measuring viewport positions so repeated calls stay accurate
  clearInlineRevealStyles(targets);

  const hashTarget = getHashTargetElement();
  const foldThreshold = window.innerHeight * 0.92;
  const aboveOrInFold: HTMLElement[] = [];
  const belowFold: HTMLElement[] = [];

  for (const el of targets) {
    const rect = el.getBoundingClientRect();
    if (rect.top > foldThreshold && !isHashRelatedOrPreceding(el, hashTarget)) {
      belowFold.push(el);
    } else {
      aboveOrInFold.push(el);
    }
  }

  // Guarantee elements above or already inside the fold never stay hidden
  clearInlineRevealStyles(aboveOrInFold);

  if (!belowFold.length || !stReady) {
    return;
  }

  pendingRevealTargets = new Set(belowFold);

  try {
    gsap.set(belowFold, { opacity: 0, y: 16 });
    const created = ScrollTrigger.batch(belowFold, {
      start: 'top 92%',
      once: true,
      onEnter: (batch) => {
        const currentHashTarget = getHashTargetElement();
        const vh = window.innerHeight;
        const toReveal = (batch as HTMLElement[]).filter((el) => pendingRevealTargets.has(el));
        if (!toReveal.length) return;

        const immediateReveal: HTMLElement[] = [];
        const animateReveal: HTMLElement[] = [];

        for (const el of toReveal) {
          pendingRevealTargets.delete(el);
          if (
            shouldSimplifyMotion() ||
            isScrolledPastElement(el, vh, false) ||
            isHashRelatedOrPreceding(el, currentHashTarget)
          ) {
            immediateReveal.push(el);
          } else {
            animateReveal.push(el);
          }
        }

        if (immediateReveal.length > 0) {
          clearInlineRevealStyles(immediateReveal);
        }

        if (animateReveal.length > 0) {
          for (const el of animateReveal) {
            animatingRevealTargets.add(el);
          }
          gsap.to(animateReveal, {
            opacity: 1,
            y: 0,
            duration: 0.48,
            stagger: 0.06,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
            overwrite: 'auto',
            onComplete: () => {
              for (const el of animateReveal) {
                animatingRevealTargets.delete(el);
              }
            },
          });
        }
      },
    });
    batchTriggers = Array.isArray(created) ? created : [];
    ScrollTrigger.refresh();
  } catch {
    pendingRevealTargets.clear();
    animatingRevealTargets.clear();
    clearInlineRevealStyles(belowFold);
  }
}
