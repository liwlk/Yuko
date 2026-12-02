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
  title: string;
  tone: CardTone;
  paragraphs?: string[];
  lineage?: ManualOriginLinhagemItem[];
  links?: ManualOriginLink[];
}

export type GlossaryTone = 'default' | 'primary' | 'secondary' | 'tertiary';

export interface GlossaryTerm {
  term: string;
  definition: string;
  tone?: GlossaryTone;
}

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
      'A identidade oficial da Yuko adota preto, branco e alto contraste para garantir legibilidade absoluta e neutralidade institucional.',
  },
  {
    title: 'Tipografia & Símbolo',
    description:
      'Logotipo legível em qualquer tamanho, acompanhado do símbolo da comunidade sem enfeites que atrapalhem a leitura.',
  },
  {
    title: 'Interface Adaptativa',
    description:
      'No portal web, oferecemos paletas acessíveis (Terracota, Botânico, Oceânico e Ameixa) preservando o contraste e a clareza da marca.',
  },
];

export const EXTENSIONS: ExtensionItem[] = [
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

export const FRONTS: FrontItem[] = [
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

export const DISCORD_CHANNELS: DiscordChannelItem[] = [
  {
    title: 'Institucionais e Gerais',
    description:
      'avisos da comunidade, orientações do manual e boas-vindas a novos membros.',
    kind: 'channel',
  },
  {
    title: 'Conhecimento Técnico',
    description:
      'troca aberta sobre linguagens, arquitetura enxuta, segurança e ajuda mútua no dia a dia.',
    kind: 'channel',
  },
  {
    title: 'Temporários de Projetos Ativos',
    description:
      'canais criados sob demanda enquanto cada projeto está ativo para alinhar tarefas, revisões e prazos.',
    kind: 'channel',
  },
  {
    title: 'Participação Voluntária & Respeitosa',
    description:
      'Atuação voluntária, autônoma e sem vínculo empregatício ou societário — guiada por convivência diária construtiva, respeito e zero ambiente tóxico.',
    kind: 'guideline',
  },
];

/* ==========================================================================
   Ciclo de Entrega Assistida, Papéis & Rastreabilidade (/ciclo/)
   ========================================================================== */

export const CYCLE_STAGES: CycleStage[] = [
  {
    title: '1. Demanda — Entrada & Triagem',
    description:
      'Entra pela Yuko Field ou contato direto. Avaliamos viabilidade, proporcionalidade e impacto; se não couber, orientamos.',
    code: 'etapa 01 · triagem',
    tone: 'tonal-primary',
  },
  {
    title: '2. Escopo & Critérios do Pronto',
    description:
      'O executor registra um documento sintético do pronto (escopo escrito + critérios de aceitação) antes de escrever código.',
    code: 'etapa 02 · combinado',
    tone: 'default',
  },
  {
    title: '3. Construção Modular',
    description:
      'Código modular com tecnologias maduras no repositório central, ligado à ficha (issue), com linter e commits semânticos.',
    code: 'etapa 03 · construção',
    tone: 'default',
  },
  {
    title: '4. Revisão por 2+ Pares',
    description:
      'Pelo menos 2 devs independentes (Peer Review) conferem segurança, legibilidade e o cumprimento fiel do combinado.',
    code: 'etapa 04 · peer review',
    tone: 'tonal-secondary',
  },
  {
    title: '5. Testes & Homologação',
    description:
      'Testamos funções, celular e velocidade em staging (dados sintéticos). Se falhar, volta direto ao executor antes do ar.',
    code: 'etapa 05 · staging',
    tone: 'default',
  },
  {
    title: '6. Entrega & Suporte',
    description:
      'Homologação final com a microempresa e nomeação oficial do Responsável de Suporte pelo período combinado.',
    code: 'etapa 06 · liberação',
    tone: 'tonal-tertiary',
  },
];

export const TRIAGE_CRITERIA: IdentityItem[] = [
  {
    title: 'Aderência & Impacto',
    description:
      'problema concreto do dia a dia que pode ser resolvido de forma direta e traz ganho real para a microempresa.',
  },
  {
    title: 'Viabilidade & Capacidade',
    description:
      'disponibilidade real de quem vai construir e de 2+ revisores que dominem a tecnologia necessária.',
  },
  {
    title: 'Proporcionalidade & Clareza',
    description:
      'escopo compatível com uma entrega enxuta e regras fáceis de transformar em critérios objetivos do pronto.',
  },
  {
    title: 'Baixo Risco Externo',
    description:
      'menor dependência de serviços de terceiros, nuvens caras ou integrações instáveis fora do controle do projeto.',
  },
];

export const ROLES: RoleItem[] = [
  {
    title: 'Desenvolvedor Executor (Executor / Lead)',
    description:
      'Lidera a entrega na prática: fecha o documento sintético do pronto, constrói no repositório central e alinha ajustes com revisores e empresa.',
    tone: 'default',
  },
  {
    title: 'Desenvolvedores Revisores (2+ Pares)',
    description:
      'Pelo menos 2 colegas independentes conferem segurança, LGPD e aderência ao combinado; nenhuma entrega sai com 1 parecer só.',
    tone: 'tonal-primary',
  },
  {
    title: 'Responsável de Suporte',
    description:
      'Profissional nomeado na homologação para acompanhar a estabilização pós-entrega, orientar o uso e coordenar transições no período combinado.',
    tone: 'tonal-secondary',
  },
];

export const CONTINUITY_RULES: ContinuityRule[] = [
  {
    title: '1. Afastamento Programado & Sincronização',
    description:
      'Quem precisa pausar avisa na issue oficial e realiza sincronização compulsória (push de branches, mapa de tarefas e decisões). É vedado reter código, credenciais ou dados em máquina local.',
    tone: 'default',
  },
  {
    title: '2. Inércia (> 5 dias úteis) & Reatribuição',
    description:
      'Passados 5 dias úteis sem resposta nem justificativa, declara-se vacância: acessos são revogados e revisores ou organização fazem reatribuição transitória, evitando cancelamento ou prejuízo à empresa.',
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

/* ==========================================================================
   Qualidade, Segurança, LGPD & Ética (/governanca/)
   ========================================================================== */

export const DOD_ITEMS: string[] = [
  'Formatadores e linters configurados na raiz do projeto;',
  'Commits semânticos (feat, fix, refactor, docs) ligados à ficha (issue);',
  'Revisão por 2+ pares aprovada e testes em staging com dados sintéticos;',
  'Checagem de segurança limpa (sem SQLi, XSS ou segredos fixos no código);',
  'Guia básico de uso entregue para a microempresa.',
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
      'arquitetura simples que rejeita estruturas pesadas, custos excessivos e dependência de um único provedor de nuvem (vendor lock-in).',
  },
  {
    title: 'Chancela Coletiva Transparente',
    description:
      'método padronizado e histórico aberto na ficha do projeto, mantendo responsabilidade profissional individual de cada par.',
  },
];

export const SECURITY_CARDS: SecurityCard[] = [
  {
    title: 'Defesa contra SQLi & XSS',
    description:
      'Uso de consultas parametrizadas (prepared statements) contra SQL Injection e higienização de entradas e saídas contra XSS.',
    code: 'sql injection & xss',
  },
  {
    title: 'Senhas, Chaves & Tráfego',
    description:
      'Tráfego cifrado em HTTPS/TLS, hash robusto com salt dinâmico (Argon2 ou bcrypt) e proibição estrita de segredos no código (hardcoded secrets).',
    code: 'https/tls & argon2',
  },
  {
    title: 'Dependências & Acesso Mínimo',
    description:
      'Verificação contínua de bibliotecas de terceiros, controle de acessos por papel, proteção de rotas e sigilo sobre dados da empresa.',
    code: 'checagem & sigilo',
  },
];

export const LGPD_ITEMS: IdentityItem[] = [
  {
    title: 'Controladora × Operadores',
    description:
      'a microempresa é a Controladora (decide sobre os dados); os devs atuam como Operadores técnicos seguindo instruções dela. Não substitui assessoria jurídica.',
  },
  {
    title: 'Privacy by Design & Coleta Mínima',
    description:
      'privacidade pensada desde o desenho do sistema, coletando e armazenando apenas os dados estritamente necessários.',
  },
  {
    title: 'Regra de Ouro (Zero Dados Reais)',
    description:
      'é proibido usar dados reais de pessoas físicas em desenvolvimento local ou staging — apenas dados sintéticos ou anonimizados.',
  },
  {
    title: 'Titular & Incidentes',
    description:
      'meios claros para o titular consultar ou excluir seus dados e comunicação rápida à empresa em incidentes, com registro restrito.',
  },
];

export const CONFLICT_STEPS: IdentityItem[] = [
  {
    title: '1. Diálogo Direto',
    description: 'conversa objetiva olhando os fatos técnicos e o que foi combinado.',
  },
  {
    title: '2. Mediação por Pares',
    description: 'um membro neutro ajuda a construir um acordo focado no projeto.',
  },
  {
    title: '3. Decisão Coletiva',
    description: 'revisores priorizam a solução mais simples e fiel ao combinado.',
  },
];

export const CONFLICT_PRINCIPLE: IdentityItem = {
  title: 'Autonomia sem Vínculo',
  description:
    'cada participante atua de forma voluntária e autônoma, sem vínculo empregatício ou societário, respondendo pelos próprios atos.',
};

/* ==========================================================================
   Manual Institucional da Yuko — v1.0 & Glossário (/manual/)
   ========================================================================== */

export const CONTROL_TABLE: ControlRow[] = [
  {
    label: 'Documento & Versão',
    value: 'Manual Institucional da Yuko — 1.0 (Formalização Inicial)',
  },
  {
    label: 'Natureza',
    value: 'Guia público de regras, método de trabalho e operação da comunidade',
  },
  {
    label: 'Abrangência & Acesso',
    value: 'Comunidade Yuko, frentes e projetos em andamento · Documento aberto de uso comunitário',
  },
  {
    label: 'Revisão',
    value: 'Periódica, conforme a governança amadurece (v1.1, v2.0)',
  },
];

export const MANUAL_ORIGINS: ManualOriginCard[] = [
  {
    title: '1. Ressalvas Jurídicas & Ausência de Vínculo',
    tone: 'default',
    paragraphs: [
      'Manual de caráter orientativo e comunitário; não substitui contratos formais, estatutos sociais ou pareceres jurídicos.',
      'A participação voluntária não gera vínculo empregatício, societário ou representação legal. Relações comerciais exigem contrato bilateral autônomo.',
    ],
  },
  {
    title: '2. Linhagem: NYX → Expliance → Yuko',
    tone: 'tonal-primary',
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
    paragraphs: [
      'Estruturas, papéis e áreas evoluem aos poucos, sem exigir carteira fixa de clientes nem equipe permanente.',
      'Qualquer etapa burocrática que atrase a entrega sem ganho real deve ser simplificada; qualquer membro ativo pode propor melhorias.',
    ],
  },
  {
    title: 'Guia Rápido de Navegação',
    tone: 'tonal-secondary',
    links: [
      {
        label: 'Início',
        href: '/',
        description: 'parceria assistida, palco de continuidade, pilares, simulador e Discord.',
      },
      {
        label: 'Extensões',
        href: '/extensoes/',
        description: 'origem NYX → Expliance → Yuko, pilares, 6 extensões, 6 frentes e Discord.',
      },
      {
        label: 'Ciclo',
        href: '/ciclo/',
        description: 'esteira de 6 etapas, papéis, afastamento programado, regra de 5 dias e ficha.',
      },
      {
        label: 'Qualidade & LGPD',
        href: '/governanca/',
        description: 'DoD completo, arquitetura sem lock-in, segurança (SQLi/XSS/Argon2), LGPD e mediação.',
      },
    ],
  },
];

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    term: 'Afastamento Programado & Inércia (> 5 dias úteis)',
    definition:
      'No afastamento programado, o dev avisa na issue e sincroniza branches, tarefas e decisões (sem reter código, credenciais ou dados locais). Passados 5 dias úteis de inércia sem justificativa, declara-se vacância, acessos são revogados e revisores ou organização reatribuem a tarefa.',
  },
  {
    term: 'Ambiente de Testes (Staging)',
    definition:
      'Espaço separado da produção onde testamos funções, celular e velocidade apenas com dados sintéticos. Se qualquer critério falhar em staging, a entrega volta direto ao executor antes da liberação.',
  },
  {
    term: 'Chancela Coletiva',
    definition:
      'Validação pública garantida pelo método, revisão por 2+ pares e rastreabilidade da comunidade — sem vínculo empregatício, societário ou responsabilidade solidária, preservando a responsabilidade individual de cada profissional.',
    tone: 'primary',
  },
  {
    term: 'Ciclo de Entrega Assistida',
    definition:
      'Esteira engrenada em seis etapas sem caixa-preta: triagem, escopo escrito, construção centralizada, revisão por 2+ pares, testes em staging e entrega com Responsável de Suporte nomeado.',
  },
  {
    term: 'Conformidade LGPD (Controladora & Operadores)',
    definition:
      'Enquadramento na Lei nº 13.709/2018 em que a microempresa é a Controladora (decide sobre os dados) e os desenvolvedores atuam como Operadores técnicos. Não substitui assessoria jurídica.',
    tone: 'tertiary',
  },
  {
    term: 'Critério de Pronto (DoD · Definition of Done)',
    definition:
      'Lista obrigatória antes de liberar: formatadores/linters na raiz, commits semânticos (feat, fix, refactor, docs) ligados à issue, revisão por 2+ pares, staging com dados sintéticos, segurança limpa e guia básico de uso.',
    tone: 'primary',
  },
  {
    term: 'Critérios de Aceitação',
    definition:
      'Condições objetivas registradas no documento sintético do pronto antes da construção para que a microempresa saiba exatamente quando a entrega está aprovada.',
  },
  {
    term: 'Dados Sintéticos',
    definition:
      'Dados fictícios ou anonimizados usados exclusivamente em desenvolvimento local e staging, cumprindo a Regra de Ouro de jamais expor dados reais de pessoas físicas.',
  },
  {
    term: 'Dependência de Nuvem (Vendor Lock-in)',
    definition:
      'Risco de prender a microempresa a um único provedor ou arquitetura cara e complexa. A Yuko evita lock-in priorizando tecnologias maduras, modulares e portáveis.',
  },
  {
    term: 'Desenvolvedor Executor (Executor / Lead)',
    definition:
      'Participante que lidera a construção na prática: fecha o documento sintético do pronto, desenvolve no repositório central e alinha ajustes com revisores e microempresa.',
  },
  {
    term: 'Desenvolvedores Revisores (2+ Pares)',
    definition:
      'Pelo menos dois colegas independentes que conferem segurança, LGPD e aderência ao combinado; nenhuma entrega vai ao ar com apenas um parecer.',
  },
  {
    term: 'Extensões da Marca',
    definition:
      'Portas públicas sob o nome Yuko (Field, Dev, Make, Place, Work e Inline) que cobrem prospecção e escuta, engenharia, prototipagem, espaço comunitário, governança operacional e automações.',
  },
  {
    term: 'Ficha de Acompanhamento (Issue de Registro)',
    definition:
      'Registro oficial obrigatório que centraliza número do projeto, escopo aprovado, nomes de executor, revisores e suporte, decisões técnicas e histórico de transições.',
  },
  {
    term: 'Frentes de Atuação',
    definition:
      'Seis disciplinas internas aplicadas nos bastidores de cada projeto: Organização e Execução, Tecnologia e Desenvolvimento, Inteligência e Avaliação, Gestão Multidisciplinar, Integridade Informacional e Governança e Segurança.',
  },
  {
    term: 'Histórico Organizado (Commits Semânticos)',
    definition:
      'Padrão de mensagens de mudança no código usando prefixos claros (feat, fix, refactor, docs) vinculados à issue do projeto para manter rastreabilidade entre pares.',
  },
  {
    term: 'Linhagem NYX → Expliance → Yuko',
    definition:
      'Ponte técnica em duas fases precursoras: da experimentação colaborativa inicial (NYX) à sistematização de processos e frentes (Expliance), culminando na síntese enxuta e rastreável da Yuko.',
  },
  {
    term: 'Pilares da Marca (Yukon, Oslo e Verona)',
    definition:
      'Referências filosóficas da identidade Yuko: Yukon (resiliência e exploração prática), Oslo (minimalismo e clareza sem ruídos) e Verona (solidez histórica e respeito ao registro formal).',
  },
  {
    term: 'Privacy by Design & Regra de Ouro (LGPD)',
    definition:
      'Princípio de embutir privacidade e coleta mínima desde o desenho do sistema, somado à Regra de Ouro: zero dados reais de clientes em desenvolvimento local ou ambiente de testes (staging).',
    tone: 'tertiary',
  },
  {
    term: 'Responsável de Suporte',
    definition:
      'Desenvolvedor nomeado oficialmente na homologação para acompanhar a estabilização em produção e coordenar transições durante o período combinado.',
    tone: 'secondary',
  },
  {
    term: 'Revisão por Pares (Peer Review)',
    definition:
      'Conferência obrigatória por pelo menos dois desenvolvedores independentes para validar legibilidade, segurança, LGPD e cumprimento do escopo antes da homologação.',
  },
  {
    term: 'Segurança de Código (SQLi, XSS, Salt & Secrets)',
    definition:
      'Conjunto mínimo exigido na revisão: consultas parametrizadas (prepared statements) contra SQL Injection, higienização contra XSS, HTTPS/TLS, hash com salt dinâmico (Argon2/bcrypt) e proibição de hardcoded secrets.',
  },
];
