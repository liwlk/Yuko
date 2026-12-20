import { DISCORD_INVITE_URL, GITHUB_REPO_URL, type CardTone } from './core';

export interface HeroMetric {
  value: string;
  label: string;
}

export interface HeroTrustSeal {
  label: string;
}

export interface PillarCard {
  id: string;
  badge: string;
  title: string;
  description: string;
  bullets: string[];
  ctaLabel: string;
  ctaHref: string;
  ctaVariant: 'primary' | 'outline';
  ctaExternal?: boolean;
  secondaryCtaLabel?: string;
  secondaryCtaHref?: string;
  secondaryCtaExternal?: boolean;
  featured?: boolean;
}

export interface SprintStage {
  step: string;
  kicker: string;
  title: string;
  summary: string;
  detail: string;
  outputLabel: string;
}

export interface HomeFocusCard {
  kicker: string;
  title: string;
  description: string;
  tone: CardTone;
  tag: string;
}

export interface HomeFaqItem {
  question: string;
  answer: string;
}

export interface HomeQuickLink {
  kicker: string;
  title: string;
  description: string;
  href: string;
  ctaLabel: string;
  tone: CardTone;
  external?: boolean;
}

export const HERO_METRICS: HeroMetric[] = [
  { value: '6', label: 'extensões organizadoras' },
  { value: '70/30', label: 'convivência e execução' },
  { value: 'MIT', label: 'padrão aberto no GitHub' },
];

export const HERO_TRUST_SEALS: HeroTrustSeal[] = [
  { label: 'Sem prospecção B2B na Yuko' },
  { label: 'Zero segredos versionados' },
  { label: 'Hub com autonomia de associados' },
];

export const SPACE_CARDS: PillarCard[] = [
  {
    id: 'cardComunidade',
    badge: 'Convivência & Lab',
    title: 'Yuko — Comunidade & Laboratório Digital',
    description:
      'Casa aberta no Discord para conversar, jogar, trocar referências de IA e código, e tirar experimentos curtos do papel com gente real — sem burocracia corporativa.',
    bullets: [
      'Convivência diária em chamadas, jogos e canais técnicos enxutos',
      'Sprints curtas de 7 a 14 dias nascidas no #mural-de-ideias',
      'Código, templates e automações comunitárias sob licença MIT no GitHub',
      'Reputação construída publicando artefatos úteis, não promessas',
    ],
    ctaLabel: 'Entrar no Discord ↗',
    ctaHref: DISCORD_INVITE_URL,
    ctaVariant: 'primary',
    ctaExternal: true,
    secondaryCtaLabel: 'Ver projetos do hub',
    secondaryCtaHref: '/projetos/',
    featured: true,
  },
  {
    id: 'cardAssociado',
    badge: 'Projeto Associado',
    title: 'DK Dimos — Sites & Infraestrutura Digital',
    description:
      'Exemplo real do modelo de hub: a DK Dimos atua de forma independente na formulação de sites e infraestrutura digital de alta performance para microempresas.',
    bullets: [
      'Marca, atendimento, precificação e contratos próprios da DK Dimos',
      'Espaço isolado na categoria PARCEIROS dentro do Discord da Yuko',
      'Deixa a comunidade livre para focar em código aberto, IA e cultura',
      'Novos projetos associados seguem as mesmas regras de separação',
    ],
    ctaLabel: 'Conhecer no Discord ↗',
    ctaHref: DISCORD_INVITE_URL,
    ctaVariant: 'outline',
    ctaExternal: true,
    secondaryCtaLabel: 'Regras de associação',
    secondaryCtaHref: '/manual/#hub',
  },
];

export const SPRINT_STAGES: SprintStage[] = [
  {
    step: '01',
    kicker: 'Yuko Work',
    title: 'Ideia no mural',
    summary:
      'Qualquer membro propõe uma ferramenta, experimento de IA, template ou melhoria em poucas linhas no fórum #mural-de-ideias.',
    detail: 'Tags simples separam o que está em Ideia, Buscando apoio, Em build ou Lançado.',
    outputLabel: 'Post objetivo no fórum',
  },
  {
    step: '02',
    kicker: 'Formação',
    title: 'Grupo rápido',
    summary:
      'Quem se interessa entra no tópico, define quem puxa a frente e abre um canal temporário junto com o repositório.',
    detail: 'Sem processos pesados: só o suficiente para todo mundo saber o que precisa sair.',
    outputLabel: 'Canal temporário + repo',
  },
  {
    step: '03',
    kicker: 'Execução',
    title: 'Build curto',
    summary:
      'Ciclo enxuto de 7 a 14 dias focado em colocar uma versão real e testável no ar em vez de planejar indefinidamente.',
    detail: 'Usamos apenas dados fictícios/sintéticos durante desenvolvimento e testes.',
    outputLabel: 'Versão funcional',
  },
  {
    step: '04',
    kicker: 'Qualidade',
    title: 'Revisão leve',
    summary:
      'Um ou dois pares conferem se o projeto funciona, se o README explica como usar e se não há tokens ou credenciais expostas.',
    detail: 'Crítica sempre técnica e respeitosa, voltada ao código e à clareza.',
    outputLabel: 'Validação sem segredos',
  },
  {
    step: '05',
    kicker: 'Vitrine',
    title: 'Publicação e fechamento',
    summary:
      'Entrega publicada no GitHub (padrão MIT), registrada no hub do site, compartilhada em público e canal temporário arquivado.',
    detail: 'Créditos de autoria preservados para cada participante da sprint.',
    outputLabel: 'Artefato aberto no ar',
  },
];

export const HOME_PILLARS: HomeFocusCard[] = [
  {
    kicker: 'Yuko Inline & Dev',
    title: 'IA aplicada & código aberto',
    description:
      'Agentes, automações, workflows, templates web e utilitários enxutos publicados sob licença MIT para qualquer pessoa usar e aprender.',
    tone: 'tonal-primary',
    tag: 'GitHub · MIT',
  },
  {
    kicker: 'Yuko Place',
    title: 'Cultura Discord & jogos',
    description:
      'A retenção real vem de convivência diária: partidas, calls abertas, referências e networking leve entre pessoas que também gostam de criar.',
    tone: 'default',
    tag: '70% Convivência',
  },
  {
    kicker: 'Yuko Make & Field',
    title: 'Design, redes & pontes',
    description:
      'Identidade minimalista, build in public em formatos curtos e colabs com outros servidores e projetos associados sem anúncios frios.',
    tone: 'tonal-secondary',
    tag: 'Hub, não Ilha',
  },
];

export const HOME_FAQ_ITEMS: HomeFaqItem[] = [
  {
    question: 'A Yuko é uma agência ou empresa de desenvolvimento?',
    answer:
      'Não. A Yuko é uma comunidade brasileira e laboratório independente de construção digital em formato de hub. Ela não vende serviços nem prospecta clientes — iniciativas comerciais como a DK Dimos operam como projetos associados com marca, atendimento e contratos próprios.',
  },
  {
    question: 'Preciso saber programar para entrar no Discord?',
    answer:
      'Não. Além de desenvolvedores, o servidor reúne pessoas ligadas a design, vídeo, redes sociais, IA, automação e jogos. Você pode só conversar, jogar e acompanhar o que está sendo construído.',
  },
  {
    question: 'Como funciona um projeto associado como a DK Dimos?',
    answer:
      'Projetos associados são iniciativas independentes mantidas por membros ou parceiros. Eles ganham espaço isolado na categoria PARCEIROS do Discord e cartão próprio em /projetos/, sem falar em nome da Yuko nem vincular a comunidade a obrigações comerciais.',
  },
  {
    question: 'O que significa a Regra 70/30?',
    answer:
      'Cerca de 70% da energia diária da comunidade vai para convivência, jogos, calls e troca leve — o que mantém o servidor vivo. Os outros 30% viram execução pública em ciclos curtos (um artefato aberto a cada 2 a 4 semanas).',
  },
  {
    question: 'Como proponho uma ideia ou sprint temporária?',
    answer:
      'Basta abrir um tópico no fórum #mural-de-ideias no Discord ou usar o template Proposta de Sprint no GitHub. Se mais alguém se interessar, abrimos um canal temporário para executar em 7 a 14 dias.',
  },
  {
    question: 'Qual licença é usada nos projetos da Yuko?',
    answer:
      'Projetos comunitários criados diretamente sob a bandeira Yuko adotam preferencialmente licença MIT. Projetos associados (como a DK Dimos) e obras pessoais divulgadas em #showcase preservam a titularidade definida por seus autores.',
  },
];

export const HOME_QUICK_LINKS: HomeQuickLink[] = [
  {
    kicker: 'Hub de Projetos',
    title: 'Explore projetos e associados',
    description:
      'Filtre o Yuko Sprint Kit (Sprint #01), código comunitário MIT ou projetos associados com operação própria — como a DK Dimos.',
    href: '/projetos/',
    ctaLabel: 'Abrir /projetos/ →',
    tone: 'tonal-primary',
  },
  {
    kicker: 'Ecossistema',
    title: 'Conheça as 6 extensões',
    description:
      'Entenda como Place, Dev, Inline, Make, Work e Field organizam a comunidade sem criar burocracia desnecessária.',
    href: '/extensoes/',
    ctaLabel: 'Ver extensões →',
    tone: 'default',
  },
  {
    kicker: 'Código Aberto',
    title: 'Repositório oficial no GitHub',
    description:
      'Acompanhe o código deste portal, templates de sprint e futuros utilitários abertos publicados sob licença MIT.',
    href: GITHUB_REPO_URL,
    ctaLabel: 'Abrir GitHub ↗',
    tone: 'tonal-secondary',
    external: true,
  },
];
