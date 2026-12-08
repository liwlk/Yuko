import { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react';
import {
  ALLOWED_MODES,
  ALLOWED_MOTIONS,
  ALLOWED_SEEDS,
  DEFAULT_MODE,
  DEFAULT_MOTION,
  DEFAULT_SEED,
  type ModeId,
  type MotionMode,
  type SeedId,
} from '../data/core';
import { syncFavicon, syncThemeMeta } from '../scripts/theme-favicon';

export type { ModeId, MotionMode, SeedId };

export interface ThemeSeedOption {
  id: SeedId;
  label: string;
  swatch: string;
}

export interface ThemeControlsProps {
  seeds: ThemeSeedOption[];
}

const ALLOWED_SEED_SET = new Set<string>(ALLOWED_SEEDS);
const ALLOWED_MODE_SET = new Set<string>(ALLOWED_MODES);
const ALLOWED_MOTION_SET = new Set<string>(ALLOWED_MOTIONS);
const SERVER_SNAPSHOT = '__server__';

const storeListeners = new Set<() => void>();

function notifyPrefsChange(): void {
  for (const listener of storeListeners) {
    listener();
  }
}

function isSeedId(val: string | null): val is SeedId {
  return val !== null && ALLOWED_SEED_SET.has(val);
}

function isModeId(val: string | null): val is ModeId {
  return val !== null && ALLOWED_MODE_SET.has(val);
}

function isMotionMode(val: string | null): val is MotionMode {
  return val !== null && ALLOWED_MOTION_SET.has(val);
}

function getSystemMode(): ModeId {
  if (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  ) {
    return 'dark';
  }
  return DEFAULT_MODE;
}

function safeGetStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSetStorage(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota or privacy mode errors
  }
}

function dispatchToast(detail: string): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<string>('yuko:toast', { detail }));
}

function dispatchMotionChange(detail: MotionMode): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<MotionMode>('yuko:motion-change', { detail }));
}

let themeSwitchRaf = 0;

function runAtomicThemeSwitch(applyChange: () => void): void {
  if (typeof document === 'undefined') {
    applyChange();
    return;
  }
  const root = document.documentElement;
  if (themeSwitchRaf && typeof window !== 'undefined') {
    window.cancelAnimationFrame(themeSwitchRaf);
    themeSwitchRaf = 0;
  }
  root.setAttribute('data-theme-switching', 'true');
  applyChange();
  void root.offsetHeight;
  if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
    themeSwitchRaf = window.requestAnimationFrame(() => {
      themeSwitchRaf = window.requestAnimationFrame(() => {
        themeSwitchRaf = 0;
        root.removeAttribute('data-theme-switching');
      });
    });
  } else {
    root.removeAttribute('data-theme-switching');
  }
}

function readPrefsSnapshot(): string {
  if (typeof document === 'undefined') return SERVER_SNAPSHOT;
  const root = document.documentElement;

  const storedSeed = safeGetStorage('yuko_seed');
  const storedMode = safeGetStorage('yuko_mode');
  const storedMotion = safeGetStorage('yuko_motion');

  const attrSeed = root.getAttribute('data-seed');
  const attrMode = root.getAttribute('data-mode');
  const attrMotion = root.getAttribute('data-motion');

  const resolvedSeed: SeedId =
    storedSeed !== null
      ? isSeedId(storedSeed)
        ? storedSeed
        : DEFAULT_SEED
      : isSeedId(attrSeed)
        ? attrSeed
        : DEFAULT_SEED;

  const resolvedMode: ModeId =
    storedMode !== null
      ? isModeId(storedMode)
        ? storedMode
        : DEFAULT_MODE
      : isModeId(attrMode)
        ? attrMode
        : getSystemMode();

  const resolvedMotion: MotionMode =
    storedMotion !== null
      ? isMotionMode(storedMotion)
        ? storedMotion
        : DEFAULT_MOTION
      : isMotionMode(attrMotion)
        ? attrMotion
        : DEFAULT_MOTION;

  return `${resolvedSeed}|${resolvedMode}|${resolvedMotion}`;
}

function subscribePrefs(onStoreChange: () => void): () => void {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    return () => {};
  }

  storeListeners.add(onStoreChange);

  const handleStorage = (ev: StorageEvent) => {
    if (
      ev.key === null ||
      ev.key === 'yuko_seed' ||
      ev.key === 'yuko_mode' ||
      ev.key === 'yuko_motion'
    ) {
      onStoreChange();
    }
  };

  document.addEventListener('astro:after-swap', onStoreChange);
  window.addEventListener('storage', handleStorage);

  let mediaQuery: MediaQueryList | null = null;
  if (typeof window.matchMedia === 'function') {
    mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', onStoreChange);
    }
  }

  return () => {
    storeListeners.delete(onStoreChange);
    document.removeEventListener('astro:after-swap', onStoreChange);
    window.removeEventListener('storage', handleStorage);
    if (mediaQuery && typeof mediaQuery.removeEventListener === 'function') {
      mediaQuery.removeEventListener('change', onStoreChange);
    }
  };
}

function parseSnapshot(snapshot: string): {
  seed: SeedId;
  mode: ModeId;
  motionMode: MotionMode;
} {
  const parts = snapshot.split('|');
  const rawSeed = parts[0] ?? null;
  const rawMode = parts[1] ?? null;
  const rawMotion = parts[2] ?? null;
  return {
    seed: isSeedId(rawSeed) ? rawSeed : DEFAULT_SEED,
    mode: isModeId(rawMode) ? rawMode : DEFAULT_MODE,
    motionMode: isMotionMode(rawMotion) ? rawMotion : DEFAULT_MOTION,
  };
}

export default function ThemeControls({ seeds }: ThemeControlsProps) {
  const prefsSnapshot = useSyncExternalStore(
    subscribePrefs,
    readPrefsSnapshot,
    () => SERVER_SNAPSHOT
  );
  const { seed, mode, motionMode } = parseSnapshot(prefsSnapshot);

  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverId = useId();

  useEffect(() => {
    if (typeof document === 'undefined' || prefsSnapshot === SERVER_SNAPSHOT) return;
    const root = document.documentElement;
    const needsSeedOrModeChange =
      root.getAttribute('data-seed') !== seed || root.getAttribute('data-mode') !== mode;
    const applyRootAttrs = () => {
      if (root.getAttribute('data-seed') !== seed) {
        root.setAttribute('data-seed', seed);
      }
      if (root.getAttribute('data-mode') !== mode) {
        root.setAttribute('data-mode', mode);
      }
      if (root.getAttribute('data-motion') !== motionMode) {
        root.setAttribute('data-motion', motionMode);
      }
    };
    if (needsSeedOrModeChange) {
      runAtomicThemeSwitch(applyRootAttrs);
    } else {
      applyRootAttrs();
    }
    syncFavicon(seed, mode);
    syncThemeMeta(seed, mode);
  }, [prefsSnapshot, seed, mode, motionMode]);

  useEffect(() => {
    if (!isOpen || typeof document === 'undefined') return;

    const handleKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        ev.preventDefault();
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    const handlePointerDown = (ev: PointerEvent) => {
      if (
        containerRef.current &&
        ev.target instanceof Node &&
        !containerRef.current.contains(ev.target)
      ) {
        setIsOpen(false);
      }
    };

    const handleBeforeSwap = () => {
      setIsOpen(false);
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('astro:before-swap', handleBeforeSwap);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('astro:before-swap', handleBeforeSwap);
    };
  }, [isOpen]);

  const handleSelectSeed = (nextSeed: SeedId, label: string) => {
    if (typeof document === 'undefined') return;
    const prev = seed;
    runAtomicThemeSwitch(() => {
      document.documentElement.setAttribute('data-seed', nextSeed);
      safeSetStorage('yuko_seed', nextSeed);
      syncFavicon(nextSeed, mode);
      syncThemeMeta(nextSeed, mode);
      notifyPrefsChange();
      if (prev !== nextSeed) {
        dispatchToast(`Tema: ${label}`);
      }
    });
  };

  const handleSelectMode = (nextMode: ModeId) => {
    if (typeof document === 'undefined') return;
    const prev = mode;
    runAtomicThemeSwitch(() => {
      document.documentElement.setAttribute('data-mode', nextMode);
      safeSetStorage('yuko_mode', nextMode);
      syncFavicon(seed, nextMode);
      syncThemeMeta(seed, nextMode);
      notifyPrefsChange();
      if (prev !== nextMode) {
        dispatchToast(nextMode === 'dark' ? 'Modo Escuro ativado' : 'Modo Claro ativado');
      }
    });
  };

  const handleSelectMotion = (nextMotion: MotionMode) => {
    if (typeof document === 'undefined') return;
    const prev = motionMode;
    document.documentElement.setAttribute('data-motion', nextMotion);
    safeSetStorage('yuko_motion', nextMotion);
    notifyPrefsChange();
    if (prev !== nextMotion) {
      dispatchMotionChange(nextMotion);
      dispatchToast(
        nextMotion === 'expressive' ? 'Animações: Expressivas' : 'Animações: Suaves'
      );
    }
  };

  const handleContainerBlur = (ev: React.FocusEvent<HTMLDivElement>) => {
    if (
      isOpen &&
      ev.relatedTarget instanceof Node &&
      !containerRef.current?.contains(ev.relatedTarget)
    ) {
      setIsOpen(false);
    }
  };

  return (
    <div
      ref={containerRef}
      className="appearance-control"
      onBlur={handleContainerBlur}
    >
      <button
        ref={triggerRef}
        id="appearanceToggleBtn"
        type="button"
        className="appearance-trigger"
        aria-label="Aparência"
        title="Aparência"
        aria-expanded={isOpen}
        aria-controls={popoverId}
        aria-haspopup="dialog"
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" />
          <circle cx="17.5" cy="10.5" r=".5" fill="currentColor" />
          <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" />
          <circle cx="6.5" cy="12.5" r=".5" fill="currentColor" />
          <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z" />
        </svg>
        <span className="appearance-trigger-dot" aria-hidden="true" />
      </button>

      {isOpen && (
        <div
          id={popoverId}
          role="dialog"
          aria-modal="false"
          aria-label="Configurações de aparência"
          className="appearance-popover"
        >
          <div className="appearance-section">
            <div id={`${popoverId}-palette`} className="appearance-section-label">
              Paleta de cores
            </div>
            <div
              className="appearance-seed-list"
              role="group"
              aria-labelledby={`${popoverId}-palette`}
            >
              {seeds.map((item) => {
                const isSelected = seed === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className="appearance-seed-row"
                    data-seed={item.id}
                    aria-pressed={isSelected}
                    onClick={() => handleSelectSeed(item.id, item.label)}
                  >
                    <span
                      className="appearance-swatch"
                      style={{ backgroundColor: item.swatch }}
                      aria-hidden="true"
                    />
                    <span className="appearance-seed-label">{item.label}</span>
                    {isSelected && (
                      <svg
                        className="appearance-check"
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M20 6 9 17l-5-5" />
                      </svg>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="appearance-section">
            <div id={`${popoverId}-mode`} className="appearance-section-label">
              Modo de cor
            </div>
            <div
              className="appearance-seg-group"
              role="group"
              aria-labelledby={`${popoverId}-mode`}
            >
              <button
                id="modeLightBtn"
                type="button"
                className="appearance-seg-btn"
                aria-pressed={mode === 'light'}
                onClick={() => handleSelectMode('light')}
              >
                Claro
              </button>
              <button
                id="modeDarkBtn"
                type="button"
                className="appearance-seg-btn"
                aria-pressed={mode === 'dark'}
                onClick={() => handleSelectMode('dark')}
              >
                Escuro
              </button>
            </div>
          </div>

          <div className="appearance-section">
            <div id={`${popoverId}-motion`} className="appearance-section-label">
              Animações
            </div>
            <div
              className="appearance-seg-group"
              role="group"
              aria-labelledby={`${popoverId}-motion`}
            >
              <button
                id="motionExpressiveBtn"
                type="button"
                className="appearance-seg-btn"
                aria-pressed={motionMode === 'expressive'}
                onClick={() => handleSelectMotion('expressive')}
              >
                Expressivas
              </button>
              <button
                id="motionCalmBtn"
                type="button"
                className="appearance-seg-btn"
                aria-pressed={motionMode === 'calm'}
                onClick={() => handleSelectMotion('calm')}
              >
                Suaves
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
