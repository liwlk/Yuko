export const SITE_ORIGIN = 'https://yuko-one.vercel.app' as const;
export const DISCORD_INVITE_URL = 'https://discord.gg/a3kSmBDxp3' as const;
export const GITHUB_REPO_URL = 'https://github.com/liwlk/Yuko' as const;

export const CANONICAL_ROUTES = [
  '/',
  '/extensoes/',
  '/ciclo/',
  '/governanca/',
  '/manual/',
] as const;

export type CanonicalRoute = (typeof CANONICAL_ROUTES)[number];

export const SEEDS = ['oslo', 'terracota', 'botanico', 'oceanico', 'ameixa'] as const;
export type SeedId = (typeof SEEDS)[number];

export const MODES = ['light', 'dark'] as const;
export type ModeId = (typeof MODES)[number];

export const MOTIONS = ['expressive', 'calm'] as const;
export type MotionMode = (typeof MOTIONS)[number];

export const STORAGE_KEYS = {
  seed: 'yuko_seed',
  mode: 'yuko_mode',
  motion: 'yuko_motion',
} as const;

export const SEED_LABEL_PATTERNS: Record<SeedId, RegExp> = {
  oslo: /oslo/i,
  terracota: /terracota/i,
  botanico: /bot[âa]nico/i,
  oceanico: /oce[âa]nico/i,
  ameixa: /ameixa/i,
};

export const VIEWPORTS = [
  { name: 'mobile', width: 390, height: 844 },
  { name: 'tablet', width: 1024, height: 768 },
  { name: 'laptop', width: 1280, height: 720 },
  { name: 'desktop', width: 1440, height: 900 },
] as const;

export const NARROW_VIEWPORT = { name: 'narrow-mobile', width: 360, height: 640 } as const;

export const THEME_COLOR_MAP: Record<SeedId, Record<ModeId, string>> = {
  oslo: { light: '#fafafa', dark: '#0e1012' },
  terracota: { light: '#fff8f6', dark: '#1a110f' },
  botanico: { light: '#f5fbf4', dark: '#0f1510' },
  oceanico: { light: '#f9f9ff', dark: '#111319' },
  ameixa: { light: '#fff8f9', dark: '#181115' },
};

export const NAV_ITEMS = [
  { label: 'Início', href: '/' },
  { label: 'Extensões & Rede', href: '/extensoes/' },
  { label: 'Como funciona', href: '/ciclo/' },
  { label: 'Qualidade & LGPD', href: '/governanca/' },
  { label: 'Manual v1.0', href: '/manual/' },
] as const;

export const PAGE_ANCHORS: Record<CanonicalRoute, readonly string[]> = {
  '/': ['atuacao', 'continuidade', 'pilares', 'simulador', 'duvidas', 'manual'],
  '/extensoes/': ['fundamentos', 'extensoes', 'frentes', 'discord'],
  '/ciclo/': ['etapas', 'triagem', 'registro', 'papeis', 'modelo-comercial'],
  '/governanca/': ['arquitetura', 'seguranca', 'privacidade', 'etica'],
  '/manual/': ['quadro', 'origem', 'glossario'],
};

export const REQUIRED_HEAD_ASSETS = [
  '/favicon.ico',
  '/assets/favicon.svg',
  '/assets/apple-touch-icon.png',
  '/assets/og-yuko-v2.png',
] as const;

export const FORBIDDEN_LEGACY_ASSETS = [
  '/assets/yuko-logo.jpg',
  '/assets/og-preview.png',
] as const;
