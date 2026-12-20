export const DISCORD_INVITE_URL = 'https://discord.gg/a3kSmBDxp3';
export const GITHUB_REPO_URL = 'https://github.com/liwlk/Yuko';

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
  'Comunidade brasileira e laboratório independente de construção digital. Desenvolvedores, IA, design, jogos e projetos associados como a DK Dimos.';

export const NAV_ITEMS: NavItem[] = [
  { label: 'Início', href: '/' },
  { label: 'Projetos', href: '/projetos/' },
  { label: 'Extensões', href: '/extensoes/' },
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
  { label: 'Hub de Projetos & DK Dimos', href: '/projetos/' },
  { label: 'As 6 Extensões', href: '/extensoes/' },
  { label: 'Como funcionam as Sprints', href: '/projetos/#sprints' },
  { label: 'Manual Institucional v1.0', href: '/manual/' },
  { label: 'Repositório no GitHub ↗', href: GITHUB_REPO_URL, external: true },
];
