export const DISCORD_INVITE_URL = 'https://discord.gg/a3kSmBDxp3';

export type SeedId = 'oslo' | 'terracota' | 'botanico' | 'oceanico' | 'ameixa';
export type ModeId = 'light' | 'dark';
export type MotionMode = 'expressive' | 'calm';
export type MotionId = MotionMode;

export const DEFAULT_SEED: SeedId = 'oslo';
export const DEFAULT_MODE: ModeId = 'light';
export const DEFAULT_MOTION: MotionMode = 'expressive';

export const ALLOWED_SEEDS: readonly SeedId[] = [
  'oslo',
  'terracota',
  'botanico',
  'oceanico',
  'ameixa',
];
export const ALLOWED_MODES: readonly ModeId[] = ['light', 'dark'];
export const ALLOWED_MOTIONS: readonly MotionMode[] = ['expressive', 'calm'];

export type CardTone = 'default' | 'tonal-primary' | 'tonal-secondary' | 'tonal-tertiary';

export interface NavItem {
  label: string;
  href: string;
  external?: boolean;
}

export interface ColorSeed {
  id: SeedId;
  label: string;
  swatch: string;
}

export const DEFAULT_DESCRIPTION =
  'Sistemas sob medida para microempresas em implantação gradual: desenvolvedores independentes com revisão 2+, repositório central, LGPD e suporte combinado.';

export const NAV_ITEMS: NavItem[] = [
  { label: 'Início', href: '/' },
  { label: 'Extensões & Rede', href: '/extensoes/' },
  { label: 'Como funciona', href: '/ciclo/' },
  { label: 'Qualidade & LGPD', href: '/governanca/' },
  { label: 'Manual v1.0', href: '/manual/' },
];

export const COLOR_SEEDS: ColorSeed[] = [
  { id: 'oslo', label: 'Monocromático Oslo', swatch: '#111315' },
  { id: 'terracota', label: 'Terracota Solar', swatch: '#a93714' },
  { id: 'botanico', label: 'Botânico Vivo', swatch: '#276841' },
  { id: 'oceanico', label: 'Índigo Oceânico', swatch: '#1d5796' },
  { id: 'ameixa', label: 'Ameixa Editorial', swatch: '#7d3b66' },
];

export const SPLIT_SHORTCUTS: NavItem[] = [
  { label: 'Extensões & Frentes', href: '/extensoes/' },
  { label: 'Papéis & Continuidade', href: '/ciclo/#papeis' },
  { label: 'Qualidade & LGPD', href: '/governanca/' },
  { label: 'Termo v1.0 (Modelo)', href: '/manual/#termo' },
  { label: 'Glossário Institucional', href: '/manual/#glossario' },
  { label: 'Entrar no Discord ↗', href: DISCORD_INVITE_URL, external: true },
];
