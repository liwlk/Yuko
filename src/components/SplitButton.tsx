import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type FocusEvent,
  type KeyboardEvent,
} from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

export interface NavItem {
  label: string;
  href: string;
  external?: boolean;
}

export type SplitButtonItem = NavItem;

export interface SplitButtonProps {
  mainLabel: string;
  mainHref: string;
  items: SplitButtonItem[];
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

export default function SplitButton({ mainLabel, mainHref, items }: SplitButtonProps) {
  const uid = useId();
  const btnId = `splitMenuBtn-${uid}`;
  const menuId = `splitMenu-${uid}`;

  const [isOpen, setIsOpen] = useState(false);
  const [menuAlign, setMenuAlign] = useState<'left' | 'right'>('left');
  const isCalm = useSyncExternalStore(subscribeCalmMotion, readCalmMotionSnapshot, () => false);
  const prefersReducedMotion = useReducedMotion();

  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const pendingFocusIdxRef = useRef<number | null>(null);

  const closeMenu = useCallback((returnFocus = false) => {
    setIsOpen(false);
    pendingFocusIdxRef.current = null;
    if (returnFocus) {
      triggerRef.current?.focus();
    }
  }, []);

  const openMenu = useCallback((focusIndex: number | null = null) => {
    const container = containerRef.current;
    if (container && typeof window !== 'undefined') {
      const rect = container.getBoundingClientRect();
      const vw = window.innerWidth;
      const estimatedMenuWidth = Math.min(264, vw - 32);
      const fitsLeft = rect.left + estimatedMenuWidth <= vw - 16;
      const fitsRight = rect.right - estimatedMenuWidth >= 16;
      setMenuAlign(!fitsLeft && fitsRight ? 'right' : 'left');
    }
    pendingFocusIdxRef.current = focusIndex;
    setIsOpen(true);
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    if (pendingFocusIdxRef.current !== null && items.length > 0) {
      const targetIdx = Math.max(0, Math.min(items.length - 1, pendingFocusIdxRef.current));
      pendingFocusIdxRef.current = null;
      const rafId = window.requestAnimationFrame(() => {
        itemRefs.current[targetIdx]?.focus();
      });
      return () => window.cancelAnimationFrame(rafId);
    }
    return undefined;
  }, [isOpen, items.length]);

  useEffect(() => {
    if (!isOpen) return;

    const handleOutsideClick = (e: MouseEvent) => {
      const container = containerRef.current;
      if (container && !container.contains(e.target as Node)) {
        closeMenu(false);
      }
    };

    document.addEventListener('click', handleOutsideClick);
    return () => {
      document.removeEventListener('click', handleOutsideClick);
    };
  }, [isOpen, closeMenu]);

  const handleTriggerKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (!items.length) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (isOpen) {
        itemRefs.current[0]?.focus();
      } else {
        openMenu(0);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (isOpen) {
        itemRefs.current[items.length - 1]?.focus();
      } else {
        openMenu(items.length - 1);
      }
    } else if (e.key === 'Home' && isOpen) {
      e.preventDefault();
      itemRefs.current[0]?.focus();
    } else if (e.key === 'End' && isOpen) {
      e.preventDefault();
      itemRefs.current[items.length - 1]?.focus();
    } else if (e.key === 'Escape' && isOpen) {
      e.preventDefault();
      closeMenu(true);
    }
  };

  const handleMenuKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!items.length) return;
    const activeEl = document.activeElement;
    const currentIdx = itemRefs.current.findIndex((el) => el === activeEl);

    if (e.key === 'Escape') {
      e.preventDefault();
      closeMenu(true);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      const nextIdx = currentIdx >= 0 ? (currentIdx + 1) % items.length : 0;
      itemRefs.current[nextIdx]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const prevIdx =
        currentIdx >= 0 ? (currentIdx - 1 + items.length) % items.length : items.length - 1;
      itemRefs.current[prevIdx]?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      itemRefs.current[0]?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      itemRefs.current[items.length - 1]?.focus();
    }
  };

  const handleContainerFocusOut = (e: FocusEvent<HTMLDivElement>) => {
    if (!isOpen) return;
    const next = e.relatedTarget as Node | null;
    if (!next || !containerRef.current?.contains(next)) {
      closeMenu(false);
    }
  };

  const disableSpring = Boolean(prefersReducedMotion) || isCalm;
  const menuTransition = disableSpring
    ? { duration: 0.14 }
    : { type: 'spring' as const, stiffness: 440, damping: 28, mass: 0.85 };

  return (
    <div
      ref={containerRef}
      className="split-btn"
      onBlur={handleContainerFocusOut}
    >
      <a
        href={mainHref}
        target={/^https?:\/\//.test(mainHref) ? '_blank' : undefined}
        rel={/^https?:\/\//.test(mainHref) ? 'noopener noreferrer' : undefined}
        className="btn btn-primary split-btn-main"
      >
        {mainLabel}
      </a>

      <button
        ref={triggerRef}
        id={btnId}
        className="btn btn-primary split-btn-side"
        type="button"
        aria-expanded={isOpen}
        aria-controls={menuId}
        aria-label="Abrir atalhos das subpáginas"
        onClick={(e) => {
          e.stopPropagation();
          if (isOpen) {
            closeMenu(false);
          } else {
            openMenu(null);
          }
        }}
        onKeyDown={handleTriggerKeyDown}
      >
        <motion.svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={menuTransition}
        >
          <polyline points="6 9 12 15 18 9" />
        </motion.svg>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            id={menuId}
            className="split-menu open"
            style={{
              display: 'grid',
              animation: 'none',
              left: menuAlign === 'left' ? 0 : 'auto',
              right: menuAlign === 'right' ? 0 : 'auto',
              transformOrigin: menuAlign === 'left' ? 'top left' : 'top right',
            }}
            initial={disableSpring ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.94 }}
            animate={disableSpring ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={disableSpring ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.96 }}
            transition={menuTransition}
            onKeyDown={handleMenuKeyDown}
          >
            <ul
              aria-labelledby={btnId}
              style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: '4px' }}
            >
              {items.map((item, idx) => (
                <li key={item.href + item.label}>
                  <a
                    ref={(el) => {
                      itemRefs.current[idx] = el;
                    }}
                    href={item.href}
                    target={item.external ? '_blank' : undefined}
                    rel={item.external ? 'noopener noreferrer' : undefined}
                    onClick={() => closeMenu(false)}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
