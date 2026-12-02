export type SimulatorPerspective = 'empresa' | 'cliente' | 'desenvolvedor';
export type SimulatorScopeSize = 'essencial' | 'completo';
export type SimulatorSituation = 'zero' | 'existente' | 'resgate';
export type SimulatorDevRole = 'executor' | 'revisor' | 'suporte';
export type SimulatorSolutionId =
  | 'site-presenca'
  | 'agenda-pedidos'
  | 'cadastro-rotina'
  | 'automacao-ferramentas'
  | 'casa-em-ordem'
  | 'resgate-sistema';

export interface SimulatorSolutionCard {
  id: SimulatorSolutionId;
  shortTitle: string;
  categoryDescription: string;
  profileTitle: string;
  profileBadge: string;
  shortSummary: string;
  clientShortSummary: string;
  humanSummary: string;
  clientProfileHook: string;
  extensions: string[];
  discordChannel: string;
  baseDaysMin: number;
  baseDaysMax: number;
  basePriceMin: number;
  basePriceMax: number;
}

export interface SimulatorDevProfileMeta {
  label: string;
  profileTitle: string;
  profileBadge: string;
  shortSummary: string;
  humanSummary: string;
}

export const SIMULATOR_PERSPECTIVE_OPTIONS: {
  id: SimulatorPerspective;
  label: string;
}[] = [
  { id: 'empresa', label: 'Empresa' },
  { id: 'cliente', label: 'Cliente' },
  { id: 'desenvolvedor', label: 'Dev' },
];

export const SIMULATOR_SOLUTIONS: SimulatorSolutionCard[] = [
  {
    id: 'site-presenca',
    shortTitle: 'Site & Presença',
    categoryDescription: 'Crie ou melhore seu site e fortaleça sua presença digital.',
    profileTitle: 'Presença com Respaldo',
    profileBadge: 'Acolhimento Digital',
    shortSummary: 'Negócio no ar, leve, rápido e acessível.',
    clientShortSummary: 'Horários, serviços e contato oficial em poucos toques.',
    humanSummary:
      'Seu negócio no ar com contato direto, leitura clara e acesso rápido no celular.',
    clientProfileHook:
      'Horários, serviços e WhatsApp oficial com acesso rápido e seguro no celular.',
    extensions: ['Yuko Field', 'Yuko Make', 'Yuko Dev', 'Yuko Work'],
    discordChannel: '#projetos-ativos',
    baseDaysMin: 5,
    baseDaysMax: 10,
    basePriceMin: 1200,
    basePriceMax: 2600,
  },
  {
    id: 'agenda-pedidos',
    shortTitle: 'Agenda & Pedidos',
    categoryDescription: 'Organize agendamentos, reservas e pedidos em um fluxo mais simples.',
    profileTitle: 'Atendimento sem Atrito',
    profileBadge: 'Ritmo de Balcão',
    shortSummary: 'Horários e pedidos organizados sem perder mensagens.',
    clientShortSummary: 'Agendamento ou pedido em poucos toques, sem cadastro.',
    humanSummary:
      'Horários e pedidos organizados sem perder mensagens ou pedir cadastros extras.',
    clientProfileHook:
      'Agendamento ou pedido direto em poucos toques, sem preencher formulários longos.',
    extensions: ['Yuko Field', 'Yuko Make', 'Yuko Dev', 'Yuko Work'],
    discordChannel: '#projetos-ativos',
    baseDaysMin: 10,
    baseDaysMax: 20,
    basePriceMin: 2800,
    basePriceMax: 5400,
  },
  {
    id: 'cadastro-rotina',
    shortTitle: 'Rotina Interna',
    categoryDescription: 'Simplifique tarefas, processos e controles do dia a dia.',
    profileTitle: 'Rotina Leve & Segura',
    profileBadge: 'Gestão Central',
    shortSummary: 'Clientes, ordens e estoque em um só lugar.',
    clientShortSummary: 'Atendimento ágil com histórico organizado à mão.',
    humanSummary:
      'Clientes, ordens ou estoque em um só lugar, substituindo planilhas soltas.',
    clientProfileHook:
      'Atendimento mais ágil porque a equipe encontra seu histórico sem demora.',
    extensions: ['Yuko Field', 'Yuko Make', 'Yuko Dev', 'Yuko Work', 'Yuko Place'],
    discordChannel: '#projetos-ativos',
    baseDaysMin: 15,
    baseDaysMax: 28,
    basePriceMin: 3800,
    basePriceMax: 7800,
  },
  {
    id: 'automacao-ferramentas',
    shortTitle: 'Automações',
    categoryDescription:
      'Conecte formulários e rotinas com arquitetura leve, sem nuvem cara nem lock-in.',
    profileTitle: 'Operação Conectada',
    profileBadge: 'Ponte Enxuta',
    shortSummary: 'Liga ferramentas com arquitetura leve, sem nuvem cara nem retrabalho.',
    clientShortSummary: 'Confirmação rápida e respostas consistentes a cada pedido.',
    humanSummary:
      'Conecta formulários, planilhas e avisos da equipe com tecnologia simples, sem lock-in nem retrabalho manual.',
    clientProfileHook:
      'Confirmação rápida e respostas consistentes após o envio do seu pedido.',
    extensions: ['Yuko Field', 'Yuko Inline', 'Yuko Dev', 'Yuko Work'],
    discordChannel: '#conhecimento-tecnico',
    baseDaysMin: 5,
    baseDaysMax: 14,
    basePriceMin: 1500,
    basePriceMax: 3600,
  },
  {
    id: 'casa-em-ordem',
    shortTitle: 'Segurança & LGPD',
    categoryDescription:
      'Privacy by Design, coleta mínima, HTTPS/Argon2 e papéis claros na LGPD (Controladora e Operador).',
    profileTitle: 'Base Organizada (LGPD)',
    profileBadge: 'Cuidado & Sigilo',
    shortSummary: 'Coleta mínima, proteção contra falhas e dados reais proibidos em testes.',
    clientShortSummary: 'Coleta mínima, acesso restrito e direitos dos titulares.',
    humanSummary:
      'Privacy by Design com empresa Controladora, dev Operador e Regra de Ouro (zero dados reais em dev/staging).',
    clientProfileHook:
      'Acesso restrito, coleta mínima, dados sintéticos em testes e respeito aos seus direitos.',
    extensions: ['Yuko Field', 'Yuko Dev', 'Yuko Work', 'Yuko Place'],
    discordChannel: '#conhecimento-tecnico',
    baseDaysMin: 5,
    baseDaysMax: 10,
    basePriceMin: 1200,
    basePriceMax: 3000,
  },
  {
    id: 'resgate-sistema',
    shortTitle: 'Resgate',
    categoryDescription:
      'Retome sistemas com código preso, sem documentação ou sem suporte para o repositório central.',
    profileTitle: 'Retomada Assistida',
    profileBadge: 'Continuidade Ativa',
    shortSummary: 'Resgata o código para o repositório central com suporte nomeado.',
    clientShortSummary: 'Serviço estável de volta com acompanhamento técnico.',
    humanSummary:
      'Traz o código para o repositório central, documenta, revisa por 2+ pares e nomeia suporte.',
    clientProfileHook:
      'O serviço volta a funcionar de forma estável, com suporte nomeado e troca segura.',
    extensions: ['Yuko Field', 'Yuko Dev', 'Yuko Work', 'Yuko Inline'],
    discordChannel: '#projetos-ativos',
    baseDaysMin: 7,
    baseDaysMax: 18,
    basePriceMin: 1800,
    basePriceMax: 4800,
  },
];

export const SIMULATOR_DEV_PROFILES: Record<SimulatorDevRole, SimulatorDevProfileMeta> = {
  executor: {
    label: 'Executar',
    profileTitle: 'Par Executor em Rede',
    profileBadge: 'Autonomia & Ficha',
    shortSummary: 'Fecha escopo enxuto e constrói no repositório central, sem código local.',
    humanSummary:
      'Constrói com tecnologias maduras, commits semânticos ligados à issue e zero código ou senhas locais.',
  },
  revisor: {
    label: 'Revisar 2+',
    profileTitle: 'Guardião de Revisão (2+)',
    profileBadge: 'Olhar Independente',
    shortSummary: 'Confere segurança, LGPD e staging com outro par (2+ pareceres).',
    humanSummary:
      'Audita SQLi/XSS, Argon2/bcrypt e LGPD em 2+ pares; se falhar em staging, devolve ao executor.',
  },
  suporte: {
    label: 'Apoiar',
    profileTitle: 'Referência de Continuidade',
    profileBadge: 'Pós-Entrega Ativo',
    shortSummary: 'Assume o pós-entrega após homologação e garante passagem de bastão.',
    humanSummary:
      'Acompanha em produção após homologação e coordena transições via aviso na issue ou regra dos 5 dias.',
  },
};
