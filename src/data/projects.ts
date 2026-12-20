import { DISCORD_INVITE_URL, GITHUB_REPO_URL } from './core';

export type ProjectCategory = 'sprint' | 'open-source' | 'associado';
export type ProjectStatus = 'ativo' | 'em-build' | 'publicado' | 'ideia';
export type ExtensionKey = 'Place' | 'Dev' | 'Inline' | 'Make' | 'Work' | 'Field';

export interface ProjectLink {
  label: string;
  href: string;
  external?: boolean;
}

export interface HubProject {
  id: string;
  title: string;
  category: ProjectCategory;
  categoryLabel: string;
  status: ProjectStatus;
  statusLabel: string;
  extension: ExtensionKey;
  license: string;
  summary: string;
  note?: string;
  links: ProjectLink[];
}

export const PROJECT_FILTERS: ReadonlyArray<{ id: 'todos' | ProjectCategory; label: string }> = [
  { id: 'todos', label: 'Todos' },
  { id: 'open-source', label: 'Open Source' },
  { id: 'sprint', label: 'Sprints' },
  { id: 'associado', label: 'Associados' },
];

export const HUB_PROJECTS: HubProject[] = [
  {
    id: 'dk-dimos',
    title: 'DK Dimos',
    category: 'associado',
    categoryLabel: 'Projeto Associado',
    status: 'ativo',
    statusLabel: 'Ativo · Operação própria',
    extension: 'Field',
    license: 'Propriedade independente',
    summary:
      'Formulação de sites e infraestrutura digital de alta performance para micro e pequenas empresas, com foco em performance, rastreabilidade e continuidade.',
    note: 'Iniciativa independente associada ao hub: atendimento, precificação, prospecção e contratos pertencem exclusivamente à DK Dimos.',
    links: [
      { label: 'Falar via Discord ↗', href: DISCORD_INVITE_URL, external: true },
      { label: 'Regras no Manual', href: '/manual/#hub' },
    ],
  },
  {
    id: 'yuko-portal',
    title: 'Portal Web da Yuko',
    category: 'open-source',
    categoryLabel: 'Open Source',
    status: 'ativo',
    statusLabel: 'Ativo',
    extension: 'Dev',
    license: 'MIT',
    summary:
      'Este próprio site estático construído em Astro, React 19, TypeScript e Tailwind CSS v4 com padrão visual monocromático Oslo, alto contraste WCAG 2.2 AA e testes E2E.',
    note: 'Código aberto para servir de referência arquitetural e visual a outros projetos do hub.',
    links: [
      { label: 'Ver no GitHub ↗', href: GITHUB_REPO_URL, external: true },
      { label: 'Manual v1.0', href: '/manual/' },
    ],
  },
  {
    id: 'sprint-01',
    title: 'Sprint #01 — Yuko Sprint Kit (v1.0)',
    category: 'sprint',
    categoryLabel: 'Sprint #01 · MIT',
    status: 'publicado',
    statusLabel: 'v1.0 · Ferramenta web aberta',
    extension: 'Work',
    license: 'MIT',
    summary:
      'Kit 100% client-side para abrir sprints de 7 a 14 dias: gerador de post para #mural-de-ideias e GitHub Issue, detector local Zero Segredos e templates MIT (README, LICENSE, .env.example e SECURITY).',
    note: 'Zero backend, zero tokens e zero hospedagem extra — roda direto no navegador dentro do portal Yuko.',
    links: [
      { label: 'Abrir Sprint Kit →', href: '/sprint-kit/' },
      { label: 'Código no GitHub ↗', href: GITHUB_REPO_URL, external: true },
    ],
  },
];
