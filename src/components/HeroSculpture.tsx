import { useCallback, useEffect, useRef, useSyncExternalStore } from 'react';
import {
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useSpring,
} from 'motion/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { YUKO_FAVICON_PATH } from '../scripts/theme-favicon';

const HERO_SPRING = { stiffness: 180, damping: 24, mass: 0.6 };

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function readCalmMotionSnapshot(): boolean {
  if (typeof document === 'undefined') return false;
  return document.documentElement.getAttribute('data-motion') === 'calm';
}

function subscribeCalmMotion(onStoreChange: () => void): () => void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return () => {};
  }
  window.addEventListener('yuko:motion-change', onStoreChange);
  document.addEventListener('astro:after-swap', onStoreChange);
  return () => {
    window.removeEventListener('yuko:motion-change', onStoreChange);
    document.removeEventListener('astro:after-swap', onStoreChange);
  };
}

export default function HeroSculpture() {
  const cardRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const isCalm = useSyncExternalStore(subscribeCalmMotion, readCalmMotionSnapshot, () => false);
  const disableMotion = Boolean(prefersReducedMotion) || isCalm;

  const rawMx = useMotionValue(0);
  const rawMy = useMotionValue(0);
  const rawScroll = useMotionValue(0);

  const smoothMx = useSpring(rawMx, HERO_SPRING);
  const smoothMy = useSpring(rawMy, HERO_SPRING);
  const smoothScroll = useSpring(rawScroll, HERO_SPRING);

  const writeCssVar = useCallback((name: string, value: number) => {
    const card = cardRef.current;
    if (!card) return;
    card.style.setProperty(name, value.toFixed(4));
  }, []);

  useMotionValueEvent(smoothMx, 'change', (v) => {
    if (!disableMotion) {
      writeCssVar('--hero-mx', v);
    }
  });

  useMotionValueEvent(smoothMy, 'change', (v) => {
    if (!disableMotion) {
      writeCssVar('--hero-my', v);
    }
  });

  useMotionValueEvent(smoothScroll, 'change', (v) => {
    if (!disableMotion) {
      writeCssVar('--hero-scroll', v);
    }
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;

    const resetAllVars = () => {
      rawMx.set(0);
      rawMy.set(0);
      rawScroll.set(0);
      writeCssVar('--hero-mx', 0);
      writeCssVar('--hero-my', 0);
      writeCssVar('--hero-scroll', 0);
    };

    if (disableMotion) {
      resetAllVars();
      return;
    }

    const cardEl = cardRef.current;
    const heroEl = cardEl?.closest<HTMLElement>('.hero') ?? null;
    const triggerEl = heroEl ?? cardEl;

    let stInstance: ScrollTrigger | null = null;
    let usingNativeScrollFallback = false;

    const handleResetPointer = () => {
      rawMx.set(0);
      rawMy.set(0);
    };

    const handleNativeScroll = () => {
      if (!triggerEl) return;
      const rect = triggerEl.getBoundingClientRect();
      const progress = clamp(window.scrollY / Math.max(1, rect.height), 0, 1);
      rawScroll.set(progress);
    };

    if (triggerEl) {
      try {
        gsap.registerPlugin(ScrollTrigger);
        stInstance = ScrollTrigger.create({
          trigger: triggerEl,
          start: 'top top',
          end: 'bottom top',
          onUpdate: (self) => {
            rawScroll.set(clamp(self.progress, 0, 1));
          },
        });
        ScrollTrigger.refresh();
      } catch {
        usingNativeScrollFallback = true;
        window.addEventListener('scroll', handleNativeScroll, { passive: true });
        handleNativeScroll();
      }
    }

    const handleCardPointerMove = (e: globalThis.PointerEvent) => {
      if (e.pointerType === 'touch' || !cardEl) return;
      const rect = cardEl.getBoundingClientRect();
      const mx = clamp(((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1, -1, 1);
      const my = clamp(((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1, -1, 1);
      rawMx.set(mx);
      rawMy.set(my);
    };

    const handleCardPointerLeave = (e: globalThis.PointerEvent) => {
      if (heroEl && e.relatedTarget instanceof Node && heroEl.contains(e.relatedTarget)) {
        return;
      }
      handleResetPointer();
    };

    const handleHeroPointerMove = (e: globalThis.PointerEvent) => {
      if (e.pointerType === 'touch' || !heroEl) return;
      if (cardEl && e.target instanceof Node && cardEl.contains(e.target)) return;
      const rect = heroEl.getBoundingClientRect();
      const mx = clamp(((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1, -1, 1);
      const my = clamp(((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1, -1, 1);
      rawMx.set(mx);
      rawMy.set(my);
    };

    if (cardEl) {
      cardEl.addEventListener('pointermove', handleCardPointerMove, { passive: true });
      cardEl.addEventListener('pointerleave', handleCardPointerLeave);
      cardEl.addEventListener('pointercancel', handleResetPointer);
    }

    if (heroEl && heroEl !== cardEl) {
      heroEl.addEventListener('pointermove', handleHeroPointerMove, { passive: true });
      heroEl.addEventListener('pointerleave', handleResetPointer);
      heroEl.addEventListener('pointercancel', handleResetPointer);
    }

    window.addEventListener('blur', handleResetPointer);

    return () => {
      stInstance?.kill();
      if (cardEl) {
        cardEl.removeEventListener('pointermove', handleCardPointerMove);
        cardEl.removeEventListener('pointerleave', handleCardPointerLeave);
        cardEl.removeEventListener('pointercancel', handleResetPointer);
      }
      if (heroEl && heroEl !== cardEl) {
        heroEl.removeEventListener('pointermove', handleHeroPointerMove);
        heroEl.removeEventListener('pointerleave', handleResetPointer);
        heroEl.removeEventListener('pointercancel', handleResetPointer);
      }
      if (usingNativeScrollFallback) {
        window.removeEventListener('scroll', handleNativeScroll);
      }
      window.removeEventListener('blur', handleResetPointer);
    };
  }, [disableMotion, rawMx, rawMy, rawScroll, writeCssVar]);

  return (
    <div ref={cardRef} className="hero-art-card">
      <figure className="hero-art-frame">
        <svg
          viewBox="0 0 560 420"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label="Diagrama da parceria assistida na Yuko: emblema de quatro pétalas conectando Executor, 2+ Revisores e Repositório & Suporte"
        >
          <defs>
            <linearGradient
              id="heroBgGrad"
              x1="0"
              y1="0"
              x2="560"
              y2="420"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="var(--md-surface-container-low)" />
              <stop offset="100%" stopColor="var(--md-surface-container)" />
            </linearGradient>
          </defs>

          <rect width="560" height="420" fill="url(#heroBgGrad)" />

          {/* Arcos arquitetônicos sutis */}
          <path
            className="hero-arch-left"
            d="M36 420V196C36 138 83 91 141 91C199 91 246 138 246 196V420H36Z"
            fill="var(--md-surface-container-highest)"
            opacity="0.52"
          />
          <path
            className="hero-arch-right"
            d="M314 420V152C314 98 358 54 412 54C466 54 510 98 510 152V420H314Z"
            fill="var(--md-secondary-container)"
            opacity="0.48"
          />

          {/* Órbita estática externa */}
          <circle
            cx="280"
            cy="186"
            r="126"
            stroke="var(--md-outline-variant)"
            strokeWidth="1"
            strokeDasharray="4 8"
            opacity="0.72"
          />

          {/* Conexões arquitetônicas estáticas entre núcleo e nós */}
          <g stroke="var(--md-outline)" strokeWidth="2" strokeLinecap="round" fill="none">
            <path d="M192 116C222 116 226 186 228 186" />
            <path d="M368 102C338 102 334 186 332 186" />
            <path d="M280 238V296" />
          </g>
          <g fill="var(--md-primary)">
            <circle cx="192" cy="116" r="3.5" />
            <circle cx="368" cy="102" r="3.5" />
            <circle cx="280" cy="296" r="3.5" />
          </g>

          {/* Emblema central de 4 pétalas da Yuko */}
          <g transform="translate(280 186)">
            <g className="hero-emblem-hub">
              <circle
                cx="0"
                cy="0"
                r="52"
                fill="var(--md-surface-container-lowest)"
                stroke="var(--md-outline-ui)"
                strokeWidth="1.5"
              />
              <circle cx="0" cy="0" r="38" fill="var(--md-primary-container)" />
              <g transform="scale(1.12) translate(-32 -32)">
                <path d={YUKO_FAVICON_PATH} fill="var(--md-on-primary-container)" />
              </g>
            </g>
          </g>

          {/* Nó 1: Executor */}
          <g transform="translate(24 72)">
            <g className="hero-node-executor">
              <rect
                width="168"
                height="88"
                rx="18"
                fill="var(--md-surface-container-lowest)"
                stroke="var(--md-outline-ui)"
                strokeWidth="1.5"
              />
              <rect
                x="14"
                y="13"
                width="40"
                height="20"
                rx="10"
                fill="var(--md-primary-container)"
              />
              <text
                x="34"
                y="27"
                textAnchor="middle"
                fill="var(--md-on-primary-container)"
                fontFamily="var(--font-mono)"
                fontSize="12"
                fontWeight="700"
              >
                01
              </text>
              <circle cx="146" cy="23" r="4.5" fill="var(--md-primary)" />
              <text
                x="14"
                y="54"
                fill="var(--md-on-surface)"
                fontFamily="var(--font-body)"
                fontSize="16"
                fontWeight="700"
              >
                Executor
              </text>
              <text
                x="14"
                y="73"
                fill="var(--md-on-surface-variant)"
                fontFamily="var(--font-body)"
                fontSize="12.5"
                fontWeight="500"
              >
                Escopo no repositório
              </text>
            </g>
          </g>

          {/* Nó 2: 2+ Revisores */}
          <g transform="translate(368 58)">
            <g className="hero-node-reviewers">
              <rect
                width="168"
                height="88"
                rx="18"
                fill="var(--md-tertiary-container)"
                stroke="var(--md-outline-ui)"
                strokeWidth="1.5"
              />
              <circle cx="26" cy="23" r="9.5" fill="var(--md-tertiary)" />
              <circle
                cx="41"
                cy="23"
                r="9.5"
                fill="var(--md-primary)"
                stroke="var(--md-tertiary-container)"
                strokeWidth="2"
              />
              <text
                x="58"
                y="27"
                fill="var(--md-on-tertiary-container)"
                fontFamily="var(--font-mono)"
                fontSize="12"
                fontWeight="700"
              >
                PARES
              </text>
              <text
                x="14"
                y="54"
                fill="var(--md-on-tertiary-container)"
                fontFamily="var(--font-body)"
                fontSize="16"
                fontWeight="700"
              >
                2+ Revisores
              </text>
              <text
                x="14"
                y="73"
                fill="var(--md-on-tertiary-container)"
                fontFamily="var(--font-body)"
                fontSize="12.5"
                fontWeight="500"
                opacity="0.9"
              >
                Parecer e staging
              </text>
            </g>
          </g>

          {/* Nó 3: Repositório & Suporte */}
          <g transform="translate(130 296)">
            <g className="hero-node-support">
              <rect
                width="300"
                height="82"
                rx="22"
                fill="var(--md-secondary-container)"
                stroke="var(--md-outline-ui)"
                strokeWidth="1.5"
              />
              <circle cx="34" cy="41" r="16" fill="var(--md-primary)" />
              <path
                d="M27 41L32 46L41 36"
                stroke="var(--md-on-primary)"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <text
                x="62"
                y="36"
                fill="var(--md-on-secondary-container)"
                fontFamily="var(--font-body)"
                fontSize="16"
                fontWeight="700"
              >
                Repositório &amp; Suporte
              </text>
              <text
                x="62"
                y="57"
                fill="var(--md-on-secondary-container)"
                fontFamily="var(--font-body)"
                fontSize="12.5"
                fontWeight="500"
                opacity="0.9"
              >
                Histórico central e troca assistida
              </text>
            </g>
          </g>
        </svg>
      </figure>
      <div className="hero-art-caption">
        <span>Parceria assistida · Executor, 2+ revisores e suporte</span>
        <a href="/extensoes/" className="studio-badge">
          Yuko Dev &amp; Make
        </a>
      </div>
    </div>
  );
}
