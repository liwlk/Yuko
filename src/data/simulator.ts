export type SimulatorPerspective = 'empresa' | 'desenvolvedor';
export type SimulatorScopeSize = 'essencial' | 'completo';
export type SimulatorSituation = 'novo' | 'existente' | 'resgate';
export type SimulatorDevRole = 'executor' | 'revisor' | 'suporte';
export type SimulatorSolutionId =
  | 'site-presenca'
  | 'agenda-pedidos'
  | 'cadastro-rotina'
  | 'automacao-ferramentas'
  | 'casa-em-ordem'
  | 'resgate-sistema';
export type SimulatorCommercialTrack =
  | 'assinatura-base'
  | 'assinatura-ou-aditivo'
  | 'aditivo-provavel';

export interface SimulatorSolutionCard {
  id: SimulatorSolutionId;
  shortTitle: string;
  categoryDescription: string;
  profileTitle: string;
  profileBadge: string;
  shortSummary: string;
  humanSummary: string;
  clientProfileHook: string;
  extensions: string[];
  intakeChannel: string;
  baseDaysMin: number;
  baseDaysMax: number;
  complexityFloor: 1 | 2 | 3 | 4;
  complexityCeiling: 1 | 2 | 3 | 4;
  effortMin: number;
  effortMax: number;
  commercialTrack: SimulatorCommercialTrack;
  commercialTrackNote: string;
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
  { id: 'empresa', label: 'Microempresa' },
  { id: 'desenvolvedor', label: 'Desenvolvedor' },
];

const CANONICAL_INTAKE_CHANNEL =
  'Canais Institucionais e Gerais (Recepção → canal dedicado ao projeto após triagem)';

export const SIMULATOR_SOLUTIONS: SimulatorSolutionCard[] = [
  {
    id: 'site-presenca',
    shortTitle: 'Site & Presença',
    categoryDescription: 'Crie ou melhore seu site e fortaleça sua presença digital.',
    profileTitle: 'Presença com Respaldo',
    profileBadge: 'Acolhimento Digital',
    shortSummary: 'Negócio no ar, leve, rápido e acessível.',
    humanSummary:
      'Seu negócio no ar com contato direto, leitura clara e acesso rápido no celular.',
    clientProfileHook:
      'Horários, serviços e contato oficial com acesso rápido e seguro no celular.',
    extensions: ['Yuko Field', 'Yuko Make', 'Yuko Dev', 'Yuko Work'],
    intakeChannel: CANONICAL_INTAKE_CHANNEL,
    baseDaysMin: 5,
    baseDaysMax: 10,
    complexityFloor: 1,
    complexityCeiling: 2,
    effortMin: 2,
    effortMax: 4,
    commercialTrack: 'assinatura-base',
    commercialTrackNote:
      'Enquadramento típico em Assinatura Mensal (Mensalidade-Base, Termo §2.2), cobrindo implantação, manutenção e atualizações leves combinadas.',
  },
  {
    id: 'agenda-pedidos',
    shortTitle: 'Agenda & Pedidos',
    categoryDescription: 'Organize agendamentos, reservas e pedidos em um fluxo mais simples.',
    profileTitle: 'Atendimento sem Atrito',
    profileBadge: 'Ritmo de Balcão',
    shortSummary: 'Horários e pedidos organizados sem perder mensagens.',
    humanSummary:
      'Horários e pedidos organizados sem perder mensagens ou pedir cadastros extras.',
    clientProfileHook:
      'Agendamento ou pedido direto em poucos toques, sem preencher formulários longos.',
    extensions: ['Yuko Field', 'Yuko Make', 'Yuko Dev', 'Yuko Work'],
    intakeChannel: CANONICAL_INTAKE_CHANNEL,
    baseDaysMin: 10,
    baseDaysMax: 20,
    complexityFloor: 2,
    complexityCeiling: 3,
    effortMin: 4,
    effortMax: 7,
    commercialTrack: 'assinatura-ou-aditivo',
    commercialTrackNote:
      'Parte da Assinatura Mensal (§2.2) em fluxos enxutos; integrações de pagamento ou módulos sob medida seguem via Termo Aditivo (§2.3).',
  },
  {
    id: 'cadastro-rotina',
    shortTitle: 'Rotina Interna',
    categoryDescription: 'Simplifique tarefas, processos e controles do dia a dia.',
    profileTitle: 'Rotina Leve & Segura',
    profileBadge: 'Gestão Central',
    shortSummary: 'Clientes, ordens e estoque em um só lugar.',
    humanSummary:
      'Clientes, ordens ou estoque em um só lugar, substituindo planilhas soltas.',
    clientProfileHook:
      'Atendimento mais ágil porque a equipe encontra seu histórico sem demora.',
    extensions: ['Yuko Field', 'Yuko Make', 'Yuko Dev', 'Yuko Work', 'Yuko Place'],
    intakeChannel: CANONICAL_INTAKE_CHANNEL,
    baseDaysMin: 15,
    baseDaysMax: 28,
    complexityFloor: 3,
    complexityCeiling: 4,
    effortMin: 6,
    effortMax: 9,
    commercialTrack: 'aditivo-provavel',
    commercialTrackNote:
      'Painéis administrativos e fluxos internos sob medida normalmente combinam Assinatura Mensal (§2.2) com Termo Aditivo (§2.3).',
  },
  {
    id: 'automacao-ferramentas',
    shortTitle: 'Automações',
    categoryDescription:
      'Conecte formulários e rotinas com arquitetura leve, sem nuvem cara nem lock-in (dependência de fornecedor).',
    profileTitle: 'Operação Conectada',
    profileBadge: 'Ponte Enxuta',
    shortSummary: 'Liga ferramentas com arquitetura leve, sem nuvem cara nem retrabalho.',
    humanSummary:
      'Conecta formulários, planilhas e avisos da equipe com tecnologia simples, sem lock-in (dependência de fornecedor) nem retrabalho manual.',
    clientProfileHook:
      'Confirmação rápida e respostas consistentes após o envio do seu pedido.',
    extensions: ['Yuko Field', 'Yuko Inline', 'Yuko Dev', 'Yuko Work'],
    intakeChannel: CANONICAL_INTAKE_CHANNEL,
    baseDaysMin: 5,
    baseDaysMax: 14,
    complexityFloor: 2,
    complexityCeiling: 3,
    effortMin: 3,
    effortMax: 6,
    commercialTrack: 'assinatura-ou-aditivo',
    commercialTrackNote:
      'Automações simples cabem na Assinatura Mensal (§2.2); conectores avançados com APIs ou ERPs externos seguem por Termo Aditivo (§2.3).',
  },
  {
    id: 'casa-em-ordem',
    shortTitle: 'Segurança & LGPD',
    categoryDescription:
      'Privacy by Design (privacidade desde a origem), coleta mínima, HTTPS/Argon2 (conexão e senha protegidas) e papéis claros na LGPD (Controladora e Operador).',
    profileTitle: 'Base Organizada (LGPD)',
    profileBadge: 'Cuidado & Sigilo',
    shortSummary: 'Coleta mínima, proteção contra falhas e dados reais proibidos em testes.',
    humanSummary:
      'Privacy by Design (privacidade desde a origem) com empresa Controladora, dev Operador e Regra de Ouro (apenas dados sintéticos em dev e staging).',
    clientProfileHook:
      'Acesso restrito, coleta mínima, dados sintéticos em testes e respeito aos seus direitos.',
    extensions: ['Yuko Field', 'Yuko Dev', 'Yuko Work', 'Yuko Place'],
    intakeChannel: CANONICAL_INTAKE_CHANNEL,
    baseDaysMin: 5,
    baseDaysMax: 10,
    complexityFloor: 1,
    complexityCeiling: 3,
    effortMin: 2,
    effortMax: 5,
    commercialTrack: 'assinatura-ou-aditivo',
    commercialTrackNote:
      'Higienização e adequação inicial entram na Assinatura Mensal (§2.2); refatorações estruturais profundas usam Termo Aditivo (§2.3).',
  },
  {
    id: 'resgate-sistema',
    shortTitle: 'Resgate',
    categoryDescription:
      'Retome sistemas com código preso, sem documentação ou sem suporte para o repositório central.',
    profileTitle: 'Retomada Assistida',
    profileBadge: 'Continuidade Ativa',
    shortSummary: 'Resgata o código para o repositório central com suporte nomeado.',
    humanSummary:
      'Traz o código para o repositório central, documenta, revisa por 2+ pares e nomeia suporte.',
    clientProfileHook:
      'O serviço volta a funcionar de forma estável, com suporte nomeado e troca segura.',
    extensions: ['Yuko Field', 'Yuko Dev', 'Yuko Work', 'Yuko Inline'],
    intakeChannel: CANONICAL_INTAKE_CHANNEL,
    baseDaysMin: 7,
    baseDaysMax: 18,
    complexityFloor: 2,
    complexityCeiling: 4,
    effortMin: 4,
    effortMax: 8,
    commercialTrack: 'assinatura-ou-aditivo',
    commercialTrackNote:
      'Sistemas legados estáveis entram na Assinatura Mensal (§2.2); reconstruções estruturais ou migrações complexas usam Termo Aditivo (§2.3).',
  },
];

export const SIMULATOR_DEV_PROFILES: Record<SimulatorDevRole, SimulatorDevProfileMeta> = {
  executor: {
    label: 'Executar',
    profileTitle: 'Par Executor em Rede',
    profileBadge: 'Autonomia & Ficha',
    shortSummary: 'Fecha escopo enxuto e constrói no repositório central, sem código local.',
    humanSummary:
      'Constrói com tecnologias maduras, commits semânticos ligados à issue e sem código ou senhas locais.',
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
    shortSummary: 'Assume o pós-entrega após homologação e coordena passagem de bastão.',
    humanSummary:
      'Acompanha em produção após homologação e coordena transições via aviso na issue ou regra dos 5 dias úteis.',
  },
};

export interface SimulatorNextStepGuide {
  panelAriaLabel: string;
  localPrivacyNote: string;
  nextStepBadge: string;
  nextStepTitle: string;
  nextStepDetail: string;
  discordCtaLabel: string;
  primaryBarAction: 'download' | 'copy';
}

export interface SimulatorDirectTriageConfig {
  endpoint: string;
  sectionTitle: string;
  sectionBadge: string;
  introText: string;
  consentLabel: string;
  submitLabel: string;
  submittingLabel: string;
  forwardedHint: string;
  protocolOnlyHint: string;
  fallbackHint: string;
}

export const SIMULATOR_NEXT_STEP_GUIDES: Record<
  SimulatorPerspective,
  SimulatorNextStepGuide
> = {
  empresa: {
    panelAriaLabel: 'Resumo de solicitação gerado',
    localPrivacyNote:
      'Nenhum dado é enviado automaticamente: este resumo foi montado apenas no seu navegador, sob guarda anti-PII e proteção LGPD.',
    nextStepBadge: 'Próximo passo principal · Microempresa',
    nextStepTitle: 'Baixe ou copie o resumo para a triagem inicial',
    nextStepDetail:
      'Envie via Yuko Field / indicação ou apresente-se em Canais Institucionais e Gerais no Discord (o arquivo .txt completo segue apenas no canal dedicado após a triagem).',
    discordCtaLabel: 'Abrir Discord (Recepção) ↗',
    primaryBarAction: 'download',
  },
  desenvolvedor: {
    panelAriaLabel: 'Ficha de atuação gerada',
    localPrivacyNote:
      'Nenhum dado é enviado automaticamente: esta ficha fica apenas no seu navegador, sem vínculo automático e sob guarda anti-PII.',
    nextStepBadge: 'Próximo passo principal · Desenvolvedor',
    nextStepTitle: 'Copie a ficha de ingresso e apresente-se no Discord',
    nextStepDetail:
      'Publique sua apresentação em Canais Institucionais e Gerais no Discord — atuação voluntária e autônoma, sem vínculo, com registro em issue e revisão por 2+ pares.',
    discordCtaLabel: 'Apresentar-se no Discord ↗',
    primaryBarAction: 'copy',
  },
};

export const SIMULATOR_DIRECT_TRIAGE_CONFIG: SimulatorDirectTriageConfig = {
  endpoint: '/api/triagem/',
  sectionTitle: 'Envio direto opcional (/api/triagem)',
  sectionBadge: 'Opcional · Privacy by Design',
  introText:
    'Caso queira registrar um protocolo antes de entrar no Discord ou falar com a frente Yuko Field, você pode enviar este resumo apenas após marcar o consentimento abaixo.',
  consentLabel:
    'Declaro ciência de que este resumo e o contato opcional não incluem dados pessoais sensíveis (CPF, RG, senhas ou dados de clientes) e autorizo o envio voluntário via /api/triagem conforme a LGPD.',
  submitLabel: 'Enviar ficha via /api/triagem',
  submittingLabel: 'Enviando ficha via /api/triagem...',
  forwardedHint:
    'Ficha encaminhada para triagem inicial (sem prazo fixo publicado na implantação gradual, §1.3). Guarde o protocolo e mantenha o arquivo .txt como registro.',
  protocolOnlyHint:
    'Protocolo validado sem encaminhamento automático externo ativo no momento. Apresente este protocolo junto ao arquivo .txt ou texto copiado nos Canais Institucionais e Gerais do Discord ou via Yuko Field.',
  fallbackHint:
    'Use o fallback permanente: baixe o arquivo .txt ou copie o resumo acima e encaminhe nos Canais Institucionais e Gerais do Discord ou via Yuko Field.',
};
