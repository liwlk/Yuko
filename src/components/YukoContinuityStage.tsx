import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type PointerEvent,
} from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react';
import type { ContinuityStageItem } from '../data/yuko';

export interface YukoContinuityStageProps {
  stages: ContinuityStageItem[];
  headingId?: string;
}

const RING_RADIUS = 17;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

const STATION_COORDS = [
  { x: 250, y: 410 },
  { x: 560, y: 335 },
  { x: 880, y: 415 },
  { x: 1190, y: 330 },
] as const;

const SPLINE_PATH =
  'M 250 410 C 375 410 435 335 560 335 C 685 335 755 415 880 415 C 1005 415 1065 330 1190 330';

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function getCalmMotionSnapshot(): boolean {
  if (typeof document === 'undefined') return false;
  return document.documentElement.getAttribute('data-motion') === 'calm';
}

function subscribeMotion(onStoreChange: () => void): () => void {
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

export default function YukoContinuityStage({
  stages,
  headingId = 'continuidadeHeading',
}: YukoContinuityStageProps) {
  const uid = useId().replace(/:/g, '');
  const [activeIdx, setActiveIdx] = useState(0);
  const isCalmMotion = useSyncExternalStore(subscribeMotion, getCalmMotionSnapshot, () => false);
  const prefersReducedMotion = useReducedMotion();
  const motionPaused = Boolean(prefersReducedMotion) || isCalmMotion;

  const panoramaRef = useRef<HTMLDivElement>(null);

  const rawMx = useMotionValue(0);
  const rawMy = useMotionValue(0);
  const springMx = useSpring(rawMx, { stiffness: 120, damping: 24, mass: 0.6 });
  const springMy = useSpring(rawMy, { stiffness: 120, damping: 24, mass: 0.6 });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;

    const resetPointerVars = () => {
      rawMx.set(0);
      rawMy.set(0);
      const el = panoramaRef.current;
      if (!el) return;
      el.style.setProperty('--stage-mx', '0');
      el.style.setProperty('--stage-my', '0');
    };

    if (motionPaused) {
      resetPointerVars();
      return;
    }

    const syncPointerVars = () => {
      const el = panoramaRef.current;
      if (!el) return;
      el.style.setProperty('--stage-mx', springMx.get().toFixed(4));
      el.style.setProperty('--stage-my', springMy.get().toFixed(4));
    };

    const unsubX = springMx.on('change', syncPointerVars);
    const unsubY = springMy.on('change', syncPointerVars);
    window.addEventListener('blur', resetPointerVars);

    return () => {
      unsubX();
      unsubY();
      window.removeEventListener('blur', resetPointerVars);
    };
  }, [motionPaused, rawMx, rawMy, springMx, springMy]);

  const handleSelectChapter = useCallback(
    (idx: number) => {
      if (!stages.length) return;
      setActiveIdx(clamp(Math.trunc(idx), 0, stages.length - 1));
    },
    [stages.length]
  );

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    if (motionPaused || !panoramaRef.current) return;
    const rect = panoramaRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = clamp((e.clientX - rect.left) / rect.width - 0.5, -0.5, 0.5) * 2;
    const ny = clamp((e.clientY - rect.top) / rect.height - 0.5, -0.5, 0.5) * 2;
    rawMx.set(nx);
    rawMy.set(ny);
  };

  const handlePointerLeave = () => {
    rawMx.set(0);
    rawMy.set(0);
  };

  const totalCount = Math.max(stages.length, 1);
  const clampedActiveIdx = clamp(activeIdx, 0, totalCount - 1);
  const stepBadgeText = `${String(clampedActiveIdx + 1).padStart(2, '0')} / ${String(totalCount).padStart(2, '0')}`;
  const activeStage = stages[clampedActiveIdx] ?? stages[0];
  const splineProgress = totalCount <= 1 ? 1 : clampedActiveIdx / (totalCount - 1);
  const ringProgress = (clampedActiveIdx + 1) / totalCount;
  const rolesHref = stages[stages.length - 1]?.ctaHref ?? '/ciclo/#papeis';
  const rolesLabel = stages[stages.length - 1]?.ctaLabel ?? 'Ver papéis e continuidade →';

  return (
    <div className="stage-scrolly">
      <div
        className="stage-sticky-stage"
        aria-label="Demonstração interativa de continuidade na Yuko"
      >
        <div className="stage-panorama-shell">
          <div
            ref={panoramaRef}
            id="yukoStagePanorama"
            className="stage-panorama"
            style={{ '--stage-progress': splineProgress.toFixed(4) } as CSSProperties}
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
            onPointerCancel={handlePointerLeave}
          >
            {/* Cenário Vetorial Expressionista (Topologia Cinética — Respaldo na Prática) */}
            <svg
              className="stage-svg-bg"
              viewBox="0 0 1440 760"
              preserveAspectRatio="xMidYMid slice"
              aria-hidden="true"
            >
              <defs>
                <linearGradient
                  id={`gradFieldA-${uid}`}
                  x1="0"
                  y1="0"
                  x2="1440"
                  y2="760"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="var(--md-primary-container)" stopOpacity="0.64" />
                  <stop offset="52%" stopColor="var(--md-secondary-container)" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="var(--md-surface-container-low)" stopOpacity="0.16" />
                </linearGradient>

                <radialGradient id={`gradFieldB-${uid}`} cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="var(--md-tertiary-container)" stopOpacity="0.62" />
                  <stop offset="62%" stopColor="var(--md-secondary-container)" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="var(--md-surface-container)" stopOpacity="0" />
                </radialGradient>

                <linearGradient
                  id={`gradSpline-${uid}`}
                  x1="250"
                  y1="370"
                  x2="1190"
                  y2="370"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="var(--md-primary)" />
                  <stop offset="52%" stopColor="var(--md-secondary)" />
                  <stop offset="100%" stopColor="var(--md-tertiary)" />
                </linearGradient>

                <filter id={`glowSoft-${uid}`} x="-25%" y="-25%" width="150%" height="150%">
                  <feGaussianBlur stdDeviation="8" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              <rect width="1440" height="760" fill="var(--md-surface-container-low)" />

              {/* Camada 1: 3 formas orgânicas amplas com paralaxe sutil */}
              <g className="stage-fields">
                <path
                  className="stage-field stage-field-primary"
                  d="M-60 205C130 65 370 95 530 220C685 342 615 565 385 655C175 735 -45 640 -90 445Z"
                  fill="var(--md-primary-container)"
                  opacity="0.38"
                  style={
                    motionPaused
                      ? undefined
                      : {
                          transform:
                            'translate3d(calc(var(--stage-mx, 0) * -14px + var(--stage-progress, 0) * 22px), calc(var(--stage-my, 0) * -10px + var(--stage-progress, 0) * -10px), 0)',
                        }
                  }
                />
                <path
                  className="stage-field stage-field-secondary"
                  d="M360 365C430 205 645 145 845 205C1035 262 1110 435 975 560C840 685 570 660 445 550C365 480 330 435 360 365Z"
                  fill="var(--md-secondary-container)"
                  opacity="0.36"
                  style={
                    motionPaused
                      ? undefined
                      : {
                          transform:
                            'translate3d(calc(var(--stage-mx, 0) * 10px + var(--stage-progress, 0) * -16px), calc(var(--stage-my, 0) * 8px + var(--stage-progress, 0) * 12px), 0)',
                        }
                  }
                />
                <path
                  className="stage-field stage-field-tertiary"
                  d="M895 145C1095 60 1335 125 1470 285C1550 445 1435 655 1205 685C970 715 825 540 845 365C856 255 825 175 895 145Z"
                  fill="var(--md-tertiary-container)"
                  opacity="0.36"
                  style={
                    motionPaused
                      ? undefined
                      : {
                          transform:
                            'translate3d(calc(var(--stage-mx, 0) * 16px + var(--stage-progress, 0) * -26px), calc(var(--stage-my, 0) * -12px + var(--stage-progress, 0) * 14px), 0)',
                        }
                  }
                />
                <path
                  d="M-40 160C280 95 560 270 840 215C1090 165 1290 220 1480 155V610C1250 655 1010 530 740 585C450 645 190 545 -40 610Z"
                  fill={`url(#gradFieldA-${uid})`}
                  opacity="0.46"
                />
                <circle
                  cx={STATION_COORDS[clampedActiveIdx]?.x ?? 250}
                  cy={STATION_COORDS[clampedActiveIdx]?.y ?? 410}
                  r="235"
                  fill={`url(#gradFieldB-${uid})`}
                  opacity="0.52"
                />
              </g>

              {/* Malha arquitetônica discreta */}
              <g className="stage-topology-grid" opacity="0.42">
                <line
                  x1="250"
                  y1="190"
                  x2="250"
                  y2="570"
                  stroke="var(--md-outline-variant)"
                  strokeWidth="1"
                  strokeDasharray="4 8"
                />
                <line
                  x1="560"
                  y1="190"
                  x2="560"
                  y2="570"
                  stroke="var(--md-outline-variant)"
                  strokeWidth="1"
                  strokeDasharray="4 8"
                />
                <line
                  x1="880"
                  y1="190"
                  x2="880"
                  y2="570"
                  stroke="var(--md-outline-variant)"
                  strokeWidth="1"
                  strokeDasharray="4 8"
                />
                <line
                  x1="1190"
                  y1="190"
                  x2="1190"
                  y2="570"
                  stroke="var(--md-outline-variant)"
                  strokeWidth="1"
                  strokeDasharray="4 8"
                />
              </g>

              {/* Camada 2: Trilha curva fluida conectando as 4 estações */}
              <g className="stage-spline">
                <path
                  className="stage-spline-base"
                  d={SPLINE_PATH}
                  fill="none"
                  stroke="var(--md-outline-variant)"
                  strokeWidth="3"
                  strokeDasharray="7 8"
                  strokeLinecap="round"
                  opacity="0.82"
                />

                <path
                  className="stage-spline-secondary"
                  d="M 250 410 C 420 250 710 250 880 415 M 560 335 C 745 485 1015 485 1190 330"
                  fill="none"
                  stroke="var(--md-secondary)"
                  strokeWidth="1.5"
                  strokeDasharray="5 7"
                  strokeLinecap="round"
                  opacity="0.24"
                />

                <path
                  className="stage-spline-beam"
                  d={SPLINE_PATH}
                  fill="none"
                  stroke={`url(#gradSpline-${uid})`}
                  strokeWidth="10"
                  strokeLinecap="round"
                  pathLength={1}
                  opacity="0.34"
                  filter={`url(#glowSoft-${uid})`}
                  style={{
                    strokeDasharray: 1,
                    strokeDashoffset: 'calc(1 - var(--stage-progress, 0))',
                  }}
                />

                <path
                  className="stage-spline-active"
                  d={SPLINE_PATH}
                  fill="none"
                  stroke="var(--md-primary)"
                  strokeWidth="5"
                  strokeLinecap="round"
                  pathLength={1}
                  style={{
                    strokeDasharray: 1,
                    strokeDashoffset: 'calc(1 - var(--stage-progress, 0))',
                  }}
                />
              </g>

              {/* Camada 3: 4 estações geométricas decorativas */}
              <g className="stage-nodes">
                {/* Estação 01: Escuta & Combinado */}
                {(() => {
                  const isActive = clampedActiveIdx === 0;
                  const { x, y } = STATION_COORDS[0];
                  return (
                    <g
                      className={`stage-node stage-node-1${isActive ? ' is-active-node' : ''}`}
                      transform={`translate(${x} ${y}) scale(${isActive ? 1.12 : 0.96})`}
                    >
                      <circle
                        className="stage-node-aura"
                        r={isActive ? 68 : 54}
                        fill="var(--md-primary-container)"
                        opacity={isActive ? 0.45 : 0.16}
                        filter={isActive ? `url(#glowSoft-${uid})` : undefined}
                      />
                      <circle
                        r="48"
                        fill="none"
                        stroke={isActive ? 'var(--md-primary)' : 'var(--md-outline-variant)'}
                        strokeWidth={isActive ? 2 : 1.5}
                        strokeDasharray="6 6"
                      />
                      <circle
                        r="34"
                        fill="var(--md-surface-container-lowest)"
                        stroke={isActive ? 'var(--md-primary)' : 'var(--md-outline-variant)'}
                        strokeWidth={isActive ? 3 : 1.75}
                      />
                      <circle
                        r="21"
                        fill={isActive ? 'var(--md-primary-container)' : 'var(--md-surface-container)'}
                        stroke="var(--md-primary)"
                        strokeWidth="1.5"
                        opacity="0.92"
                      />
                      <circle r="8.5" fill="var(--md-primary)" />
                      <path
                        d="M-42 0H-28M28 0H42M0 -42V-28M0 28V42"
                        stroke="var(--md-primary)"
                        strokeWidth="2"
                        strokeLinecap="round"
                        opacity={isActive ? 0.9 : 0.45}
                      />
                    </g>
                  );
                })()}

                {/* Estação 02: Código Centralizado */}
                {(() => {
                  const isActive = clampedActiveIdx === 1;
                  const { x, y } = STATION_COORDS[1];
                  return (
                    <g
                      className={`stage-node stage-node-2${isActive ? ' is-active-node' : ''}`}
                      transform={`translate(${x} ${y}) scale(${isActive ? 1.12 : 0.96})`}
                    >
                      <circle
                        className="stage-node-aura"
                        r={isActive ? 70 : 54}
                        fill="var(--md-secondary-container)"
                        opacity={isActive ? 0.48 : 0.18}
                        filter={isActive ? `url(#glowSoft-${uid})` : undefined}
                      />
                      <path
                        d="M-46 -32L-18 -14M46 -32L18 -14M-46 32L-18 14M46 32L18 14"
                        stroke={isActive ? 'var(--md-primary)' : 'var(--md-secondary)'}
                        strokeWidth={isActive ? 2.5 : 1.75}
                        strokeLinecap="round"
                      />
                      <circle cx="-48" cy="-34" r="6" fill="var(--md-secondary)" />
                      <circle cx="48" cy="-34" r="6" fill="var(--md-primary)" />
                      <circle cx="-48" cy="34" r="5.5" fill="var(--md-tertiary)" />
                      <circle cx="48" cy="34" r="6" fill="var(--md-secondary)" />
                      <rect
                        x="-32"
                        y="-32"
                        width="64"
                        height="64"
                        rx="20"
                        fill="var(--md-surface-container-lowest)"
                        stroke={isActive ? 'var(--md-primary)' : 'var(--md-outline-variant)'}
                        strokeWidth={isActive ? 3 : 1.75}
                      />
                      <rect
                        x="-16"
                        y="-16"
                        width="32"
                        height="32"
                        rx="10"
                        fill={isActive ? 'var(--md-primary)' : 'var(--md-secondary-container)'}
                      />
                      <circle
                        r="5.5"
                        fill={
                          isActive
                            ? 'var(--md-on-primary)'
                            : 'var(--md-on-secondary-container)'
                        }
                      />
                    </g>
                  );
                })()}

                {/* Estação 03: 2+ Pares & LGPD */}
                {(() => {
                  const isActive = clampedActiveIdx === 2;
                  const { x, y } = STATION_COORDS[2];
                  return (
                    <g
                      className={`stage-node stage-node-3${isActive ? ' is-active-node' : ''}`}
                      transform={`translate(${x} ${y}) scale(${isActive ? 1.12 : 0.96})`}
                    >
                      <circle
                        className="stage-node-aura"
                        r={isActive ? 72 : 56}
                        fill="var(--md-tertiary-container)"
                        opacity={isActive ? 0.48 : 0.18}
                        filter={isActive ? `url(#glowSoft-${uid})` : undefined}
                      />
                      <circle
                        cx="-17"
                        cy="0"
                        r="30"
                        fill="var(--md-surface-container-lowest)"
                        fillOpacity="0.86"
                        stroke={isActive ? 'var(--md-primary)' : 'var(--md-outline-variant)'}
                        strokeWidth={isActive ? 2.8 : 2}
                      />
                      <circle
                        cx="17"
                        cy="0"
                        r="30"
                        fill="var(--md-surface-container-lowest)"
                        fillOpacity="0.86"
                        stroke={isActive ? 'var(--md-tertiary)' : 'var(--md-secondary)'}
                        strokeWidth={isActive ? 2.8 : 2}
                      />
                      <path
                        d="M0 -24L20 -15V2C20 15 11.5 25 0 30C-11.5 25 -20 15 -20 2V-15Z"
                        fill={isActive ? 'var(--md-tertiary)' : 'var(--md-tertiary-container)'}
                        stroke="var(--md-surface-container-lowest)"
                        strokeWidth="2"
                      />
                      <path
                        d="M-7 2L-2 7L8 -4"
                        fill="none"
                        stroke={
                          isActive
                            ? 'var(--md-on-tertiary)'
                            : 'var(--md-on-tertiary-container)'
                        }
                        strokeWidth="2.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </g>
                  );
                })()}

                {/* Estação 04: Suporte & Continuidade */}
                {(() => {
                  const isActive = clampedActiveIdx === 3;
                  const { x, y } = STATION_COORDS[3];
                  return (
                    <g
                      className={`stage-node stage-node-4${isActive ? ' is-active-node' : ''}`}
                      transform={`translate(${x} ${y}) scale(${isActive ? 1.12 : 0.96})`}
                    >
                      <circle
                        className="stage-node-aura"
                        r={isActive ? 74 : 58}
                        fill="var(--md-primary-container)"
                        opacity={isActive ? 0.54 : 0.22}
                        filter={isActive ? `url(#glowSoft-${uid})` : undefined}
                      />
                      <circle
                        r="54"
                        fill="none"
                        stroke={isActive ? 'var(--md-primary)' : 'var(--md-outline-variant)'}
                        strokeWidth={isActive ? 2.6 : 1.75}
                        opacity="0.88"
                      />
                      <path
                        d="M-48 22C-36 52 20 56 46 24"
                        fill="none"
                        stroke="var(--md-tertiary)"
                        strokeWidth="2.6"
                        strokeDasharray="5 5"
                        strokeLinecap="round"
                      />
                      <circle cx="46" cy="24" r="5" fill="var(--md-tertiary)" />
                      <path
                        d="M0 -36C7 -36 12 -28 19 -26C26 -24 33 -30 37 -24C41 -18 35 -11 37 -4C39 3 45 8 43 15C41 22 33 23 28 29C23 35 24 43 17 45C10 47 5 39 -2 39C-9 39 -14 47 -21 45C-28 43 -27 35 -32 29C-37 23 -45 22 -47 15C-49 8 -43 3 -41 -4C-39 -11 -45 -18 -41 -24C-37 -30 -30 -24 -23 -26C-16 -28 -11 -36 0 -36Z"
                        transform="scale(0.84)"
                        fill={isActive ? 'var(--md-primary)' : 'var(--md-surface-container-lowest)'}
                        stroke="var(--md-primary)"
                        strokeWidth="2"
                      />
                      <circle
                        r="14"
                        fill={isActive ? 'var(--md-on-primary)' : 'var(--md-primary-container)'}
                      />
                      <path
                        d="M-5.5 0L-1.5 4L6 -3.5"
                        fill="none"
                        stroke={isActive ? 'var(--md-primary)' : 'var(--md-on-primary-container)'}
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </g>
                  );
                })()}
              </g>
            </svg>

            <div className="stage-sky-scrim" aria-hidden="true" />
            <div className="stage-floor-scrim" aria-hidden="true" />

            {/* HUD Superior do Fluxo */}
            <div className="stage-header-row">
              <div className="stage-intro">
                <div className="stage-intro-head">
                  <h2 id={headingId} className="stage-kicker">
                    Como protegemos a continuidade de cada projeto
                  </h2>

                  <div className="stage-progress-hud">
                    <div className="stage-ring-wrap">
                      <svg
                        className="stage-ring-svg"
                        width="40"
                        height="40"
                        viewBox="0 0 40 40"
                        aria-hidden="true"
                      >
                        <circle
                          className="stage-ring-track"
                          cx="20"
                          cy="20"
                          r={RING_RADIUS}
                          fill="none"
                        />
                        <circle
                          className="stage-ring-fill"
                          cx="20"
                          cy="20"
                          r={RING_RADIUS}
                          fill="none"
                          strokeDasharray={RING_CIRCUMFERENCE.toFixed(2)}
                          strokeDashoffset={(RING_CIRCUMFERENCE * (1 - ringProgress)).toFixed(2)}
                        />
                      </svg>
                      <span className="stage-step-badge">{stepBadgeText}</span>
                    </div>
                  </div>
                </div>

                <div className="stage-rising-stage" aria-live="polite">
                  <AnimatePresence mode="wait" initial={false}>
                    {activeStage && (
                      <motion.div
                        key={clampedActiveIdx}
                        className="stage-rising-title"
                        initial={motionPaused ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={motionPaused ? { opacity: 0, y: 0 } : { opacity: 0, y: -12 }}
                        transition={{
                          duration: motionPaused ? 0 : 0.28,
                          ease: [0.2, 0, 0, 1],
                        }}
                      >
                        <span className="stage-rising-name">{activeStage.stageLabel}</span>
                        <span className="stage-rising-summary">{activeStage.stageSummary}</span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>

          <div
            className="stage-mobile-tabs"
            role="group"
            aria-label="Selecionar etapa de continuidade"
          >
            {stages.map((stage, idx) => {
              const isActive = idx === clampedActiveIdx;
              const stepLabel = String(idx + 1).padStart(2, '0');
              return (
                <button
                  key={`tab-${idx}-${stage.title}`}
                  type="button"
                  aria-pressed={isActive}
                  aria-label={`Etapa ${stepLabel}: ${stage.title}`}
                  className={`stage-mobile-tab${isActive ? ' is-active' : ''}`}
                  onClick={() => handleSelectChapter(idx)}
                >
                  {stepLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* 4 Etapas Interativas */}
        <div className="stage-below-wrap">
          <div
            className="stage-chapters stage-below-cards"
            aria-label="Etapas do respaldo coletivo"
          >
            {stages.map((stage, idx) => {
              const isActive = idx === clampedActiveIdx;
              const stepLabel = String(idx + 1).padStart(2, '0');
              const rawKicker = stage.kicker ?? '';
              const kickerParts = rawKicker.split('·').map((part) => part.trim());
              const kickerSuffix =
                kickerParts.length > 1
                  ? kickerParts.slice(1).join(' · ')
                  : rawKicker && rawKicker !== stepLabel
                    ? rawKicker
                    : '';

              return (
                <button
                  key={`chapter-${idx}-${stage.title}`}
                  type="button"
                  className={`stage-chapter stage-chapter-trigger${isActive ? ' is-active' : ''}`}
                  data-stage-chapter={idx}
                  aria-pressed={isActive}
                  aria-current={isActive ? 'step' : undefined}
                  onClick={() => handleSelectChapter(idx)}
                >
                  <span className="stage-chapter-top">
                    <span className="stage-chapter-kicker">
                      <span className="stage-chapter-num">{stepLabel}</span>
                      {kickerSuffix && <span className="stage-chapter-tag">{kickerSuffix}</span>}
                    </span>
                    <span className="stage-chapter-pulse" aria-hidden="true" />
                  </span>

                  <span className="stage-chapter-title">{stage.title}</span>

                  <span className="stage-chapter-body">{stage.body}</span>
                </button>
              );
            })}
          </div>

          <div className="stage-footer-row">
            <p className="stage-footer-note">
              Fluxo contínuo no repositório central com revisão por pares e troca assistida.
            </p>
            <a href={rolesHref} className="stage-chapter-link">
              {rolesLabel}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
