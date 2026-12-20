import { type CardTone } from './core';

export interface ExtensionItem {
  name: string;
  tag: string;
  role: string;
  examples: string;
  tone: CardTone;
}

export interface FocusScopeItem {
  title: string;
  description: string;
  tag: string;
}

export interface DiscordChannelGroup {
  category: string;
  channels: string;
  purpose: string;
  visibility: string;
}

export interface DiscordRoleItem {
  role: string;
  description: string;
}

export interface StrategyPillar {
  title: string;
  description: string;
  tag: string;
}

export interface ControlRow {
  label: string;
  value: string;
}

export interface ManualSectionCard {
  id?: string;
  title: string;
  tone: CardTone;
  paragraphs?: string[];
  bullets?: string[];
  lineage?: Array<{ label: string; text: string }>;
  links?: Array<{ label: string; href: string; description: string }>;
  code?: string;
}

export type GlossaryCategory = 'identidade' | 'comunidade' | 'hub' | 'seguranca';

export interface GlossaryCategoryDef {
  id: 'todos' | GlossaryCategory;
  label: string;
}

export interface GlossaryTerm {
  term: string;
  definition: string;
  category: GlossaryCategory;
  tone?: CardTone;
}

export const BRAND_PILLARS: Array<{ name: string; origin: string; text: string; tone: CardTone }> = [
  {
    name: 'Yukon',
    origin: 'Canadá · Origem do nome',
    text: 'Território aberto, resiliência e capacidade prática de construir em ambientes exigentes.',
    tone: 'tonal-primary',
  },
  {
    name: 'Oslo',
    origin: 'Noruega · Forma visual',
    text: 'Minimalismo instrumental monocromático, limpeza nominal e comunicação sem ruído.',
    tone: 'default',
  },
  {
    name: 'Verona',
    origin: 'Itália · Memória',
    text: 'Respeito ao registro objetivo, à documentação enxuta e ao que é publicado de verdade.',
    tone: 'tonal-secondary',
  },
];

export const EXTENSIONS: ExtensionItem[] = [
  {
    name: 'Yuko Place',
    tag: 'Convivência & Cultura',
    role: 'Convivência diária, cultura gamer, calls, networking e retenção orgânica da comunidade.',
    examples: 'Discord principal, partidas, memes, achados do dia e eventos internos.',
    tone: 'tonal-primary',
  },
  {
    name: 'Yuko Dev',
    tag: 'Engenharia Aberta',
    role: 'Código limpo, padrões simples, templates web e cultura de repositório aberto.',
    examples: 'Repositórios MIT no GitHub, utilitários e revisões leves entre pares.',
    tone: 'default',
  },
  {
    name: 'Yuko Inline',
    tag: 'IA & Automação',
    role: 'Inteligência artificial aplicada, workflows contínuos, bots e ferramentas práticas.',
    examples: 'Agentes de IA, prompts, bots de Discord, fluxos n8n e scripts em linha.',
    tone: 'tonal-secondary',
  },
  {
    name: 'Yuko Make',
    tag: 'Design & Redes',
    role: 'Criação visual, interfaces, identidade minimalista e presença digital em formatos curtos.',
    examples: 'UI/UX, cortes de calls, vídeos curtos e registros build in public.',
    tone: 'default',
  },
  {
    name: 'Yuko Work',
    tag: 'Sprints Temporárias',
    role: 'Execução colaborativa em missões curtas (7 a 14 dias) com início, entrega e fechamento.',
    examples: 'Protótipos em equipe e projetos nascidos do #mural-de-ideias.',
    tone: 'tonal-tertiary',
  },
  {
    name: 'Yuko Field',
    tag: 'Pontes & Associados',
    role: 'Colabs entre comunidades, criadores e acolhimento de projetos associados independentes.',
    examples: 'Parcerias com outros servidores e integração de iniciativas como a DK Dimos.',
    tone: 'default',
  },
];

export const FOCUS_SCOPES: FocusScopeItem[] = [
  {
    title: 'IA & Automação',
    description:
      'Uso prático de agentes, coding assistido por IA, workflows, bots e prompts que resolvem tarefas reais no dia a dia.',
    tag: 'Yuko Inline',
  },
  {
    title: 'Desenvolvimento & Open Source',
    description:
      'Aplicações web enxutas, scripts, templates e ferramentas úteis sob licença MIT no GitHub.',
    tag: 'Yuko Dev',
  },
  {
    title: 'Design, Conteúdo & Redes',
    description:
      'Interfaces limpas, direção visual monocromática e build in public para compartilhar o que sai do lab.',
    tag: 'Yuko Make',
  },
  {
    title: 'Gaming & Discord BR',
    description:
      'Raiz histórica da comunidade: partidas, calls abertas e convivência casual que sustentam o vínculo diário.',
    tag: 'Yuko Place',
  },
];

export const REFERENCE_STRATEGY: StrategyPillar[] = [
  {
    title: 'GitHub como vitrine técnica',
    description:
      'Repositórios pequenos, documentados e sob licença MIT. Cada ferramenta publicada aponta de volta para o Discord como ponto de encontro.',
    tag: 'Hub, não Ilha',
  },
  {
    title: 'Build in Public',
    description:
      'Documentar o processo real em vez de prometer grandiosidade: o que construímos em um fim de semana, erros, comparativos honestos e demos curtas.',
    tag: 'Distribuição',
  },
  {
    title: 'Pontes entre servidores',
    description:
      'Parcerias leves com outras bolhas do Discord BR — noites de jogos, criação conjunta de bots e troca orgânica de projetos abertos.',
    tag: 'Yuko Field',
  },
  {
    title: 'Vitrine de projetos associados',
    description:
      'Visibilidade organizada para iniciativas independentes que orbitam o hub, como a DK Dimos, reforçando credibilidade pela execução.',
    tag: 'Ecossistema',
  },
];

export const DISCORD_ROLES: DiscordRoleItem[] = [
  { role: 'Core', description: 'Administração, manutenção do servidor, GitHub e coerência da marca.' },
  { role: 'Builder', description: 'Membro que já participou de ao menos uma sprint, revisão ou entrega publicada.' },
  { role: 'Criador', description: 'Atuação em design, vídeo, escrita, social media ou direção visual.' },
  { role: 'Parceiro', description: 'Integrante de projeto associado ou iniciativa convidada (ex.: DK Dimos).' },
  { role: 'Membro', description: 'Acesso geral à convivência, canais técnicos e fórum de ideias.' },
];

export const DISCORD_CHANNELS: DiscordChannelGroup[] = [
  {
    category: 'COMEÇAR',
    channels: '#boas-vindas · #regras · #anuncios',
    purpose: 'Apresentação da Yuko, conduta básica, links oficiais e avisos de sprints/eventos.',
    visibility: 'Público (leitura)',
  },
  {
    category: 'YUKO PLACE',
    channels: '#conversa · #jogos · #achados-e-midia · Voz: Sala 1, Sala 2, Jogatina / Stream',
    purpose: 'Convivência diária, partidas, referências, humor e calls abertas.',
    visibility: 'Membros',
  },
  {
    category: 'LAB & TECH',
    channels: '#dev · #ia-e-automacao · #design-e-redes · #showcase',
    purpose: 'Código, IA, prompts, UI/conteúdo e demonstrações feitas pela comunidade.',
    visibility: 'Membros',
  },
  {
    category: 'SPRINTS & PROJETOS',
    channels: '#mural-de-ideias (Fórum) · canais temporários · Voz: Coworking / Build',
    purpose: 'Propostas (Ideia, Buscando apoio, Em build, Lançado) e salas arquivadas ao encerrar.',
    visibility: 'Membros',
  },
  {
    category: 'PARCEIROS',
    channels: '#dk-dimos · Voz: Reunião DK Dimos',
    purpose: 'Espaços isolados para projetos associados com equipe e operação próprias.',
    visibility: 'Parceiro / Core',
  },
  {
    category: 'COORDENAÇÃO',
    channels: '#comando · #logs-e-bots · Voz: Sala Core',
    purpose: 'Manutenção interna, moderação e logs de automações.',
    visibility: 'Somente Core',
  },
];

export const CONTROL_TABLE: ControlRow[] = [
  { label: 'Documento', value: 'Manual Institucional da Yuko' },
  { label: 'Versão', value: '1.0 — Edição Inaugural (Refundação Definitiva)' },
  { label: 'Data de emissão', value: '20 de dezembro de 2026' },
  { label: 'Natureza', value: 'Referencial comunitário, laboratorial, cultural e operacional' },
  { label: 'Abrangência', value: 'Comunidade Yuko, Discord, repositórios MIT, sprints e projetos associados' },
  { label: 'Projeto associado de ref.', value: 'DK Dimos — sites e infraestrutura digital para microempresas' },
  { label: 'Licença comunitária', value: 'MIT (artefatos abertos produzidos sob a bandeira Yuko)' },
  { label: 'Classificação', value: 'Documento público de uso comunitário' },
];

export const MANUAL_ORIGINS: ManualSectionCard[] = [
  {
    id: 'premissa',
    title: 'Natureza, Premissa e Limites',
    tone: 'tonal-primary',
    paragraphs: [
      'A Yuko é uma comunidade brasileira e laboratório independente de construção digital em formato de hub de projetos. Une convivência diária no Discord com criação colaborativa de ferramentas abertas, IA aplicada e sprints curtas.',
      'Ela não é agência, software house ou intermediadora comercial B2B. A participação não cria vínculo societário, empregatício, exclusividade ou representação legal entre membros.',
    ],
  },
  {
    id: 'linhagem',
    title: 'Trajetória Real e Refundação v1.0',
    tone: 'default',
    lineage: [
      {
        label: 'Guildas & E-Sports',
        text: 'Base prática de pertencimento, organização de calls e retenção orgânica em comunidades online.',
      },
      {
        label: 'Fase NYX',
        text: 'Experimentação inicial em colaboração, divisão de frentes e identidade de grupo.',
      },
      {
        label: 'Fase Expliance',
        text: 'Amadurecimento documental, clareza de papéis, ética informacional e rigor mínimo.',
      },
      {
        label: 'Yuko v1.0',
        text: 'Edição inaugural definitiva: descarta o excesso burocrático anterior e assume o modelo sustentável de comunidade + laboratório + hub.',
      },
    ],
  },
  {
    id: 'hub',
    title: 'Modelo de Hub & Projeto Associado (DK Dimos)',
    tone: 'tonal-secondary',
    paragraphs: [
      'Projetos associados são iniciativas independentes hospedadas no ecossistema da Yuko. Eles mantêm identidade, posse, precificação, atendimento e contratos próprios — ocupando espaço isolado na categoria PARCEIROS do Discord e cartão identificado em /projetos/.',
      'A DK Dimos atua como projeto associado de referência, voltado à formulação de sites e infraestrutura digital de alta performance para micro e pequenas empresas.',
    ],
    links: [
      {
        label: 'Ver Hub de Projetos',
        href: '/projetos/',
        description: 'Catálogo com filtros para Open Source, Sprints e Associados.',
      },
      {
        label: 'Entrar no Discord',
        href: 'https://discord.gg/a3kSmBDxp3',
        description: 'Ponto de encontro diário da comunidade e acesso à área de parceiros.',
      },
    ],
  },
  {
    id: 'regras',
    title: 'Licença MIT, Segurança, LGPD e Conduta',
    tone: 'default',
    bullets: [
      'Licença MIT como padrão para código, bots e templates comunitários da Yuko; projetos associados mantêm titularidade própria.',
      'Zero segredos: proibido expor ou versionar tokens (GitHub, Vercel, Discord), chaves de API ou senhas. Use .env.example vazio.',
      'Dados sintéticos (LGPD — Lei nº 13.709/2018): nunca utilizar dados pessoais reais em desenvolvimento, testes ou demos públicas.',
      'Classificação simples antes de expor: Público, Interno, Restrito e Sensível.',
      'Convivência: crítica sempre à ideia ou ao código, nunca à pessoa. Conflitos seguem conversa direta → mediação pelo Core → moderação proporcional.',
    ],
    code: 'Licença: MIT · Segurança: .env.example · Dados sintéticos',
  },
];

export const ASSOCIATION_CRITERIA: string[] = [
  'Ter ao menos um responsável claro e ativo dentro do hub.',
  'Atuar em escopo compatível com tecnologia, IA, design, conteúdo digital ou cultura online.',
  'Respeitar as regras de convivência, sigilo e segurança (zero spam, golpes ou vazamento de dados).',
  'Aceitar explicitamente a separação nominal, visual e contratual em relação à marca principal Yuko.',
];

export const GLOSSARY_CATEGORIES: GlossaryCategoryDef[] = [
  { id: 'todos', label: 'Todos' },
  { id: 'identidade', label: 'Identidade' },
  { id: 'comunidade', label: 'Comunidade' },
  { id: 'hub', label: 'Hub & Projetos' },
  { id: 'seguranca', label: 'Licença & Segurança' },
];

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    term: 'Yuko (Yukon)',
    definition:
      'Nome derivado do território de Yukon, no Canadá. Representa espaço aberto, resiliência e capacidade prática de construção contínua.',
    category: 'identidade',
    tone: 'tonal-primary',
  },
  {
    term: 'Padrão Oslo',
    definition:
      'Diretriz visual monocromática (#fafafa / #0e1012 / #111315) com foco em clareza, contraste WCAG 2.2 AA e ausência de ruído.',
    category: 'identidade',
  },
  {
    term: 'Emblema Oficial',
    definition:
      'Ícone radial minimalista consolidado no Discord e no favicon do site, oficializado na v1.0 para usos compactos junto ou sem o wordmark "Yuko".',
    category: 'identidade',
  },
  {
    term: 'As 6 Extensões',
    definition:
      'Frentes organizadoras que mantêm o ecossistema sob a mesma marca: Place, Dev, Inline, Make, Work e Field.',
    category: 'identidade',
    tone: 'tonal-secondary',
  },
  {
    term: 'Regra 70/30',
    definition:
      'Equilíbrio operacional da comunidade: 70% convivência e retenção diária (Discord, jogos, calls) e 30% execução pública (um artefato aberto a cada 2–4 semanas).',
    category: 'comunidade',
    tone: 'tonal-primary',
  },
  {
    term: 'Builder',
    definition:
      'Membro que já contribuiu com entrega prática em sprint, código, ferramenta, automação ou revisão dentro do laboratório.',
    category: 'comunidade',
  },
  {
    term: 'Build in Public',
    definition:
      'Prática de compartilhar abertamente o processo, decisões, erros e resultados enquanto um projeto é construído.',
    category: 'comunidade',
  },
  {
    term: 'Hub, não Ilha',
    definition:
      'Estratégia de distribuição orgânica via GitHub MIT, redes curtas e parcerias leves com outros servidores do Discord BR.',
    category: 'comunidade',
  },
  {
    term: 'Hub de Projetos',
    definition:
      'Arquitetura comunitária que abriga no mesmo ambiente os experimentos abertos da Yuko e projetos independentes associados.',
    category: 'hub',
    tone: 'tonal-secondary',
  },
  {
    term: 'Projeto Associado',
    definition:
      'Iniciativa independente hospedada no ecossistema, com marca, decisões, atendimento e contratos próprios (ex.: DK Dimos).',
    category: 'hub',
    tone: 'tonal-primary',
  },
  {
    term: 'DK Dimos',
    definition:
      'Projeto associado de referência do hub, voltado à formulação de sites e infraestrutura digital de alta performance para microempresas.',
    category: 'hub',
  },
  {
    term: 'Sprint (Yuko Work)',
    definition:
      'Ciclo curto de construção colaborativa (em regra, 7 a 14 dias) organizado em 5 passos: Ideia, Grupo Rápido, Build Curto, Revisão Leve e Publicação.',
    category: 'hub',
  },
  {
    term: 'Licença MIT',
    definition:
      'Licença open-source permissiva adotada como padrão para projetos comunitários criados diretamente sob a bandeira Yuko.',
    category: 'seguranca',
    tone: 'tonal-tertiary',
  },
  {
    term: 'Zero Segredos',
    definition:
      'Regra obrigatória proibindo tokens, senhas ou chaves de API em código, canais abertos ou notas sincronizadas. Use variáveis de ambiente e .env.example vazio.',
    category: 'seguranca',
  },
  {
    term: 'Dados Sintéticos (LGPD)',
    definition:
      'Em respeito à Lei nº 13.709/2018, desenvolvimento, testes e demonstrações nunca devem usar dados pessoais reais de terceiros.',
    category: 'seguranca',
  },
];
