import type { CardTone } from './core';

export interface IdentityItem {
  title: string;
  description: string;
}

export interface ExtensionItem {
  name: string;
  description: string;
  code: string;
  tone: CardTone;
}

export interface FrontItem {
  title: string;
  description: string;
}

export interface DiscordChannelItem {
  title: string;
  description: string;
  kind: 'channel' | 'guideline';
}

export interface CycleStage {
  title: string;
  description: string;
  code: string;
  tone: CardTone;
}

export interface RoleItem {
  title: string;
  description: string;
  tone: CardTone;
}

export interface ContinuityRule {
  title: string;
  description: string;
  tone: CardTone;
}

export interface CommercialHighlight {
  title: string;
  description: string;
  code: string;
  tone: CardTone;
}

export interface SecurityCard {
  title: string;
  description: string;
  code: string;
}

export interface ControlRow {
  label: string;
  value: string;
}

export interface ManualOriginLink {
  label: string;
  href: string;
  description: string;
}

export interface ManualOriginLinhagemItem {
  label: string;
  text: string;
}

export interface ManualOriginCard {
  id?: string;
  title: string;
  tone: CardTone;
  code?: string;
  paragraphs?: string[];
  lineage?: ManualOriginLinhagemItem[];
  links?: ManualOriginLink[];
}

export interface CycleSummaryPoint {
  badge: string;
  title: string;
  description: string;
  tone: CardTone;
}

export interface GovernanceDeepLink {
  topic: string;
  summary: string;
  href: string;
  label: string;
}

export interface ContrastItem {
  badge: string;
  title: string;
  description: string;
  tone: CardTone;
}

export interface IllustrativeDemandExample {
  badge: string;
  title: string;
  scenario: string;
  extensionsFlow: string;
  frontsFlow: string;
  disclaimer: string;
}

export type GlossaryTone = 'default' | 'primary' | 'secondary' | 'tertiary';
export type GlossaryCategory = 'operacao' | 'papeis' | 'engenharia' | 'governanca';

export interface GlossaryTerm {
  term: string;
  definition: string;
  category: GlossaryCategory;
  tone?: GlossaryTone;
}

export const GLOSSARY_CATEGORIES: ReadonlyArray<{
  id: 'todos' | GlossaryCategory;
  label: string;
}> = [
  { id: 'todos', label: 'Todos' },
  { id: 'operacao', label: 'Ciclo & Operação' },
  { id: 'papeis', label: 'Papéis & Continuidade' },
  { id: 'engenharia', label: 'Qualidade & Segurança' },
  { id: 'governanca', label: 'LGPD, Termo & Marca' },
];

/* ==========================================================================
   Extensões, Frentes & Comunidade (/extensoes/)
   ========================================================================== */

export const LINEAGE_STAGES: IdentityItem[] = [
  {
    title: 'Fase NYX (Experimentação)',
    description:
      'Ponto de partida focado em testar métodos colaborativos e conectar talentos técnicos em torno de problemas reais.',
  },
  {
    title: 'Fase Expliance (Sistematização)',
    description:
      'Etapa em que regras, processos e frentes técnicas ganharam forma organizada e padrões replicáveis.',
  },
  {
    title: 'Yuko (Síntese Enxuta)',
    description:
      'O ponto de chegada que corta burocracia excessiva mantendo rigor técnico, clareza pública e rastreabilidade.',
  },
];

export const IDENTITY_PILLARS: IdentityItem[] = [
  {
    title: 'Yukon (Canadá)',
    description:
      'Inspira o nome Yuko com resiliência, vastidão exploratória e firmeza prática para encarar desafios reais sem atalhos frágeis.',
  },
  {
    title: 'Oslo (Noruega)',
    description:
      'Traz minimalismo radical, clareza objetiva, ausência de ruídos visuais e nomes diretos que qualquer pessoa entende de primeira.',
  },
  {
    title: 'Verona (Itália)',
    description:
      'Representa solidez histórica, caráter perene, capricho no acabamento e respeito ao registro formal de cada entrega.',
  },
];

export const VISUAL_RULES: IdentityItem[] = [
  {
    title: 'Marca Monocromática',
    description:
      'A identidade oficial da Yuko adota preto, branco e gradações neutras (semente padrão Monocromático Oslo) para assegurar alto contraste e neutralidade institucional.',
  },
  {
    title: 'Tipografia & Símbolo',
    description:
      'Palavra "Yuko" em destaque tipográfico acompanhada pelo emblema geométrico de quatro pétalas sem ornamentos que prejudiquem a leitura.',
  },
  {
    title: 'Interface Adaptativa',
    description:
      'No portal web, além do padrão Monocromático Oslo, oferecemos paletas opcionais acessíveis (Terracota, Botânico, Oceânico e Ameixa) preservando o contraste WCAG.',
  },
];

export const EXTENSIONS_LIST: ExtensionItem[] = [
  {
    name: 'Yuko Field',
    description:
      'Prospecção e imersão na rotina da microempresa para validar o contexto real antes de propor qualquer tecnologia.',
    code: 'prospecção & escuta',
    tone: 'default',
  },
  {
    name: 'Yuko Dev',
    description:
      'Engenharia, arquitetura simples, escrita de código limpo, revisão entre pares e integração entre ferramentas.',
    code: 'engenharia & código',
    tone: 'tonal-primary',
  },
  {
    name: 'Yuko Make',
    description:
      'Prototipagem ágil, desenho de interfaces fáceis de usar e cuidado visual de cada solução.',
    code: 'prototipagem & visual',
    tone: 'default',
  },
  {
    name: 'Yuko Place',
    description:
      'Espaço comunitário de acolhimento para integração de membros, troca técnica e repositórios coletivos.',
    code: 'espaço comunitário',
    tone: 'tonal-secondary',
  },
  {
    name: 'Yuko Work',
    description:
      'Governança operacional, combinados escritos, divisão clara de papéis e acompanhamento dos prazos.',
    code: 'governança & entregas',
    tone: 'default',
  },
  {
    name: 'Yuko Inline',
    description:
      'Automações internas e rotinas de apoio para manter o fluxo contínuo e dar produtividade aos projetos.',
    code: 'automações internas',
    tone: 'tonal-tertiary',
  },
];

export const EXTENSIONS = EXTENSIONS_LIST;

export const INTERNAL_FRONTS: FrontItem[] = [
  {
    title: 'Organização e Execução',
    description:
      'Enquadramento justo dos pedidos, prazos combinados com transparência e cumprimento do que foi acordado.',
  },
  {
    title: 'Tecnologia e Desenvolvimento',
    description:
      'Construção do sistema com tecnologias maduras e sem lock-in em nuvem, automações úteis e publicação revisada.',
  },
  {
    title: 'Inteligência e Avaliação',
    description:
      'Análise de viabilidade e impacto da solução, comparação de ferramentas e apoio direto às decisões da empresa.',
  },
  {
    title: 'Gestão e Colaboração Multidisciplinar',
    description:
      'Sintonia entre quem programa, quem prototipa interfaces, infraestrutura simples e suporte nomeado.',
  },
  {
    title: 'Integridade Informacional',
    description:
      'Preservação do histórico na ficha do projeto, guias simples de uso e controle rastreável das versões.',
  },
  {
    title: 'Governança e Segurança',
    description:
      'Conduta ética, proteção contra falhas comuns de código, cuidado com dados na LGPD e critérios de qualidade.',
  },
];

export const FRONTS = INTERNAL_FRONTS;

export const EXTENSIONS_VS_FRONTS: ContrastItem[] = [
  {
    badge: 'portas públicas · marca',
    title: '6 Extensões da marca Yuko',
    description:
      'São os pontos de contato e ferramentas visíveis para microempresas e desenvolvedores (Field, Dev, Make, Place, Work e Inline) em implantação gradual.',
    tone: 'tonal-primary',
  },
  {
    badge: 'bastidores · técnica',
    title: '6 Frentes internas de atuação',
    description:
      'São as disciplinas técnicas combinadas nos bastidores de cada entrega — de organização e código sem lock-in a integridade informacional e LGPD.',
    tone: 'default',
  },
];

export const ILLUSTRATIVE_DEMAND_EXAMPLE: IllustrativeDemandExample = {
  badge: 'exemplo ilustrativo · cenário fictício',
  title: 'Exemplo ilustrativo de demanda: Agenda & Pedidos',
  scenario:
    'Cenário hipotético de uma oficina ou comércio local fictício que precisa organizar agendamentos de atendimento e fila simples de pedidos em um sistema web enxuto.',
  extensionsFlow:
    'Yuko Field escuta a rotina e valida a necessidade; Yuko Make prototipa telas fáceis de usar; Yuko Dev constrói o código modular com revisão por 2+ pares; Yuko Work mantém o combinado escrito e os prazos na ficha.',
  frontsFlow:
    'Organização e Execução enquadra o escopo; Tecnologia e Desenvolvimento entrega sem lock-in em nuvem; Integridade Informacional registra decisões e guia de uso; Governança e Segurança aplica controle de acesso e dados sintéticos na LGPD.',
  disclaimer:
    'Exemplo estritamente ilustrativo, sem vínculo com clientes reais, sem preços publicados e sem canais diretos de contato.',
};

export const DISCORD_CHANNELS: DiscordChannelItem[] = [
  {
    title: 'Canais Institucionais e Gerais',
    description:
      'avisos da comunidade, orientações do manual, recepção inicial e boas-vindas a novos membros.',
    kind: 'channel',
  },
  {
    title: 'Canais de Conhecimento Técnico',
    description:
      'troca aberta sobre linguagens, arquitetura enxuta, segurança e ajuda mútua no dia a dia.',
    kind: 'channel',
  },
  {
    title: 'Canais Temporários de Projetos Ativos',
    description:
      'espaços criados sob demanda enquanto cada projeto está ativo para alinhar tarefas, revisões e prazos.',
    kind: 'channel',
  },
  {
    title: 'Participação Voluntária & Conduta Construtiva',
    description:
      'Atuação voluntária, autônoma e sem vínculo empregatício ou societário — guiada por convivência respeitosa, objetividade técnica e ambiente livre de abusos ou discriminação.',
    kind: 'guideline',
  },
];

/* ==========================================================================
   Ciclo de Entrega Assistida, Papéis, Rastreabilidade & Termo v1.0 (/ciclo/)
   ========================================================================== */

export const CYCLE_SUMMARY_POINTS: CycleSummaryPoint[] = [
  {
    badge: 'ponto 01 · 6 etapas',
    title: 'Da triagem ao suporte nomeado',
    description:
      'A esteira percorre 6 etapas rastreáveis: entrada e triagem, escopo escrito, construção modular, revisão por 2+ pares, testes em staging e entrega com suporte.',
    tone: 'default',
  },
  {
    badge: 'ponto 02 · quem participa',
    title: 'Executor + 2+ Revisores + Responsável de Suporte',
    description:
      'Nenhuma entrega depende de uma única pessoa: quem constrói é conferido por 2+ pares independentes e há um responsável nomeado para acompanhar a estabilização.',
    tone: 'tonal-primary',
  },
  {
    badge: 'ponto 03 · termo v1.0',
    title: 'Quando o modelo bilateral entra na conversa',
    description:
      'O Termo v1.0 só é alinhado após a triagem de viabilidade e a definição do escopo escrito — sem valores fixos publicados no portal e sem lock-in.',
    tone: 'tonal-secondary',
  },
];

export const CYCLE_GOVERNANCE_LINKS: Record<
  'arquitetura' | 'seguranca' | 'privacidade' | 'etica',
  GovernanceDeepLink
> = {
  arquitetura: {
    topic: 'DoD & Arquitetura Simples',
    summary:
      'Commits semânticos vinculados à issue, linters na raiz, tecnologias maduras (Node.js/TypeScript, Python, Go, PHP moderno, PostgreSQL/MySQL/SQLite) e entrega sem lock-in em nuvem.',
    href: '/governanca/#arquitetura',
    label: 'Qualidade & Arquitetura (/governanca/#arquitetura)',
  },
  seguranca: {
    topic: 'Segurança Técnica (§10.5)',
    summary:
      'Consultas parametrizadas contra SQLi, higienização contra XSS, HTTPS/TLS, hash Argon2/bcrypt, modelo .env.example sem segredos no código e auditoria automatizada de dependências.',
    href: '/governanca/#seguranca',
    label: 'Segurança de Código (/governanca/#seguranca)',
  },
  privacidade: {
    topic: 'Privacidade & LGPD (§13.3)',
    summary:
      'Microempresa como Controladora e desenvolvedores como Operadores técnicos, Privacy by Design com coleta mínima e Regra de Ouro sem dados reais em desenvolvimento ou staging.',
    href: '/governanca/#privacidade',
    label: 'LGPD & Regra de Ouro (/governanca/#privacidade)',
  },
  etica: {
    topic: 'Mediação Ética & Autonomia (§1.2 & §13.4)',
    summary:
      'Resolução de impasses em 3 passos (diálogo direto, mediação por pares e decisão coletiva) com participação autônoma, sem vínculo empregatício ou societário.',
    href: '/governanca/#etica',
    label: 'Mediação & Autonomia (/governanca/#etica)',
  },
};

export const CYCLE_STAGES: CycleStage[] = [
  {
    title: 'Demanda — Entrada & Triagem',
    description:
      'Entra pela Yuko Field, indicação ou Discord. Avaliamos viabilidade, criticidade operacional e impacto; se não couber, orientamos.',
    code: 'etapa 01 · triagem',
    tone: 'default',
  },
  {
    title: 'Escopo & Critérios do Pronto',
    description:
      'O executor registra um documento sintético do pronto (escopo escrito + critérios de aceitação) antes de escrever código.',
    code: 'etapa 02 · combinado',
    tone: 'default',
  },
  {
    title: 'Construção Modular',
    description:
      'Código modular com tecnologias maduras no repositório central, ligado à ficha (issue), com linter e commits semânticos.',
    code: 'etapa 03 · construção',
    tone: 'default',
  },
  {
    title: 'Revisão por 2+ Pares',
    description:
      'Pelo menos 2 desenvolvedores independentes (Peer Review) conferem segurança, legibilidade e o cumprimento fiel do combinado.',
    code: 'etapa 04 · peer review',
    tone: 'tonal-secondary',
  },
  {
    title: 'Testes & Homologação',
    description:
      'Testamos funções, celular e velocidade em staging (dados sintéticos). Se falhar, volta direto ao executor antes do ar.',
    code: 'etapa 05 · staging',
    tone: 'default',
  },
  {
    title: 'Entrega & Suporte',
    description:
      'Homologação final com a microempresa e nomeação oficial do Responsável de Suporte pelo período combinado.',
    code: 'etapa 06 · liberação',
    tone: 'tonal-tertiary',
  },
];

export const TRIAGE_VIABILITY: IdentityItem[] = [
  {
    title: 'Aderência Temática & Proporcionalidade',
    description:
      'Escopo compatível com uma entrega enxuta e critérios objetivos, recusando demandas de complexidade desproporcional.',
  },
  {
    title: 'Capacidade Operacional Disponível',
    description:
      'Disponibilidade real de quem vai construir e de 2+ revisores que dominem a tecnologia necessária.',
  },
  {
    title: 'Impacto Prático no Negócio',
    description:
      'Problema concreto do dia a dia com ganho operacional direto para a rotina da microempresa.',
  },
];

export const TRIAGE_PRIORITIZATION: IdentityItem[] = [
  {
    title: 'Nível de Criticidade Operacional',
    description:
      'Urgência objetiva de gargalos que travam ou comprometem a operação central da microempresa.',
  },
  {
    title: 'Maturidade do Problema',
    description:
      'Clareza das regras de negócio e facilidade de traduzir a necessidade em critérios objetivos de aceitação.',
  },
  {
    title: 'Risco Técnico & Dependências Externas',
    description:
      'Menor dependência de serviços de terceiros instáveis, nuvens caras ou riscos regulatórios complexos.',
  },
];

export const TRIAGE_REFUSAL_CRITERIA: IdentityItem[] = [
  {
    title: 'Aderência ao escopo e ao Manual',
    description:
      'Recusamos pedidos fora do escopo enxuto da comunidade ou incompatíveis com os critérios objetivos do Manual v1.0 (§8.1).',
  },
  {
    title: 'Disponibilidade voluntária da rede',
    description:
      'Sem Executor e 2+ Revisores voluntários disponíveis na stack necessária, o pedido não é assumido e recebe orientação transparente.',
  },
  {
    title: 'Criticidade incompatível',
    description:
      'Demandas com exigência emergencial contínua ou SLA rígido incompatível com a implantação gradual voluntária (§1.3) não são admitidas.',
  },
  {
    title: 'Risco técnico ou LGPD',
    description:
      'Dependências proprietárias instáveis, vendor lock-in ou exposição de dados incompatível com Privacy by Design e LGPD (§13.3) inviabilizam a entrada.',
  },
];

export const TRIAGE_CRITERIA: IdentityItem[] = [...TRIAGE_VIABILITY, ...TRIAGE_PRIORITIZATION];

export const CYCLE_ROLES: RoleItem[] = [
  {
    title: 'Desenvolvedor Executor (Executor / Lead)',
    description:
      'Lidera a entrega na prática: fecha o documento sintético do pronto, constrói no repositório central e alinha ajustes com revisores e empresa.',
    tone: 'default',
  },
  {
    title: 'Desenvolvedores Revisores (2+ Revisores)',
    description:
      'Pelo menos 2 colegas independentes do Executor, habilitados por domínio da stack, adesão ao Manual v1.0 e DoD (§10.2–10.5) e validação por pares, conferem segurança, LGPD e aderência ao combinado.',
    tone: 'tonal-primary',
  },
  {
    title: 'Responsável de Suporte',
    description:
      'Profissional nomeado na homologação para acompanhar a estabilização pós-entrega, orientar o uso e coordenar transições no período combinado.',
    tone: 'tonal-secondary',
  },
];

export const REVIEWER_QUALIFICATION_CRITERIA: IdentityItem[] = [
  {
    title: 'Domínio comprovado da stack',
    description:
      'Experiência prática verificável nas tecnologias maduras adotadas pelo projeto antes de habilitar pareceres técnicos.',
  },
  {
    title: 'Adesão ao Manual v1.0 e DoD (§10.2–10.5)',
    description:
      'Compromisso objetivo com repositório central, linter na raiz, commits semânticos, prevenção a SQLi/XSS, .env.example, auditoria de dependências e Regra de Ouro LGPD.',
  },
  {
    title: 'Independência em relação ao Executor',
    description:
      'Os 2+ revisores devem ser independentes de quem escreveu o código da entrega, vedada a autoaprovação.',
  },
  {
    title: 'Validação técnica por pares',
    description:
      'Habilitação construída por contribuições revisadas e avaliação técnica conduzida por pares da rede, sem vínculo empregatício.',
  },
];

export const ROLES = CYCLE_ROLES;

export const CONTINUITY_RULES: ContinuityRule[] = [
  {
    title: 'Afastamento Programado & Sincronização',
    description:
      'Quem precisa pausar avisa na issue oficial e realiza sincronização compulsória (push de branches, mapa de tarefas e decisões). É vedado reter código, credenciais ou dados em máquina local.',
    tone: 'default',
  },
  {
    title: 'Inércia (mais de 5 dias úteis) & Reatribuição',
    description:
      'Passados mais de 5 dias úteis sem resposta nem justificativa, declara-se vacância: acessos são revogados e revisores ou organização fazem reatribuição transitória, evitando cancelamento ou prejuízo à empresa.',
    tone: 'tonal-tertiary',
  },
];

export const REGISTRY_COL_A: string[] = [
  'Código do pedido na ficha de acompanhamento (issue oficial);',
  'Documento sintético do pronto e critérios de aceitação validados;',
  'Nomes do Executor, dos 2+ Revisores e do Responsável de Suporte;',
];

export const REGISTRY_COL_B: string[] = [
  'Decisões técnicas registradas e histórico de aprovações por 2+ pares;',
  'Repositório central, branches sincronizadas e guia básico de uso;',
  'Datas combinadas, avisos de afastamento e registro de transição.',
];

export const COMMERCIAL_TERM_HIGHLIGHTS: CommercialHighlight[] = [
  {
    title: 'Assinatura Mensal (Mensalidade-Base)',
    description:
      'Contrato bilateral autônomo entre Prestador Executor e Microempresa, com pagamento direto ao Contratado. Cobre implantação da solução-base, manutenção preventiva e corretiva, atualizações leves dentro do combinado, apoio em domínio/HTTPS/hospedagem e retaguarda da comunidade.',
    code: 'termo v1.0 · §2.1–2.2',
    tone: 'tonal-primary',
  },
  {
    title: 'Demandas Adicionais (Termo Aditivo)',
    description:
      'Módulos complexos, painéis administrativos ou e-commerce sob medida, integrações avançadas via API, ERP ou gateways de pagamento, identidade visual completa e mudanças estruturais são orçados à parte com cronograma e aceite próprio.',
    code: 'termo v1.0 · §2.3',
    tone: 'default',
  },
  {
    title: 'Cobertura Contínua & Autonomia Bilateral',
    description:
      'Correção de defeitos técnicos e inconformidades incluída sem cobrança extra durante toda a vigência da assinatura mensal ativa. A Yuko atua na chancela metodológica, revisão por 2+ pares e mediação, sem vínculo trabalhista, societário ou solidariedade.',
    code: 'termo v1.0 · §3.2 & §6.1',
    tone: 'default',
  },
  {
    title: 'Titularidade, MIT & Desligamento Assistido',
    description:
      'Domínios, servidores, dados e marca ficam sob titularidade da microempresa; código original sob medida pertence exclusivamente à empresa mediante quitação (§9.1) e bibliotecas comunitárias adotam licença MIT com uso gratuito permanente (§9.2). Rescisão sem multa punitiva mediante aviso prévio formal (§8.1), com entrega integral de código, banco, credenciais, DNS e roteiro (material orientativo, não substitui assessoria jurídica, §12.1).',
    code: 'termo v1.0 · §5.2, §8.1–8.3, §9.1–9.2, §12.1',
    tone: 'tonal-secondary',
  },
];

/* ==========================================================================
   Qualidade, Segurança, LGPD & Ética (/governanca/)
   ========================================================================== */

export const DOD_ITEMS: string[] = [
  'Formatadores e linters configurados na raiz do projeto;',
  'Commits semânticos (feat, fix, refactor, chore, docs) vinculados à ficha oficial (issue);',
  'Revisão por 2+ pares aprovada e testes em staging com dados sintéticos;',
  'Auditoria automatizada de vulnerabilidades em dependências antes de encerrar a fase de testes;',
  'Checagem de segurança limpa (sem SQLi, XSS ou segredos fixos no código);',
  'Guia básico de uso e operação entregue para a microempresa.',
];

export const STACK_ITEMS: IdentityItem[] = [
  {
    title: 'Tecnologias Maduras',
    description:
      'Node.js/TypeScript, Python, Go, PHP moderno e web padrão — ferramentas conhecidas e fáceis de manter por qualquer equipe.',
  },
  {
    title: 'Bancos de Dados Estáveis',
    description:
      'PostgreSQL, MySQL/MariaDB ou SQLite para guardar informações com integridade, leveza e baixo custo operacional.',
  },
  {
    title: 'Sem Lock-in em Nuvem',
    description:
      'Arquitetura simples que rejeita estruturas pesadas, custos excessivos e dependência de um único provedor de nuvem (vendor lock-in).',
  },
  {
    title: 'Chancela Coletiva Transparente',
    description:
      'Método padronizado e histórico aberto na ficha do projeto, mantendo responsabilidade profissional individual de cada par.',
  },
];

export const SECURITY_CARDS: SecurityCard[] = [
  {
    title: 'Defesa contra SQLi & XSS',
    description:
      'Uso de consultas parametrizadas (prepared statements ou ORM estruturado) contra SQL Injection e higienização/escape de saídas contra XSS.',
    code: 'sql injection & xss',
  },
  {
    title: 'Senhas, Segredos & Tráfego',
    description:
      'Tráfego cifrado em HTTPS/TLS, hash robusto com salt dinâmico (Argon2 ou bcrypt), variáveis de ambiente com arquivo modelo .env.example sem valores reais e proibição de segredos no código.',
    code: 'https/tls & .env.example',
  },
  {
    title: 'Auditoria de Dependências & Acesso',
    description:
      'Auditoria automatizada de vulnerabilidades em dependências antes do encerramento dos testes, controle de acessos por papel, proteção de rotas e sigilo sobre dados da empresa.',
    code: 'auditoria & sigilo',
  },
];

export const LGPD_RIGHTS: IdentityItem[] = [
  {
    title: 'Controladora × Operadores',
    description:
      'A microempresa é a Controladora (decide sobre finalidade e uso dos dados); os desenvolvedores atuam como Operadores técnicos seguindo instruções dela. Não substitui assessoria jurídica.',
  },
  {
    title: 'Privacy by Design & Coleta Mínima',
    description:
      'Privacidade pensada desde o desenho do sistema, coletando e armazenando apenas os dados estritamente necessários.',
  },
  {
    title: 'Regra de Ouro (Sem Dados Reais)',
    description:
      'É proibido usar dados reais de pessoas físicas em desenvolvimento local, testes manuais ou staging — apenas dados sintéticos ou irreversivelmente anonimizados.',
  },
  {
    title: 'Direitos do Titular & Incidentes',
    description:
      'Meios claros para o titular consultar, atualizar, exportar ou excluir/anonimizar seus dados ao fim da retenção, e comunicação prioritária à empresa em incidentes com registro restrito.',
  },
];

export const LGPD_ITEMS = LGPD_RIGHTS;

export const MEDIATION_STEPS: IdentityItem[] = [
  {
    title: '1. Diálogo Direto',
    description:
      'Conversa objetiva analisando os fatos técnicos e o que foi registrado no combinado.',
  },
  {
    title: '2. Mediação por Pares',
    description:
      'Um participante neutro e experiente ajuda a construir um acordo focado no projeto, sem hierarquia.',
  },
  {
    title: '3. Decisão Coletiva',
    description:
      'Os revisores alocados deliberam em consenso priorizando a solução de menor complexidade e maior fidelidade ao escopo.',
  },
];

export const CONFLICT_STEPS = MEDIATION_STEPS;

export const CONFLICT_PRINCIPLE: IdentityItem = {
  title: 'Autonomia sem Vínculo',
  description:
    'Cada participante atua de forma voluntária e autônoma, sem vínculo empregatício ou societário, respondendo individualmente pelos próprios atos — com moderação proporcional no Discord mediante defesa prévia.',
};

/* ==========================================================================
   Manual Institucional da Yuko — v1.0 & Glossário (/manual/)
   ========================================================================== */

export const CONTROL_TABLE: ControlRow[] = [
  {
    label: 'Documento & Versão',
    value: 'Manual Institucional da Yuko — 1.0 (Edição Inicial de Formalização)',
  },
  {
    label: 'Natureza',
    value: 'Referencial normativo, metodológico e operacional aberto da comunidade',
  },
  {
    label: 'Abrangência & Acesso',
    value:
      'Comunidade Yuko, frentes de atuação e projetos em implantação gradual · Documento aberto de uso comunitário',
  },
  {
    label: 'Revisão',
    value: 'Periódica, sob demanda do ciclo de maturação da governança (v1.1, v2.0)',
  },
];

export const MANUAL_ORIGINS: ManualOriginCard[] = [
  {
    title: '1. Ressalvas Jurídicas & Ausência de Vínculo',
    tone: 'default',
    code: 'manual v1.0 · §1.2',
    paragraphs: [
      'Manual de caráter orientativo e comunitário; não substitui contratos formais, estatutos sociais ou pareceres jurídicos.',
      'A participação voluntária não gera vínculo empregatício, societário ou representação legal. Relações comerciais exigem contrato bilateral autônomo.',
    ],
    links: [
      {
        label: 'Quadro de Controle (#quadro)',
        href: '#quadro',
        description: 'ficha de versão, natureza e periodicidade de revisão do Manual v1.0.',
      },
      {
        label: 'Qualidade, Segurança & LGPD (/governanca/)',
        href: '/governanca/',
        description: 'DoD, arquitetura sem lock-in, proteção de código e mediação ética.',
      },
    ],
  },
  {
    title: '2. Linhagem: NYX → Expliance → Yuko',
    tone: 'tonal-primary',
    code: 'linhagem · §2',
    lineage: [
      {
        label: 'Fase NYX (Experimentação)',
        text: 'ponto de partida focado em testar métodos colaborativos e conectar talentos técnicos em torno de problemas reais.',
      },
      {
        label: 'Fase Expliance (Sistematização)',
        text: 'etapa intermediária que estruturou regras de convivência, processos e frentes técnicas replicáveis.',
      },
      {
        label: 'Yuko (Síntese Enxuta)',
        text: 'ponte técnica amadurecida que corta burocracia excessiva mantendo rigor, transparência pública e rastreabilidade.',
      },
    ],
  },
  {
    title: '3. Implantação Gradual & Gestão Enxuta',
    tone: 'tonal-tertiary',
    code: 'implantação gradual · §1.3',
    paragraphs: [
      'Estruturas, papéis e áreas evoluem aos poucos, sem exigir carteira fixa de clientes nem equipe permanente.',
      'Qualquer etapa burocrática que atrase a entrega sem ganho real deve ser simplificada; qualquer membro ativo pode propor melhorias.',
    ],
  },
  {
    id: 'termo',
    title: '4. Termo v1.0 — Modelo Comercial & Titularidade',
    tone: 'tonal-secondary',
    code: 'termo v1.0 · §2–12',
    paragraphs: [
      'Minuta-padrão bilateral entre Prestador Executor e Microempresa: mensalidade paga diretamente ao Contratado cobre solução-base, manutenção corretiva contínua, atualizações leves combinadas e retaguarda; demandas sob medida seguem via Termo Aditivo.',
      'Domínios, servidores, dados e código-fonte original sob medida permanecem sob titularidade exclusiva da empresa mediante quitação (§9.1); bibliotecas e componentes comunitários adotam a licença MIT com uso gratuito permanente (§9.2). A rescisão exige aviso prévio formal combinado em contrato (§8.1) e garante Desligamento Assistido sem multa nem vendor lock-in (§8.3). Material orientativo: não substitui assessoria jurídica especializada (§12.1).',
    ],
    links: [
      {
        label: 'Modelo Comercial no Ciclo (/ciclo/#modelo-comercial)',
        href: '/ciclo/#modelo-comercial',
        description: 'veja como assinatura mensal, aditivos e titularidade entram após a triagem.',
      },
      {
        label: 'Termos Oficiais no Glossário (#glossario)',
        href: '#glossario',
        description: 'consulte Assinatura Mensal, Licença MIT e Desligamento Assistido.',
      },
    ],
  },
];

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    term: 'Afastamento Programado & Inércia (mais de 5 dias úteis)',
    definition:
      'No afastamento programado, o desenvolvedor avisa na issue e sincroniza branches, tarefas e decisões (sem reter código, credenciais ou dados locais). Passados mais de 5 dias úteis de inércia sem justificativa, declara-se vacância, acessos são revogados e revisores ou organização reatribuem a tarefa.',
    category: 'papeis',
  },
  {
    term: 'Ambiente de Testes (Staging)',
    definition:
      'Espaço separado da produção onde testamos funções, celular e velocidade apenas com dados sintéticos. Se qualquer critério falhar em staging, a entrega volta direto ao executor antes da liberação.',
    category: 'operacao',
  },
  {
    term: 'Assinatura Mensal & Termo Aditivo (Termo v1.0)',
    definition:
      'Modelo comercial bilateral pago diretamente ao Contratado para solução-base, manutenção corretiva contínua e retaguarda metodológica, com Termo Aditivo para módulos complexos sob medida. Não substitui assessoria jurídica (§12.1).',
    category: 'governanca',
    tone: 'secondary',
  },
  {
    term: 'Chancela Coletiva',
    definition:
      'Validação pública sustentada pelo método, revisão por 2+ pares e rastreabilidade da comunidade — sem vínculo empregatício, societário ou responsabilidade solidária, preservando a responsabilidade individual de cada profissional.',
    category: 'governanca',
    tone: 'primary',
  },
  {
    term: 'Ciclo de Entrega Assistida',
    definition:
      'Esteira engrenada em seis etapas sem caixa-preta: triagem, escopo escrito, construção centralizada, revisão por 2+ pares, testes em staging e entrega com Responsável de Suporte nomeado.',
    category: 'operacao',
  },
  {
    term: 'Conformidade LGPD (Controladora & Operadores)',
    definition:
      'Enquadramento na Lei nº 13.709/2018 em que a microempresa é a Controladora (decide sobre os dados) e os desenvolvedores atuam como Operadores técnicos. Não substitui assessoria jurídica.',
    category: 'governanca',
    tone: 'tertiary',
  },
  {
    term: 'Critério de Pronto (DoD · Definition of Done)',
    definition:
      'Lista obrigatória antes de liberar: formatadores/linters na raiz, commits semânticos (feat, fix, refactor, chore, docs) ligados à issue, revisão por 2+ pares, staging com dados sintéticos, auditoria automatizada de vulnerabilidades em dependências, segurança limpa e guia básico de uso.',
    category: 'engenharia',
    tone: 'primary',
  },
  {
    term: 'Critérios de Aceitação',
    definition:
      'Condições objetivas registradas no documento sintético do pronto antes da construção para que a microempresa saiba exatamente quando a entrega está aprovada.',
    category: 'operacao',
  },
  {
    term: 'Dados Sintéticos',
    definition:
      'Dados fictícios ou anonimizados usados exclusivamente em desenvolvimento local e staging, cumprindo a Regra de Ouro de jamais expor dados reais de pessoas físicas.',
    category: 'engenharia',
  },
  {
    term: 'Dependência de Nuvem (Vendor Lock-in)',
    definition:
      'Risco de prender a microempresa a um único provedor ou arquitetura cara e complexa. A Yuko evita lock-in priorizando tecnologias maduras, modulares e portáveis.',
    category: 'engenharia',
  },
  {
    term: 'Desligamento Assistido (Sem Lock-in)',
    definition:
      'Encerramento contratual mediante aviso prévio formal (§8.1), sem multa punitiva nem retenção tecnológica, com entrega integral de código-fonte, esquemas de banco, dados brutos, credenciais, DNS e roteiro técnico.',
    category: 'governanca',
  },
  {
    term: 'Desenvolvedor Executor (Executor / Lead)',
    definition:
      'Participante que lidera a construção na prática: fecha o documento sintético do pronto, desenvolve no repositório central e alinha ajustes com revisores e microempresa.',
    category: 'papeis',
  },
  {
    term: 'Desenvolvedores Revisores (2+ Pares)',
    definition:
      'Pelo menos dois colegas independentes do Executor, habilitados por domínio da stack, adesão ao Manual v1.0 e DoD (§10.2–10.5) e validação técnica por pares; nenhuma entrega vai ao ar com apenas um parecer.',
    category: 'papeis',
  },
  {
    term: 'Extensões da Marca',
    definition:
      'Portas públicas sob o nome Yuko (Field, Dev, Make, Place, Work e Inline) que cobrem prospecção e escuta, engenharia, prototipagem, espaço comunitário, governança operacional e automações.',
    category: 'papeis',
  },
  {
    term: 'Ficha de Acompanhamento (Issue de Registro)',
    definition:
      'Registro oficial obrigatório que centraliza número do projeto, escopo aprovado, nomes de executor, revisores e suporte, decisões técnicas e histórico de transições.',
    category: 'operacao',
  },
  {
    term: 'Frentes de Atuação',
    definition:
      'Seis disciplinas internas aplicadas nos bastidores de cada projeto: Organização e Execução, Tecnologia e Desenvolvimento, Inteligência e Avaliação, Gestão Multidisciplinar, Integridade Informacional e Governança e Segurança.',
    category: 'papeis',
  },
  {
    term: 'Histórico Organizado (Commits Semânticos)',
    definition:
      'Padrão de mensagens de mudança no código usando prefixos claros (feat, fix, refactor, chore, docs) vinculados à issue do projeto para manter rastreabilidade entre pares.',
    category: 'engenharia',
  },
  {
    term: 'Licença MIT & Titularidade (Termo §9.1–9.2)',
    definition:
      'Bibliotecas e componentes comunitários adotam a licença permissiva MIT (com uso gratuito, permanente e irrevogável nos projetos da rede, §9.2), preservando a titularidade exclusiva da microempresa sobre o código-fonte original sob medida mediante quitação (§9.1).',
    category: 'governanca',
    tone: 'secondary',
  },
  {
    term: 'Linhagem NYX → Expliance → Yuko',
    definition:
      'Ponte técnica em duas fases precursoras: da experimentação colaborativa inicial (NYX) à sistematização de processos e frentes (Expliance), culminando na síntese enxuta e rastreável da Yuko.',
    category: 'governanca',
  },
  {
    term: 'Pilares da Marca (Yukon, Oslo e Verona)',
    definition:
      'Referências filosóficas da identidade Yuko: Yukon (resiliência e exploração prática), Oslo (minimalismo e clareza sem ruídos) e Verona (solidez histórica e respeito ao registro formal).',
    category: 'governanca',
  },
  {
    term: 'Privacy by Design & Regra de Ouro (LGPD)',
    definition:
      'Princípio de embutir privacidade e coleta mínima desde o desenho do sistema, somado à Regra de Ouro: nenhum dado real de clientes em desenvolvimento local ou ambiente de testes (staging).',
    category: 'governanca',
    tone: 'tertiary',
  },
  {
    term: 'Responsável de Suporte',
    definition:
      'Desenvolvedor nomeado oficialmente na homologação para acompanhar a estabilização em produção e coordenar transições durante o período combinado.',
    category: 'papeis',
    tone: 'secondary',
  },
  {
    term: 'Revisão por Pares (Peer Review)',
    definition:
      'Conferência obrigatória por pelo menos dois desenvolvedores independentes do Executor — habilitados por domínio comprovado da stack, adesão ao Manual v1.0 e DoD (§10.2–10.5) e validação técnica por pares — para validar legibilidade, segurança, LGPD e cumprimento do escopo antes da homologação.',
    category: 'engenharia',
  },
  {
    term: 'Segurança de Código (SQLi, XSS, Salt & Secrets)',
    definition:
      'Conjunto mínimo exigido na revisão: consultas parametrizadas (prepared statements) contra SQL Injection, higienização contra XSS, HTTPS/TLS, hash com salt dinâmico (Argon2/bcrypt), arquivo .env.example e proibição de hardcoded secrets.',
    category: 'engenharia',
  },
];
