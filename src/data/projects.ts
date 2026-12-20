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
    title: 'Sprint #01 — Em aberto',
    category: 'sprint',
    categoryLabel: 'Sprint Aberta',
    status: 'ideia',
    statusLabel: 'Recebendo ideias',
    extension: 'Work',
    license: 'MIT (ao publicar)',
    summary:
      'Espaço reservado para o primeiro experimento colaborativo de 7 a 14 dias da nova fase — bot útil para o Discord, template aberto ou automação de IA.',
    note: 'Não listamos projetos fictícios. A primeira entrega será registrada aqui assim que sair do #mural-de-ideias.',
    links: [
      { label: 'Propor no Discord ↗', href: DISCORD_INVITE_URL, external: true },
      {
        label: 'Template no GitHub ↗',
        href: `${GITHUB_REPO_URL}/issues/new/choose`,
        external: true,
      },
    ],
  },
];
