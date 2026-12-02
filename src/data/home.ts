import { DISCORD_INVITE_URL } from './core';

export type StageLensId = 'fluxo' | 'rede' | 'blindagem';

export interface HeroMetric {
  value: string;
  label: string;
}

export interface ContinuityStageItem {
  index: number;
  kicker: string;
  stageLabel: string;
  title: string;
  body: string;
  defaultLens: StageLensId;
  lensNotes: Record<StageLensId, string>;
  ctaLabel?: string;
  ctaHref?: string;
}

export interface HomePillar {
  variant: 'arch' | 'xl' | 'soft';
  href: string;
  title: string;
  description: string;
  tag: string;
}

export interface AudienceCard {
  id: string;
  badge: string;
  title: string;
  description: string;
  bullets: string[];
  ctaLabel: string;
  ctaHref: string;
  ctaVariant: 'outline' | 'primary';
  featured: boolean;
  secondaryCtaLabel?: string;
  secondaryCtaHref?: string;
  secondaryExternal?: boolean;
}

export const HERO_METRICS: HeroMetric[] = [
  { value: '6 Etapas', label: 'Fluxo sem caixa-preta, da triagem ao suporte' },
  { value: '2+ Revisores', label: 'Nenhuma entrega passa com 1 parecer só' },
  { value: '5 dias úteis', label: 'Aviso prévio ou troca assistida sem travar' },
];

export const CONTINUITY_LENS_LABELS: Record<StageLensId, string> = {
  fluxo: 'Fluxo',
  rede: 'Rede',
  blindagem: 'Respaldo',
};

export const CONTINUITY_STAGES: ContinuityStageItem[] = [
  {
    index: 0,
    kicker: '01 · Triagem & Escopo',
    stageLabel: 'Escuta clara, sem caixa-preta',
    title: 'Da escuta ao combinado escrito',
    body: 'Via Yuko Field ou contato direto, avaliamos viabilidade, proporcionalidade e impacto antes de fechar um escopo enxuto e legível.',
    defaultLens: 'fluxo',
    lensNotes: {
      fluxo: 'Etapas 1–2 · Triagem via Yuko Field e critérios no papel',
      rede: 'Pedido acolhido com os 3 critérios antes da construção',
      blindagem: 'Escopo enxuto e critérios de aceitação por escrito',
    },
  },
  {
    index: 1,
    kicker: '02 · Casa Central',
    stageLabel: 'Zero código preso no PC local',
    title: 'Sem código local nem lock-in caro',
    body: 'Construímos no repositório central, com tecnologias maduras. Rejeitamos arquiteturas pesadas, nuvem cara e senhas ou código locais.',
    defaultLens: 'rede',
    lensNotes: {
      fluxo: 'Tecnologias maduras e modulares, fáceis de manter',
      rede: 'Etapa 3 · Repositório central, zero lock-in e zero código local',
      blindagem: 'Proibido manter código, credenciais ou dados no PC local',
    },
  },
  {
    index: 2,
    kicker: '03 · Pares & Staging',
    stageLabel: '2+ revisores e teste antes do ar',
    title: '2+ pareceres e staging obrigatório',
    body: 'Ninguém aprova com 1 parecer só: 2+ pares revisam segurança e LGPD. Se falhar nos testes (staging), volta direto ao executor.',
    defaultLens: 'blindagem',
    lensNotes: {
      fluxo: 'Aprovação coletiva antes de liberar para a empresa',
      rede: '2+ revisores independentes na mesma entrega (Peer Review)',
      blindagem: 'Etapas 4–5 · 2+ pares e staging com retorno se falhar',
    },
  },
  {
    index: 3,
    kicker: '04 · Troca Segura',
    stageLabel: 'Passagem de bastão organizada',
    title: 'Suporte nomeado e regra dos 5 dias',
    body: 'Após homologação há Suporte nomeado. Com aviso na issue/push ou inércia >5 dias úteis, acessos são revogados e outro par assume.',
    defaultLens: 'blindagem',
    lensNotes: {
      fluxo: 'Suporte nomeado pós-homologação pelo período combinado',
      rede: 'Afastamento programado na issue com push obrigatório',
      blindagem: 'Etapa 6 · Aviso na issue ou inércia >5 dias úteis → troca',
    },
    ctaLabel: 'Ver papéis e continuidade →',
    ctaHref: '/ciclo/#papeis',
  },
];

export const HOME_PILLARS: HomePillar[] = [
  {
    variant: 'arch',
    href: '/extensoes/',
    title: 'Extensões & Discord',
    description:
      'Field, Make, Dev, Work, Place e Inline funcionam como portas públicas integradas às seis frentes internas, apoiadas pela convivência diária, voluntária e autônoma da comunidade no Discord.',
    tag: 'Ver 6 extensões e Discord →',
  },
  {
    variant: 'xl',
    href: '/ciclo/',
    title: 'Ciclo de Entrega Assistida',
    description:
      'Fluxo engrenado em seis etapas sem caixa-preta: demanda e triagem, escopo sintético, construção no repositório central, revisão por 2+ pares, testes em staging com retorno ao executor e suporte nomeado.',
    tag: 'Explorar as 6 etapas →',
  },
  {
    variant: 'soft',
    href: '/governanca/',
    title: 'Simplicidade, Segurança & LGPD',
    description:
      'Tecnologias maduras contra lock-in em nuvem, defesa contra SQLi e XSS, HTTPS/TLS, Argon2/bcrypt e zero segredos no código. Na LGPD, une Controladora, Operador, Privacy by Design e zero dados reais em testes.',
    tag: 'Ver padrões e LGPD →',
  },
];

export const AUDIENCE_CARDS: AudienceCard[] = [
  {
    id: 'cardMicroempresa',
    badge: 'Microempresas Parceiras',
    title: 'Continuidade sem Caixa-Preta',
    description:
      'Acabe com o risco de código preso e abandono: você recebe tecnologia simples, sem lock-in caro em nuvem, com trabalho individual validado coletivamente pela rede.',
    bullets: [
      'Triagem honesta (Yuko Field ou direto): avaliamos viabilidade, proporcionalidade e impacto — com orientação clara se não couber',
      'Escopo enxuto e staging: testamos antes da homologação (se falhar, volta ao executor) com tecnologias maduras',
      'Chancela de 2+ revisores: nenhuma entrega vai ao ar com 1 parecer só e há Responsável de Suporte após o aceite',
      'LGPD na prática: sua empresa é a Controladora dos dados; dados reais são proibidos em dev e staging',
    ],
    ctaLabel: 'Ver as 6 etapas da entrega',
    ctaHref: '/ciclo/',
    ctaVariant: 'outline',
    featured: false,
  },
  {
    id: 'cardDesenvolvedor',
    badge: 'Desenvolvedores Independentes',
    title: 'Autonomia sem Isolamento',
    description:
      'Troque a sustentação solitária pela convivência diária, voluntária e autônoma no Discord — mantendo sua autonomia profissional sem vínculo empregatício ou societário.',
    bullets: [
      'DoD objetivo: linter na raiz, commits semânticos ligados à issue, HTTPS/TLS, Argon2/bcrypt e checagem contra SQLi/XSS e segredos no código',
      'Peer Review e LGPD: atue como Executor, Revisor (2+ pares) ou Suporte; opere sob instrução da Controladora, só com dados sintéticos',
      'Zero código local: repositório central e sincronização compulsória (push de branches, tarefas e decisões — sem senhas ou dados no PC)',
      'Afastamento programado ou 5 dias úteis: avise na issue ao sair; inércia >5 dias úteis gera revogação e reatribuição transitória',
    ],
    ctaLabel: 'Ver padrões & ética',
    ctaHref: '/governanca/',
    ctaVariant: 'primary',
    featured: true,
    secondaryCtaLabel: 'Entrar no Discord ↗',
    secondaryCtaHref: DISCORD_INVITE_URL,
    secondaryExternal: true,
  },
];
