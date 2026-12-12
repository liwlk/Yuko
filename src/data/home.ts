import { DISCORD_INVITE_URL } from './core';

export interface HeroMetric {
  value: string;
  label: string;
}

export interface HeroTrustSeal {
  label: string;
}

export interface GovernanceSummaryLink {
  badge: string;
  title: string;
  description: string;
  href: string;
  ctaLabel: string;
}

export interface ContinuityStageItem {
  index: number;
  kicker: string;
  stageLabel: string;
  title: string;
  body: string;
  stageSummary: string;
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
  ctaExternal?: boolean;
  featured: boolean;
  secondaryCtaLabel?: string;
  secondaryCtaHref?: string;
  secondaryExternal?: boolean;
}

export interface FaqLink {
  label: string;
  href: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  links?: readonly FaqLink[];
}

export const HERO_METRICS: HeroMetric[] = [
  { value: '6 Etapas', label: 'Fluxo sem caixa-preta, da triagem ao suporte' },
  { value: '2+ Revisores', label: 'Nenhuma entrega passa com 1 parecer só' },
  { value: '5 dias úteis', label: 'Aviso prévio ou troca assistida sem travar' },
];

export const HERO_TRUST_SEALS: HeroTrustSeal[] = [
  { label: 'Código mediante quitação e domínio da empresa' },
  { label: '2+ revisores independentes' },
  { label: 'Testes com dados sintéticos (LGPD)' },
  { label: 'Desligamento assistido sem vendor lock-in' },
];

export const HOME_GOVERNANCE_LINKS: GovernanceSummaryLink[] = [
  {
    badge: 'Arquitetura · DoD',
    title: 'Código simples, sem lock-in',
    description:
      'Tecnologias maduras, linter, commits semânticos e repositório central sob titularidade da empresa.',
    href: '/governanca/#arquitetura',
    ctaLabel: 'Ver DoD e arquitetura →',
  },
  {
    badge: 'Segurança · §10.5',
    title: 'Defesa contra SQLi, XSS e segredos',
    description:
      'HTTPS/TLS, Argon2/bcrypt, arquivo .env.example e auditoria automatizada de dependências.',
    href: '/governanca/#seguranca',
    ctaLabel: 'Ver padrões de segurança →',
  },
  {
    badge: 'LGPD · §13.3',
    title: 'Controladora, Operador e dados sintéticos',
    description:
      'A microempresa decide o uso dos dados; desenvolvimento e staging usam apenas dados fictícios.',
    href: '/governanca/#privacidade',
    ctaLabel: 'Ver regras de LGPD →',
  },
  {
    badge: 'Ética · §1.2',
    title: 'Mediação técnica e autonomia',
    description:
      'Convivência voluntária no Discord sem vínculo empregatício e mediação de conflitos em 3 passos.',
    href: '/governanca/#etica',
    ctaLabel: 'Ver mediação e ética →',
  },
];

export const CONTINUITY_STAGES: ContinuityStageItem[] = [
  {
    index: 0,
    kicker: '01 · Triagem & Escopo',
    stageLabel: 'Escuta clara, sem caixa-preta',
    title: 'Da escuta ao combinado escrito',
    body: 'Via Yuko Field (frente de campo) ou acolhimento na rede, avaliamos viabilidade, criticidade operacional e risco antes de fechar um escopo enxuto e legível.',
    stageSummary: 'Etapas 1–2 · Triagem com critérios objetivos antes da construção',
  },
  {
    index: 1,
    kicker: '02 · Casa Central',
    stageLabel: 'Código sempre no repositório central',
    title: 'Sem código local nem lock-in caro',
    body: 'Construímos no repositório central, com tecnologias maduras. Rejeitamos arquiteturas pesadas, nuvem cara e senhas ou código salvos apenas no computador local.',
    stageSummary: 'Etapa 3 · Repositório central compartilhado, sem lock-in e sem código local',
  },
  {
    index: 2,
    kicker: '03 · Pares & Staging',
    stageLabel: '2+ revisores e teste antes do ar',
    title: '2+ pareceres e staging obrigatório',
    body: 'Ninguém aprova com 1 parecer só: 2+ pares revisam segurança e LGPD. Se falhar no staging (ambiente de testes), volta direto ao executor.',
    stageSummary: 'Etapas 4–5 · Peer Review (revisão por 2+ pares) e testes em staging antes do aceite',
  },
  {
    index: 3,
    kicker: '04 · Troca Segura',
    stageLabel: 'Passagem de bastão organizada',
    title: 'Suporte nomeado e 5 dias úteis',
    body: 'Após homologação há Suporte nomeado. Com aviso na issue (registro da tarefa) ou inércia por mais de 5 dias úteis, acessos são revogados e outro par assume.',
    stageSummary: 'Etapa 6 · Aviso na issue ou inércia por mais de 5 dias úteis gera troca assistida',
    ctaLabel: 'Ver papéis e continuidade →',
    ctaHref: '/ciclo/#papeis',
  },
];

export const HOME_PILLARS: HomePillar[] = [
  {
    variant: 'arch',
    href: '/extensoes/',
    title: 'Extensões & Rede Discord',
    description:
      'Seis portas públicas — Field (campo), Make (criação), Dev (engenharia), Work (entrega), Place (espaço comunitário) e Inline (automações) — integradas às frentes internas e à convivência voluntária e autônoma no Discord.',
    tag: 'Ver 6 extensões e Discord →',
  },
  {
    variant: 'xl',
    href: '/ciclo/',
    title: 'Ciclo de Entrega Assistida',
    description:
      'Fluxo em seis etapas sem caixa-preta: triagem, escopo sintético, construção no repositório central, revisão por 2+ pares, testes em staging (ambiente de testes) com retorno ao executor e suporte nomeado.',
    tag: 'Explorar as 6 etapas →',
  },
  {
    variant: 'soft',
    href: '/governanca/',
    title: 'Simplicidade, Segurança & LGPD',
    description:
      'Tecnologias maduras sem dependência de nuvem (lock-in), defesa contra SQLi e XSS (injeção e scripts maliciosos), HTTPS/TLS, Argon2/bcrypt e sem segredos no código. Na LGPD, une Controladora, Operador e dados sintéticos em testes.',
    tag: 'Ver padrões e LGPD →',
  },
];

export const AUDIENCE_CARDS: AudienceCard[] = [
  {
    id: 'cardMicroempresa',
    badge: 'Microempresas Parceiras',
    title: 'Continuidade sem Caixa-Preta',
    description:
      'Receba tecnologia simples sob sua titularidade mediante quitação, com Assinatura Mensal (e Termo Aditivo para módulos sob medida), sem dependência cara de fornecedor (sem lock-in) e com validação coletiva pela rede.',
    bullets: [
      'Triagem honesta (Yuko Field — frente de escuta — ou acolhimento na rede): avaliamos viabilidade, criticidade e risco antes de iniciar',
      'Escopo enxuto e staging (ambiente de testes): validamos antes da homologação (aprovação final pela empresa); se falhar, volta ao executor',
      'Chancela de 2+ revisores e Suporte nomeado: nenhuma entrega vai ao ar com 1 parecer só e há desligamento assistido sem retenção de código ou dados',
      'LGPD na prática: sua empresa atua como Controladora (quem define o uso dos dados); dados reais são proibidos em desenvolvimento e staging',
    ],
    ctaLabel: 'Preparar pedido no simulador',
    ctaHref: '#simulador',
    ctaVariant: 'primary',
    featured: false,
    secondaryCtaLabel: 'Ver Ciclo e Modelo',
    secondaryCtaHref: '/ciclo/',
    secondaryExternal: false,
  },
  {
    id: 'cardDesenvolvedor',
    badge: 'Desenvolvedores Independentes',
    title: 'Autonomia sem Isolamento',
    description:
      'Troque a sustentação solitária pela convivência diária, voluntária e autônoma no Discord — mantendo sua autonomia profissional sem vínculo empregatício ou societário.',
    bullets: [
      'DoD (Critério de Pronto) objetivo: linter (verificador automático) na raiz, commits semânticos (padronizados) ligados à issue (registro da tarefa), HTTPS/TLS, Argon2/bcrypt e checagem contra SQLi/XSS e segredos no código',
      'Peer Review (revisão por pares) e LGPD: atue como Executor, Revisor (2+ pares) ou Suporte; opere sob instrução da Controladora usando apenas dados sintéticos',
      'Sem código preso no computador local: repositório central obrigatório e sincronização contínua por push (envio de branches, tarefas e decisões, sem senhas no PC)',
      'Afastamento programado ou 5 dias úteis: avise na issue ao precisar sair; inércia por mais de 5 dias úteis gera revogação de acessos e reatribuição transitória',
    ],
    ctaLabel: 'Entrar no Discord ↗',
    ctaHref: DISCORD_INVITE_URL,
    ctaVariant: 'primary',
    ctaExternal: true,
    featured: false,
    secondaryCtaLabel: 'Ver padrões & DoD',
    secondaryCtaHref: '/governanca/',
    secondaryExternal: false,
  },
];

export const HOME_FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-modelo-comercial',
    question: 'Como funciona a cobrança e por que não há valores fixos em R$ no site?',
    answer:
      'Pelo Termo v1.0, o atendimento segue o modelo de Assinatura Mensal (Mensalidade-Base), paga diretamente à pessoa desenvolvedora contratada (Pix, boleto ou transferência), cobrindo implantação da solução-base, manutenção preventiva e corretiva, atualizações leves combinadas e apoio com domínio e HTTPS. Demandas complexas ou módulos sob medida entram por Termo Aditivo com orçamento próprio. Como cada escopo varia e o acordo é bilateral, o site não publica tabela fixa em reais.',
    links: [
      { label: 'Modelo comercial no Ciclo', href: '/ciclo/#modelo-comercial' },
      { label: 'Resumo do Termo v1.0', href: '/manual/#termo' },
    ],
  },
  {
    id: 'faq-contrato-bilateral',
    question: 'Quem assina o contrato e qual é o papel jurídico da Yuko?',
    answer:
      'O contrato é estritamente bilateral entre a Microempresa (Contratante) e a pessoa desenvolvedora executora (Contratada). A Yuko é uma comunidade técnica em implantação gradual que oferece chancela metodológica, revisão por 2+ pares, auditoria do manual e mediação técnica amigável — não figura como fornecedora jurídica nem assume solidariedade civil, trabalhista, societária ou tributária. Desenvolvedores atuam de forma voluntária e autônoma, sem vínculo empregatício.',
    links: [
      { label: 'Resumo do Termo v1.0', href: '/manual/#termo' },
      { label: 'Mediação ética e autonomia', href: '/governanca/#etica' },
    ],
  },
  {
    id: 'faq-titularidade-saida',
    question: 'Quem é dono do domínio, servidor e código-fonte se a parceria terminar?',
    answer:
      'Domínios, servidores e contas de terceiros permanecem sempre sob titularidade da microempresa. Mediante quitação regular, o código-fonte original feito sob medida pertence exclusivamente à empresa contratante (§9.1), enquanto bibliotecas e componentes comunitários adotam a licença MIT com uso gratuito, permanente e irrevogável para aquela solução (§9.2). A rescisão ocorre sem multa punitiva mediante o aviso prévio formal combinado em contrato (§8.1) e inclui Desligamento Assistido sem vendor lock-in (§8.3): entrega de código compactado, esquema de banco, dados brutos, acessos, DNS e roteiro de transição (material orientativo, não substitui assessoria jurídica, §12.1).',
    links: [
      { label: 'Titularidade e saída no Termo v1.0', href: '/manual/#termo' },
      { label: 'Arquitetura sem lock-in', href: '/governanca/#arquitetura' },
    ],
  },
  {
    id: 'faq-suporte-continuidade',
    question: 'Como funciona o suporte após o lançamento e o que acontece se quem desenvolveu precisar sair?',
    answer:
      'Durante toda a vigência da assinatura mensal ativa, a correção de defeitos técnicos e inconformidades não tem cobrança extra, seguindo os canais e janelas combinados no contrato bilateral. Como o código fica em repositório central desde o início, se o responsável precisar se afastar com aviso na issue (registro da tarefa) ou permanecer inerte por mais de 5 dias úteis, os acessos são revogados e outro par da rede assume a continuidade de forma assistida.',
    links: [
      { label: 'Papéis e troca assistida', href: '/ciclo/#papeis' },
      { label: 'Glossário v1.0', href: '/manual/#glossario' },
    ],
  },
  {
    id: 'faq-triagem-prazos',
    question: 'Todo pedido enviado é aceito e existe prazo fixo de resposta na triagem?',
    answer:
      'Não há aceite automático nem SLA ou prazo fixo publicado para a primeira resposta nesta fase de implantação gradual (§1.3). Na triagem (§8.1), um pedido pode ser formalmente recusado por 4 critérios objetivos: (1) falta de aderência ao escopo enxuto ou ao Manual v1.0; (2) indisponibilidade voluntária da rede (sem Executor ou 2+ Revisores na stack); (3) criticidade operacional incompatível com a capacidade voluntária; ou (4) risco técnico elevado, dependência proprietária (lock-in) ou desconformidade com a LGPD. Em caso de recusa ou repriorização, a rede informa com transparência e oferece orientação técnica.',
    links: [
      { label: 'Critérios de triagem e recusa', href: '/ciclo/#triagem' },
      { label: 'Glossário v1.0', href: '/manual/#glossario' },
    ],
  },
  {
    id: 'faq-entrada-sem-discord',
    question: 'Não uso Discord ou tenho dúvidas sobre privacidade no simulador: como proceder?',
    answer:
      'O simulador monta o resumo 100% no seu navegador sem envio automático, e você não deve inserir CPF, senhas ou dados pessoais de clientes. Após gerar o resumo local, há um canal complementar opcional via /api/triagem mediante marcação explícita de consentimento LGPD para emitir protocolo inicial (com guarda anti-PII), mantendo o fallback permanente: baixar o arquivo .txt ou copiar o texto para encaminhar via Yuko Field, indicação de participante ou nos Canais Institucionais e Gerais do Discord (§8.1).',
    links: [
      { label: 'Privacidade e LGPD', href: '/governanca/#privacidade' },
      { label: 'Canais na Rede Discord', href: '/extensoes/#discord' },
    ],
  },
  {
    id: 'faq-entrada-desenvolvedores',
    question: 'Como desenvolvedores independentes ingressam e são habilitados para revisão 2+ na rede?',
    answer:
      'O ingresso é voluntário e gratuito pelos Canais Institucionais e Gerais do servidor da Yuko no Discord (ou via envio da ficha no simulador). Participantes escolhem atuar como Executor, Revisor (mínimo de 2+ pares por entrega) ou Suporte, seguindo o DoD (Critério de Pronto §10.2–10.5): repositório central sem código ou senhas locais, linter (verificador automático), commits semânticos (incluindo feat, fix, refactor, chore e docs), arquivo modelo .env.example, auditoria automatizada de dependências antes de encerrar testes e proibição de dados reais de clientes fora da produção. Para atuar como revisor 2+, exige-se: domínio comprovado da stack, adesão ao Manual v1.0 e DoD, independência em relação ao Executor do projeto e validação técnica por pares.',
    links: [
      { label: 'Critérios de papéis e revisão 2+', href: '/ciclo/#papeis' },
      { label: 'DoD e arquitetura', href: '/governanca/#arquitetura' },
      { label: 'Segurança de código e dependências', href: '/governanca/#seguranca' },
      { label: 'Ética e autonomia sem vínculo', href: '/governanca/#etica' },
    ],
  },
];
