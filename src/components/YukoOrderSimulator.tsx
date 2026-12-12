import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import {
  DISCORD_INVITE_URL,
  SIMULATOR_DEV_PROFILES,
  SIMULATOR_DIRECT_TRIAGE_CONFIG,
  SIMULATOR_NEXT_STEP_GUIDES,
  SIMULATOR_PERSPECTIVE_OPTIONS,
  SIMULATOR_SOLUTIONS,
  type SimulatorDevRole,
  type SimulatorPerspective,
  type SimulatorScopeSize,
  type SimulatorSituation,
  type SimulatorSolutionCard,
  type SimulatorSolutionId,
} from '../data/yuko';

export interface YukoOrderSimulatorProps {
  defaultPerspective?: SimulatorPerspective;
  headingId?: string;
}

type ComplexityLevelNumber = 1 | 2 | 3 | 4;

type TriageSubmitState =
  | { status: 'idle' }
  | { status: 'submitting' }
  | {
      status: 'success';
      protocolId: string;
      mode: 'forwarded' | 'protocol-only';
      apiMessage?: string;
      forSummary: string;
    }
  | {
      status: 'error';
      errorMessage: string;
      errorCode?: string;
      protocolId?: string;
      forSummary: string;
    };

interface EstimateResult {
  daysMin: number;
  daysMax: number;
  deadlineShort: string;
  deadlineFull: string;
  complexityLevel: ComplexityLevelNumber;
  complexityLabel: string;
  complexityTierShort: string;
  effortFloorLabel: string;
  effortCeilingLabel: string;
  floorPct: number;
  ceilingPct: number;
  commercialBadge: string;
  commercialNote: string;
}

interface HumanProfile {
  badge: string;
  title: string;
  summary: string;
}

const SCOPE_OPTIONS: ReadonlyArray<{ id: SimulatorScopeSize; label: string }> = [
  { id: 'essencial', label: 'Essencial' },
  { id: 'completo', label: 'Completo' },
];

const SITUATION_OPTIONS: ReadonlyArray<{ id: SimulatorSituation; label: string }> = [
  { id: 'novo', label: 'Projeto novo' },
  { id: 'existente', label: 'Evoluir' },
  { id: 'resgate', label: 'Resgatar' },
];

const DEV_ROLE_ORDER: readonly SimulatorDevRole[] = ['executor', 'revisor', 'suporte'];

const SOLUTION_ORDER_CODES: Record<SimulatorSolutionId, string> = {
  'site-presenca': 'PR',
  'agenda-pedidos': 'AG',
  'cadastro-rotina': 'RT',
  'automacao-ferramentas': 'CX',
  'casa-em-ordem': 'LG',
  'resgate-sistema': 'RG',
};

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function formatDeadlineRange(minDays: number, maxDays: number): { short: string; full: string } {
  const daysFull = `${minDays}–${maxDays} dias úteis`;
  if (maxDays <= 15) {
    return {
      short: `${minDays}–${maxDays} dias`,
      full: daysFull,
    };
  }
  const minWeeks = Math.max(1, Math.ceil(minDays / 5));
  const maxWeeks = Math.max(minWeeks, Math.ceil(maxDays / 5));
  const shortWeeks = minWeeks === maxWeeks ? `~${minWeeks} sem.` : `${minWeeks}–${maxWeeks} sem.`;
  const fullWeeks =
    minWeeks === maxWeeks ? `~${minWeeks} semanas` : `${minWeeks}–${maxWeeks} semanas`;
  return {
    short: shortWeeks,
    full: `${fullWeeks} (${daysFull})`,
  };
}

function calculateEstimate(
  solution: SimulatorSolutionCard,
  scopeSize: SimulatorScopeSize,
  situation: SimulatorSituation,
  involvesClientData: boolean
): EstimateResult {
  const scopeDaysMult = scopeSize === 'essencial' ? 1.0 : 1.5;

  let situationDaysMult = 1.0;
  let situationEffortDelta = 0;
  if (situation === 'existente') {
    situationDaysMult = 1.15;
    situationEffortDelta = 0.6;
  } else if (situation === 'resgate') {
    situationDaysMult = solution.id === 'resgate-sistema' ? 1.0 : 1.25;
    situationEffortDelta = solution.id === 'resgate-sistema' ? 0.4 : 1.1;
  }

  let lgpdExtraDays = 0;
  let lgpdEffortDelta = 0;
  if (involvesClientData) {
    if (solution.id === 'resgate-sistema') {
      lgpdExtraDays = 3;
      lgpdEffortDelta = 0.4;
    } else if (solution.id !== 'casa-em-ordem') {
      lgpdExtraDays = 5;
      lgpdEffortDelta = 0.7;
    }
  }

  const daysMin = Math.max(3, Math.round(solution.baseDaysMin * scopeDaysMult * situationDaysMult));
  const daysMax = Math.max(
    daysMin + 2,
    Math.round(solution.baseDaysMax * scopeDaysMult * situationDaysMult) + lgpdExtraDays
  );

  const scopeEffortDelta = scopeSize === 'essencial' ? 0 : 1.5;
  const scaledMin = clamp(
    solution.effortMin + scopeEffortDelta * 0.7 + situationEffortDelta * 0.7 + lgpdEffortDelta * 0.6,
    1,
    9.5
  );
  const scaledMax = clamp(
    solution.effortMax + scopeEffortDelta * 1.1 + situationEffortDelta * 1.0 + lgpdEffortDelta * 0.9,
    scaledMin + 1.2,
    10
  );

  const floorPct = clamp(Math.round((scaledMin / 10) * 84 + 4), 6, 70);
  const ceilingPct = clamp(Math.round((scaledMax / 10) * 88 + 6), floorPct + 16, 96);

  const baseAvg = (solution.complexityFloor + solution.complexityCeiling) / 2;
  const complexityBump =
    (scopeSize === 'completo' ? 0.75 : 0) +
    (situation === 'existente'
      ? 0.25
      : situation === 'resgate' && solution.id !== 'resgate-sistema'
        ? 0.5
        : 0) +
    (involvesClientData && solution.id !== 'casa-em-ordem' ? 0.35 : 0);

  const complexityLevel = clamp(
    Math.round(baseAvg + complexityBump - 0.15),
    solution.complexityFloor,
    4
  ) as ComplexityLevelNumber;

  const tierMap: Record<
    ComplexityLevelNumber,
    { short: string; floor: string; ceiling: string }
  > = {
    1: { short: 'Base enxuta', floor: 'Enxuto', ceiling: 'Essencial' },
    2: { short: 'Moderado', floor: 'Base simples', ceiling: 'Equilibrado' },
    3: { short: 'Estruturado', floor: 'Moderado', ceiling: 'Amplo' },
    4: { short: 'Sob medida', floor: 'Estruturado', ceiling: 'Sob medida' },
  };

  const tier = tierMap[complexityLevel];

  const needsAdditive =
    solution.commercialTrack === 'aditivo-provavel' ||
    (scopeSize === 'completo' && solution.commercialTrack !== 'assinatura-base') ||
    (situation === 'resgate' && scopeSize === 'completo');

  const commercialBadge = needsAdditive
    ? 'Assinatura Mensal + Termo Aditivo (§2.3)'
    : 'Assinatura Mensal (§2.2)';

  const deadline = formatDeadlineRange(daysMin, daysMax);

  return {
    daysMin,
    daysMax,
    deadlineShort: deadline.short,
    deadlineFull: deadline.full,
    complexityLevel,
    complexityLabel: `Nível ${complexityLevel} · ${tier.short}`,
    complexityTierShort: tier.short,
    effortFloorLabel: tier.floor,
    effortCeilingLabel: tier.ceiling,
    floorPct,
    ceilingPct,
    commercialBadge,
    commercialNote: solution.commercialTrackNote,
  };
}

function buildOrderCode(
  solutionId: SimulatorSolutionId,
  scopeSize: SimulatorScopeSize,
  complexityLevel: ComplexityLevelNumber
): string {
  const solCode = SOLUTION_ORDER_CODES[solutionId];
  const scopeCode = scopeSize === 'essencial' ? 'E' : 'C';
  return `YK-${solCode}-${scopeCode}${complexityLevel}`;
}

function resolveHumanProfile(
  perspective: SimulatorPerspective,
  solution: SimulatorSolutionCard,
  situation: SimulatorSituation,
  devRole: SimulatorDevRole
): HumanProfile {
  if (perspective === 'desenvolvedor') {
    const devMeta = SIMULATOR_DEV_PROFILES[devRole];
    const situationSuffix =
      situation === 'resgate'
        ? ' · Retomada'
        : situation === 'existente'
          ? ' · Evolução'
          : '';
    return {
      badge: devMeta.profileBadge,
      title: `${devMeta.profileTitle}${situationSuffix}`,
      summary: devMeta.shortSummary,
    };
  }

  const companyTitle =
    situation === 'resgate' && solution.id !== 'resgate-sistema'
      ? `${solution.profileTitle} · Retomada`
      : situation === 'existente'
        ? `${solution.profileTitle} · Evolução`
        : solution.profileTitle;

  return {
    badge: solution.profileBadge,
    title: companyTitle,
    summary: solution.shortSummary,
  };
}

function buildOrderSummaryText(params: {
  orderCode: string;
  perspective: SimulatorPerspective;
  profile: HumanProfile;
  solution: SimulatorSolutionCard;
  scopeSize: SimulatorScopeSize;
  situation: SimulatorSituation;
  involvesClientData: boolean;
  devRole: SimulatorDevRole;
  estimate: EstimateResult;
  contactName: string;
  contextMeta: string;
  briefNote: string;
}): string {
  const {
    orderCode,
    perspective,
    profile,
    solution,
    scopeSize,
    situation,
    involvesClientData,
    devRole,
    estimate,
    contactName,
    contextMeta,
    briefNote,
  } = params;

  const trimmedName = contactName.trim();
  const trimmedMeta = contextMeta.trim();
  const trimmedNote = briefNote.trim();

  const scopeLabel = scopeSize === 'essencial' ? 'Essencial' : 'Completo';
  const situationLabel =
    situation === 'novo' ? 'Projeto novo' : situation === 'existente' ? 'Evoluir' : 'Resgatar';

  const sixStagesLine =
    'Ciclo (6 etapas): 1) Demanda e Triagem (viabilidade, criticidade operacional, proporcionalidade e impacto) → 2) Escopo sintético e critérios do pronto → 3) Construção no repositório central → 4) Revisão por 2+ pares → 5) Staging com dados sintéticos (se falhar, volta ao executor) → 6) Homologação e Responsável de Suporte.';

  const architectureAndDodLine =
    'Arquitetura & DoD (§10.3–10.5): tecnologias maduras, sem nuvem cara nem lock-in; linter na raiz, commits semânticos (feat, fix, refactor, chore, docs) ligados à issue, prevenção a SQLi/XSS, HTTPS/TLS, Argon2/bcrypt, .env.example e auditoria automatizada de dependências — sem segredos no código.';

  const originLine = involvesClientData
    ? 'Origem: Microempresa (Controladora de dados pessoais)'
    : 'Origem: Microempresa (escopo sem coleta de dados pessoais prevista)';

  const lgpdLine = involvesClientData
    ? 'LGPD (§13.3): microempresa como Controladora e dev como Operador técnico; Privacy by Design, coleta mínima e Regra de Ouro — proibido usar dados reais em dev/staging (apenas dados sintéticos/anonimizados). Nota orientativa, sem caráter jurídico.'
    : 'LGPD (§13.3): escopo sem coleta de dados pessoais prevista; aplicam-se coleta mínima, Privacy by Design e Regra de Ouro (apenas dados sintéticos em dev/staging). Nota orientativa, sem caráter jurídico.';

  const continuityLine =
    'Continuidade dupla (§7.4): (1) Afastamento programado com aviso prévio na issue e push compulsório de branches, tarefas e decisões (proibido manter código, credenciais ou dados locais); (2) Inércia por mais de 5 dias úteis sem justificativa gera vacância, revogação de acessos e reatribuição transitória.';

  const commercialOwnershipLine =
    'Modelo comercial & titularidade (Termo v1.0): contrato bilateral entre Prestador Executor e Microempresa; domínios, servidores e dados pertencem à microempresa e o código sob medida mediante quitação (§9.1), com bibliotecas comunitárias em licença MIT (§9.2); correção de defeitos durante assinatura ativa (§6.1) e Desligamento Assistido mediante aviso prévio formal, sem vendor lock-in (§8.1, §8.3). Nota orientativa (§12.1).';

  const triageLine =
    'Triagem (§8.1): analisamos aderência ao escopo/Manual, disponibilidade voluntária da rede, criticidade incompatível e risco técnico/LGPD. Pedidos fora desses critérios podem ser recusados ou repriorizados com orientação. Sem prazo fixo publicado para resposta inicial (§1.3).';

  const intakeDiscordLine = `Entrada no Discord: ${solution.intakeChannel}`;
  const intakeFieldLine =
    'Sem Discord (§8.1): também acolhemos demandas via Yuko Field, indicação de participante ou envio opcional pós-resumo em /api/triagem (copie este texto ou baixe o .txt).';

  const governanceLine =
    'Enquadramento institucional (§1.2–1.3): comunidade técnica em implantação gradual; participação voluntária e autônoma, sem vínculo empregatício ou societário nem responsabilidade solidária (valores em R$ são combinados diretamente entre as partes).';

  if (perspective === 'desenvolvedor') {
    const devMeta = SIMULATOR_DEV_PROFILES[devRole];
    const lines = [
      `FICHA DE ATUAÇÃO NA REDE · ${orderCode}`,
      'Composição da célula: 1 dev + 2+ pares (Executor + 2+ Revisores + Suporte nomeado; troca por inércia de mais de 5 dias úteis)',
    ];
    if (trimmedName) lines.push(`Participante: ${trimmedName}`);
    if (trimmedMeta) lines.push(`Stack principal: ${trimmedMeta}`);
    if (trimmedNote) lines.push(`Disponibilidade / Interesse: ${trimmedNote}`);
    lines.push(
      `Papel escolhido: ${devMeta.label} — ${profile.title} (${profile.badge})`,
      `Atuação: ${devMeta.humanSummary}`,
      `Categoria: ${solution.shortTitle} · Alcance ${scopeLabel} · Momento ${situationLabel}`,
      `Complexidade indicativa: ${estimate.complexityLabel} (Piso: ${estimate.effortFloorLabel} → Teto: ${estimate.effortCeilingLabel}; sem valores em R$)`,
      `Enquadramento comercial (Termo v1.0): ${estimate.commercialBadge} — ${estimate.commercialNote}`,
      `Ritmo estimado: ${estimate.deadlineFull}`,
      `Extensões Yuko: ${solution.extensions.join(' · ')}`,
      intakeDiscordLine,
      intakeFieldLine,
      sixStagesLine,
      architectureAndDodLine,
      lgpdLine,
      continuityLine,
      governanceLine
    );
    return lines.join('\n');
  }

  const lines = [`SOLICITAÇÃO YUKO · ${orderCode}`, originLine];
  if (trimmedName) lines.push(`Contato / Empresa: ${trimmedName}`);
  if (trimmedMeta) lines.push(`Cidade / Ramo: ${trimmedMeta}`);
  if (trimmedNote) lines.push(`Contexto informado: ${trimmedNote}`);
  lines.push(
    `Perfil associado: ${profile.title} (${profile.badge})`,
    `Na ponta (cliente final): ${solution.clientProfileHook}`,
    `Resumo: ${solution.humanSummary}`,
    `Categoria: ${solution.shortTitle} · Alcance ${scopeLabel} · Momento ${situationLabel}`,
    `Complexidade indicativa: ${estimate.complexityLabel} (Piso: ${estimate.effortFloorLabel} → Teto: ${estimate.effortCeilingLabel}; sem valores em R$)`,
    `Enquadramento comercial (Termo v1.0): ${estimate.commercialBadge} — ${estimate.commercialNote}`,
    `Ritmo estimado: ${estimate.deadlineFull}`,
    `Extensões Yuko: ${solution.extensions.join(' · ')}`,
    commercialOwnershipLine,
    triageLine,
    intakeDiscordLine,
    intakeFieldLine,
    sixStagesLine,
    architectureAndDodLine,
    lgpdLine,
    continuityLine,
    governanceLine
  );
  return lines.join('\n');
}

function fallbackCopyToClipboard(text: string): boolean {
  if (typeof document === 'undefined') return false;
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', 'true');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  textarea.style.pointerEvents = 'none';
  document.body.appendChild(textarea);
  textarea.select();
  try {
    const legacyCopy = (document as unknown as { execCommand?: (cmd: string) => boolean })
      .execCommand;
    return typeof legacyCopy === 'function' ? legacyCopy.call(document, 'copy') : false;
  } catch {
    return false;
  } finally {
    document.body.removeChild(textarea);
  }
}

function PerspectiveIcon({ id }: { id: SimulatorPerspective }) {
  const shared = {
    width: 16,
    height: 16,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true as const,
  };

  switch (id) {
    case 'empresa':
      return (
        <svg {...shared}>
          <path d="M4 10h16v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-9z" />
          <path d="M3 10l2-5h14l2 5" />
          <path d="M9.5 21v-6h5v6" />
        </svg>
      );
    case 'desenvolvedor':
      return (
        <svg {...shared}>
          <polyline points="8 8 3.5 12 8 16" />
          <polyline points="16 8 20.5 12 16 16" />
          <line x1="13.5" y1="6" x2="10.5" y2="18" />
        </svg>
      );
  }
}

function SolutionIcon({ id, size = 18 }: { id: SimulatorSolutionId; size?: number }) {
  const shared = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.9,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true as const,
  };

  switch (id) {
    case 'site-presenca':
      return (
        <svg {...shared}>
          <rect x="3" y="4" width="18" height="16" rx="4" />
          <path d="M3 9h18" />
          <path d="M8 14h4" />
          <circle cx="16.5" cy="14" r="1.5" />
        </svg>
      );
    case 'agenda-pedidos':
      return (
        <svg {...shared}>
          <rect x="3.5" y="5" width="17" height="15.5" rx="3.5" />
          <path d="M8 3v4M16 3v4M3.5 10h17" />
          <path d="M8.5 14.5l2.2 2.2 4.8-4.5" />
        </svg>
      );
    case 'cadastro-rotina':
      return (
        <svg {...shared}>
          <rect x="4" y="4" width="7" height="7" rx="2" />
          <rect x="13" y="4" width="7" height="7" rx="2" />
          <rect x="4" y="13" width="7" height="7" rx="2" />
          <path d="M13.5 16.5h6M16.5 13.5v6" />
        </svg>
      );
    case 'automacao-ferramentas':
      return (
        <svg {...shared}>
          <circle cx="6.5" cy="7" r="2.5" />
          <circle cx="17.5" cy="7" r="2.5" />
          <circle cx="12" cy="17.5" r="2.5" />
          <path d="M9 7h6M7.8 9.2l3 6M16.2 9.2l-3 6" />
        </svg>
      );
    case 'casa-em-ordem':
      return (
        <svg {...shared}>
          <path d="M12 3l7 3v5.5c0 4.6-3 8.2-7 9.5-4-1.3-7-4.9-7-9.5V6l7-3z" />
          <path d="M9.2 12l2 2 3.8-4" />
        </svg>
      );
    case 'resgate-sistema':
      return (
        <svg {...shared}>
          <path d="M20 11a8 8 0 1 0-2.3 5.7" />
          <path d="M20 5v6h-6" />
          <path d="M9.5 12.2l1.8 1.8 3.5-3.6" />
        </svg>
      );
  }
}

function ShieldIcon({ size = 14 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 3l7 3v5.5c0 4.6-3 8.2-7 9.5-4-1.3-7-4.9-7-9.5V6l7-3z" />
      <path d="M9.5 12l1.8 1.8 3.4-3.6" />
    </svg>
  );
}

export default function YukoOrderSimulator({
  defaultPerspective = 'empresa',
  headingId,
}: YukoOrderSimulatorProps) {
  const uid = useId().replace(/:/g, '');
  const [perspective, setPerspective] = useState<SimulatorPerspective>(defaultPerspective);
  const [solutionId, setSolutionId] = useState<SimulatorSolutionId>(
    SIMULATOR_SOLUTIONS[0]?.id ?? 'site-presenca'
  );
  const [scopeSize, setScopeSize] = useState<SimulatorScopeSize>('essencial');
  const [situation, setSituation] = useState<SimulatorSituation>('novo');
  const [involvesClientData, setInvolvesClientData] = useState<boolean>(false);
  const [devRole, setDevRole] = useState<SimulatorDevRole>('executor');
  const [contactName, setContactName] = useState<string>('');
  const [contextMeta, setContextMeta] = useState<string>('');
  const [briefNote, setBriefNote] = useState<string>('');
  const [orderGenerated, setOrderGenerated] = useState<boolean>(false);
  const [copiedRecently, setCopiedRecently] = useState<boolean>(false);
  const [lgpdSendConsent, setLgpdSendConsent] = useState<boolean>(false);
  const [triageState, setTriageState] = useState<TriageSubmitState>({ status: 'idle' });

  const perspectiveRefs = useRef<Record<SimulatorPerspective, HTMLButtonElement | null>>({
    empresa: null,
    desenvolvedor: null,
  });
  const solutionsGridRef = useRef<HTMLDivElement | null>(null);
  const solutionRefs = useRef<Record<SimulatorSolutionId, HTMLButtonElement | null>>({
    'site-presenca': null,
    'agenda-pedidos': null,
    'cadastro-rotina': null,
    'automacao-ferramentas': null,
    'casa-em-ordem': null,
    'resgate-sistema': null,
  });
  const copyTimerRef = useRef<number | null>(null);
  const generateBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null && typeof window !== 'undefined') {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const selectedSolution = useMemo(() => {
    return SIMULATOR_SOLUTIONS.find((item) => item.id === solutionId) ?? SIMULATOR_SOLUTIONS[0];
  }, [solutionId]);

  const estimate = useMemo(() => {
    return calculateEstimate(selectedSolution, scopeSize, situation, involvesClientData);
  }, [selectedSolution, scopeSize, situation, involvesClientData]);

  const orderCode = useMemo(() => {
    return buildOrderCode(selectedSolution.id, scopeSize, estimate.complexityLevel);
  }, [selectedSolution.id, scopeSize, estimate.complexityLevel]);

  const profile = useMemo(() => {
    return resolveHumanProfile(perspective, selectedSolution, situation, devRole);
  }, [perspective, selectedSolution, situation, devRole]);

  const orderSummaryText = useMemo(() => {
    return buildOrderSummaryText({
      orderCode,
      perspective,
      profile,
      solution: selectedSolution,
      scopeSize,
      situation,
      involvesClientData,
      devRole,
      estimate,
      contactName,
      contextMeta,
      briefNote,
    });
  }, [
    orderCode,
    perspective,
    profile,
    selectedSolution,
    scopeSize,
    situation,
    involvesClientData,
    devRole,
    estimate,
    contactName,
    contextMeta,
    briefNote,
  ]);

  const handleSelectSolution = (nextId: SimulatorSolutionId) => {
    setSolutionId(nextId);
    if (nextId === 'resgate-sistema') {
      setSituation('resgate');
    } else if (nextId === 'casa-em-ordem') {
      setInvolvesClientData(true);
    }
  };

  const handleSolutionKeyDown = (e: KeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
    if (
      e.key !== 'ArrowRight' &&
      e.key !== 'ArrowLeft' &&
      e.key !== 'ArrowDown' &&
      e.key !== 'ArrowUp' &&
      e.key !== 'Home' &&
      e.key !== 'End'
    ) {
      return;
    }
    e.preventDefault();
    const total = SIMULATOR_SOLUTIONS.length;
    let columns = 2;
    if (solutionsGridRef.current && typeof window !== 'undefined') {
      const colTemplate = window
        .getComputedStyle(solutionsGridRef.current)
        .gridTemplateColumns.trim();
      const count = colTemplate ? colTemplate.split(/\s+/).length : 2;
      if (count >= 1 && count <= total) {
        columns = count;
      }
    }

    const nextIndex =
      e.key === 'Home'
        ? 0
        : e.key === 'End'
          ? total - 1
          : e.key === 'ArrowRight'
            ? (currentIndex + 1) % total
            : e.key === 'ArrowLeft'
              ? (currentIndex - 1 + total) % total
              : e.key === 'ArrowDown'
                ? (currentIndex + columns) % total
                : (currentIndex - columns + total) % total;

    const nextItem = SIMULATOR_SOLUTIONS[nextIndex];
    if (nextItem) {
      solutionRefs.current[nextItem.id]?.focus();
    }
  };

  const handlePerspectiveKeyDown = (
    e: KeyboardEvent<HTMLButtonElement>,
    currentIndex: number
  ) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft' && e.key !== 'Home' && e.key !== 'End') {
      return;
    }
    e.preventDefault();
    const total = SIMULATOR_PERSPECTIVE_OPTIONS.length;
    const nextIndex =
      e.key === 'Home'
        ? 0
        : e.key === 'End'
          ? total - 1
          : e.key === 'ArrowRight'
            ? (currentIndex + 1) % total
            : (currentIndex - 1 + total) % total;

    const nextOption = SIMULATOR_PERSPECTIVE_OPTIONS[nextIndex];
    if (nextOption) {
      setPerspective(nextOption.id);
      perspectiveRefs.current[nextOption.id]?.focus();
    }
  };

  const copyOrderToClipboard = async () => {
    let copied = false;
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(orderSummaryText);
        copied = true;
      } catch {
        copied = false;
      }
    }

    if (!copied) {
      copied = fallbackCopyToClipboard(orderSummaryText);
    }

    if (typeof window !== 'undefined') {
      const recordNoun = perspective === 'desenvolvedor' ? 'Ficha' : 'Solicitação';

      window.dispatchEvent(
        new CustomEvent('yuko:toast', {
          detail: {
            message: copied
              ? `${recordNoun} ${orderCode} copiada! Cole no Discord ou compartilhe via Yuko Field.`
              : `${recordNoun} ${orderCode} pronta! Baixe o .txt ou copie o resumo abaixo.`,
          },
        })
      );

      if (copied) {
        setCopiedRecently(true);
        if (copyTimerRef.current !== null) {
          window.clearTimeout(copyTimerRef.current);
        }
        copyTimerRef.current = window.setTimeout(() => {
          setCopiedRecently(false);
        }, 2400);
      }
    }
  };

  const handleDownloadTxt = () => {
    if (typeof document === 'undefined' || typeof URL === 'undefined') return;
    const blob = new Blob([orderSummaryText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${orderCode.toLowerCase()}-resumo-yuko.txt`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);

    window.dispatchEvent(
      new CustomEvent('yuko:toast', {
        detail: {
          message: `Arquivo ${orderCode.toLowerCase()}-resumo-yuko.txt baixado no dispositivo.`,
        },
      })
    );
  };

  const handleGenerateOrder = () => {
    setOrderGenerated(true);
    setTriageState({ status: 'idle' });
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('yuko:toast', {
          detail: {
            message: 'Resumo pronto para conferência! Copie, baixe o .txt ou ajuste os campos.',
          },
        })
      );
    }
  };

  const handleDirectTriageSubmit = async () => {
    if (!lgpdSendConsent || triageState.status === 'submitting') return;
    const summarySnapshot = orderSummaryText;
    const trimmedContact = contactName.trim();

    setTriageState({ status: 'submitting' });

    try {
      const response = await fetch(SIMULATOR_DIRECT_TRIAGE_CONFIG.endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          profile: perspective === 'desenvolvedor' ? 'dev' : 'empresa',
          summaryText: summarySnapshot,
          categoryCode: orderCode,
          lgpdConsent: true,
          ...(trimmedContact ? { contactHint: trimmedContact } : {}),
        }),
      });

      let parsed: {
        ok?: boolean;
        protocolId?: string;
        mode?: string;
        message?: string;
        code?: string;
      } | null = null;

      try {
        parsed = (await response.json()) as {
          ok?: boolean;
          protocolId?: string;
          mode?: string;
          message?: string;
          code?: string;
        };
      } catch {
        parsed = null;
      }

      if (!response.ok || !parsed?.ok || !parsed.protocolId) {
        const apiError =
          parsed?.message?.trim() ||
          (response.status === 400
            ? 'Os dados informados não passaram na validação de triagem (/api/triagem).'
            : 'O envio direto via /api/triagem não está disponível no momento.');
        setTriageState({
          status: 'error',
          errorMessage: apiError,
          errorCode: parsed?.code,
          protocolId: parsed?.protocolId,
          forSummary: summarySnapshot,
        });
        return;
      }

      const mode: 'forwarded' | 'protocol-only' =
        parsed.mode === 'forwarded' ? 'forwarded' : 'protocol-only';

      setTriageState({
        status: 'success',
        protocolId: parsed.protocolId,
        mode,
        apiMessage: parsed.message?.trim() || undefined,
        forSummary: summarySnapshot,
      });
    } catch {
      setTriageState({
        status: 'error',
        errorMessage:
          'Não foi possível conectar ao canal /api/triagem devido a uma falha de rede ou indisponibilidade temporária.',
        forSummary: summarySnapshot,
      });
    }
  };

  const activeTriageState: TriageSubmitState =
    triageState.status === 'idle' || triageState.status === 'submitting'
      ? triageState
      : triageState.forSummary === orderSummaryText
        ? triageState
        : { status: 'idle' };

  const networkSignalValue =
    perspective === 'desenvolvedor'
      ? devRole === 'executor'
        ? '1 dev + 2+ pares'
        : devRole === 'revisor'
          ? '2+ revisores'
          : '1 dev + 2+ pares · Suporte nomeado'
      : '1 dev + 2+ pares';

  const panelId = `sim-workspace-${uid}`;
  const nameInputId = `sim-name-${uid}`;
  const metaInputId = `sim-meta-${uid}`;
  const noteInputId = `sim-note-${uid}`;
  const consentCheckboxId = `sim-triage-consent-${uid}`;

  const isDevPerspective = perspective === 'desenvolvedor';

  return (
    <div className="sim-shell" aria-labelledby={headingId}>
      {/* Barra superior: seletor de perfil (2 perspectivas oficiais) */}
      <div className="sim-top-bar">
        <div
          className="sim-perspective-switch"
          role="tablist"
          aria-label="Escolha seu perfil no simulador"
        >
          {SIMULATOR_PERSPECTIVE_OPTIONS.map((opt, idx) => {
            const isSelected = perspective === opt.id;
            const tabId = `sim-tab-${opt.id}-${uid}`;
            return (
              <button
                key={opt.id}
                ref={(el) => {
                  perspectiveRefs.current[opt.id] = el;
                }}
                id={tabId}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls={panelId}
                tabIndex={isSelected ? 0 : -1}
                className={`sim-perspective-btn${isSelected ? ' is-active' : ''}`}
                onClick={() => setPerspective(opt.id)}
                onKeyDown={(e) => handlePerspectiveKeyDown(e, idx)}
              >
                <PerspectiveIcon id={opt.id} />
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Workspace 2 colunas */}
      <div
        id={panelId}
        className="sim-workspace"
        role="tabpanel"
        aria-labelledby={`sim-tab-${perspective}-${uid}`}
      >
        {/* Esquerda: Categorias, grupos de ajuste e campos locais opcionais */}
        <div className="sim-controls">
          <div
            ref={solutionsGridRef}
            className="sim-solutions-grid"
            role="group"
            aria-label="Escolha a categoria de pedido"
          >
            {SIMULATOR_SOLUTIONS.map((item, idx) => {
              const isSelected = item.id === solutionId;
              return (
                <button
                  key={item.id}
                  ref={(el) => {
                    solutionRefs.current[item.id] = el;
                  }}
                  type="button"
                  aria-pressed={isSelected}
                  className={`sim-solution-card${isSelected ? ' is-selected' : ''}`}
                  onClick={() => handleSelectSolution(item.id)}
                  onKeyDown={(e) => handleSolutionKeyDown(e, idx)}
                >
                  <span className="sim-solution-head">
                    <span className="sim-solution-icon" aria-hidden="true">
                      <SolutionIcon id={item.id} size={18} />
                    </span>
                    <strong className="sim-solution-title">{item.shortTitle}</strong>
                  </span>
                  <span className="sim-solution-desc">{item.categoryDescription}</span>
                </button>
              );
            })}
          </div>

          <div className="sim-tuning-strip">
            <div className="sim-tuning-groups">
              {isDevPerspective && (
                <div className="sim-tuning-group">
                  <span id={`sim-grp-role-${uid}`} className="sim-group-label">
                    Papel na rede
                  </span>
                  <div
                    className="sim-chip-row"
                    role="group"
                    aria-labelledby={`sim-grp-role-${uid}`}
                  >
                    {DEV_ROLE_ORDER.map((roleId) => {
                      const isActive = devRole === roleId;
                      const roleMeta = SIMULATOR_DEV_PROFILES[roleId];
                      return (
                        <button
                          key={roleId}
                          type="button"
                          aria-pressed={isActive}
                          className={`sim-chip${isActive ? ' is-active' : ''}`}
                          onClick={() => setDevRole(roleId)}
                        >
                          {roleMeta.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="sim-tuning-group">
                <span id={`sim-grp-scope-${uid}`} className="sim-group-label">
                  Alcance
                </span>
                <div
                  className="sim-chip-row"
                  role="group"
                  aria-labelledby={`sim-grp-scope-${uid}`}
                >
                  {SCOPE_OPTIONS.map((opt) => {
                    const isActive = scopeSize === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={isActive}
                        className={`sim-chip${isActive ? ' is-active' : ''}`}
                        onClick={() => setScopeSize(opt.id)}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="sim-tuning-group">
                <span id={`sim-grp-sit-${uid}`} className="sim-group-label">
                  Momento
                </span>
                <div
                  className="sim-chip-row"
                  role="group"
                  aria-labelledby={`sim-grp-sit-${uid}`}
                >
                  {SITUATION_OPTIONS.map((opt) => {
                    const isActive = situation === opt.id;
                    const isDisabled = solutionId === 'resgate-sistema' && opt.id !== 'resgate';
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={isDisabled}
                        aria-pressed={isActive}
                        className={`sim-chip${isActive ? ' is-active' : ''}`}
                        title={
                          isDisabled
                            ? 'Na categoria Resgate, o projeto já segue o modo Resgatar para retomada segura no repositório central.'
                            : undefined
                        }
                        onClick={() => setSituation(opt.id)}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="sim-tuning-group">
                <span id={`sim-grp-lgpd-${uid}`} className="sim-group-label">
                  Dados &amp; LGPD
                </span>
                <div
                  className="sim-chip-row"
                  role="group"
                  aria-labelledby={`sim-grp-lgpd-${uid}`}
                >
                  <button
                    type="button"
                    aria-pressed={!involvesClientData}
                    className={`sim-chip${!involvesClientData ? ' is-active' : ''}`}
                    onClick={() => setInvolvesClientData(false)}
                  >
                    Sem coleta pessoal
                  </button>
                  <button
                    type="button"
                    aria-pressed={involvesClientData}
                    className={`sim-chip sim-chip-data${involvesClientData ? ' is-active' : ''}`}
                    onClick={() => setInvolvesClientData(true)}
                  >
                    <ShieldIcon size={14} />
                    <span>Trata dados pessoais</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="sim-local-inputs">
              <div className="sim-inputs-grid">
                <div className="sim-field">
                  <label htmlFor={nameInputId} className="sim-field-label">
                    {isDevPerspective
                      ? 'Seu nome ou usuário Discord (opcional)'
                      : 'Seu nome ou empresa (opcional)'}
                  </label>
                  <input
                    id={nameInputId}
                    type="text"
                    className="sim-input"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder={
                      isDevPerspective ? 'Ex.: @dev_exemplo' : 'Ex.: Ana · Padaria Central'
                    }
                    maxLength={80}
                  />
                </div>

                <div className="sim-field">
                  <label htmlFor={metaInputId} className="sim-field-label">
                    {isDevPerspective
                      ? 'Stack principal (opcional)'
                      : 'Cidade ou ramo (opcional)'}
                  </label>
                  <input
                    id={metaInputId}
                    type="text"
                    className="sim-input"
                    value={contextMeta}
                    onChange={(e) => setContextMeta(e.target.value)}
                    placeholder={
                      isDevPerspective
                        ? 'Ex.: TypeScript, Node.js, PostgreSQL'
                        : 'Ex.: Campinas/SP · Alimentação'
                    }
                    maxLength={80}
                  />
                </div>
              </div>

              <div className="sim-field">
                <div className="sim-field-head">
                  <label htmlFor={noteInputId} className="sim-field-label">
                    {isDevPerspective
                      ? 'Interesse ou disponibilidade (opcional)'
                      : 'Resumo do que precisa (opcional)'}
                  </label>
                  <span className="sim-field-count" aria-live="polite">
                    {briefNote.length}/280
                  </span>
                </div>
                <textarea
                  id={noteInputId}
                  className="sim-textarea"
                  rows={2}
                  maxLength={280}
                  value={briefNote}
                  onChange={(e) => setBriefNote(e.target.value)}
                  placeholder={
                    isDevPerspective
                      ? 'Ex.: Disponível para executar ou revisar entregas semanais.'
                      : 'Ex.: Catálogo de produtos, agenda simples ou automação interna.'
                  }
                />
              </div>

              <p className="sim-privacy-guard">
                Preenchimento 100% local (nada é enviado a servidor). Não inclua CPF, senhas, chaves
                ou dados pessoais de clientes.
              </p>
            </div>
          </div>
        </div>

        {/* Direita: Síntese, medidor Piso <-> Teto, Termo v1.0 e recepção */}
        <div className="sim-results">
          <section className="sim-profile-card" aria-label="Perfil recomendado">
            <div className="sim-profile-head" aria-live="polite">
              <span className="sim-profile-emblem" aria-hidden="true">
                <SolutionIcon id={selectedSolution.id} size={18} />
              </span>
              <div className="sim-profile-head-meta">
                <span className="sim-profile-badge">{profile.badge}</span>
                <h3 className="sim-profile-title">{profile.title}</h3>
                <p className="sim-profile-summary">{profile.summary}</p>
              </div>
            </div>

            <div className="sim-signals-strip">
              <div className="sim-signal-item">
                <span className="sim-signal-label">Prazo</span>
                <strong className="sim-signal-value">{estimate.deadlineShort}</strong>
              </div>

              <div className="sim-signal-item">
                <span className="sim-signal-label">Cuidado</span>
                <strong className="sim-signal-value">
                  {involvesClientData ? 'LGPD · Dados sintéticos' : 'Coleta mínima · HTTPS'}
                </strong>
              </div>

              <div className="sim-signal-item">
                <span className="sim-signal-label">Rede</span>
                <strong className="sim-signal-value">{networkSignalValue}</strong>
              </div>
            </div>

            {perspective === 'empresa' && (
              <div className="sim-client-hook">
                <span className="sim-client-hook-label">
                  Na ponta (para o seu cliente final)
                </span>
                <p className="sim-client-hook-text">{selectedSolution.clientProfileHook}</p>
              </div>
            )}

            <div className="sim-complexity-meter">
              <div className="sim-cost-meter-head">
                <span className="sim-cost-end">Piso · {estimate.effortFloorLabel}</span>
                <span className="sim-cost-mid">{estimate.complexityLabel}</span>
                <span className="sim-cost-end">Teto · {estimate.effortCeilingLabel}</span>
              </div>
              <div
                className="sim-meter-rail"
                role="meter"
                aria-valuemin={1}
                aria-valuemax={4}
                aria-valuenow={estimate.complexityLevel}
                aria-valuetext={`${estimate.complexityLabel} — Piso: ${estimate.effortFloorLabel}, Teto: ${estimate.effortCeilingLabel}`}
                aria-label={`Faixa indicativa de complexidade: ${estimate.complexityLabel}, Piso ${estimate.effortFloorLabel} até Teto ${estimate.effortCeilingLabel} (sem valores em R$)`}
              >
                <div
                  className="sim-meter-interval"
                  style={{
                    left: `${estimate.floorPct}%`,
                    width: `${estimate.ceilingPct - estimate.floorPct}%`,
                  }}
                >
                  <span className="sim-meter-endpoint sim-meter-endpoint-floor" aria-hidden="true" />
                  <span
                    className="sim-meter-endpoint sim-meter-endpoint-ceiling"
                    aria-hidden="true"
                  />
                </div>
              </div>
            </div>

            <div className="sim-commercial-box">
              <span className="sim-commercial-badge">{estimate.commercialBadge}</span>
              <p className="sim-commercial-text">{estimate.commercialNote}</p>
              <p className="sim-commercial-text">
                Titularidade &amp; saída: domínios e dados permanecem com a empresa, e o código
                sob medida passa à sua titularidade mediante quitação (§9.1); bibliotecas
                comunitárias adotam licença MIT (§9.2); correção de defeitos durante assinatura
                ativa (§6.1) e Desligamento Assistido com aviso prévio formal, sem vendor lock-in
                (§8.1, §8.3).
              </p>
            </div>

            <div className="sim-actions-row">
              <button
                ref={generateBtnRef}
                type="button"
                className="btn btn-primary"
                onClick={handleGenerateOrder}
                aria-expanded={orderGenerated}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M7 3h10a2 2 0 0 1 2 2v14l-3.5-2-3.5 2-3.5-2L5 19V5a2 2 0 0 1 2-2z" />
                  <path d="M9 8h6M9 12h4" />
                </svg>
                <span>Gerar resumo para triagem</span>
              </button>

              <a
                href={DISCORD_INVITE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-tonal"
              >
                Abrir Discord ↗
              </a>
            </div>

            {orderGenerated && (
              <div
                className="sim-order-panel"
                role="region"
                aria-label={SIMULATOR_NEXT_STEP_GUIDES[perspective].panelAriaLabel}
              >
                <div className="sim-order-bar">
                  <div className="sim-order-bar-left">
                    <span className="sim-order-code">{orderCode}</span>
                    <span className="sim-order-level">{estimate.complexityLabel}</span>
                  </div>

                  <div className="sim-order-bar-actions">
                    <button
                      type="button"
                      className={`btn ${SIMULATOR_NEXT_STEP_GUIDES[perspective].primaryBarAction === 'copy' ? 'btn-primary' : 'btn-tonal'}`}
                      onClick={() => void copyOrderToClipboard()}
                    >
                      {copiedRecently ? 'Copiado ✓' : 'Copiar resumo'}
                    </button>
                    <button
                      type="button"
                      className={`btn ${SIMULATOR_NEXT_STEP_GUIDES[perspective].primaryBarAction === 'download' ? 'btn-primary' : 'btn-tonal'}`}
                      onClick={handleDownloadTxt}
                    >
                      Baixar resumo (.txt)
                    </button>
                    <button
                      type="button"
                      className="sim-order-close"
                      onClick={() => {
                        setOrderGenerated(false);
                        setLgpdSendConsent(false);
                        setTriageState({ status: 'idle' });
                        generateBtnRef.current?.focus();
                      }}
                      aria-label="Fechar resumo gerado"
                    >
                      ×
                    </button>
                  </div>
                </div>

                <div className="sim-what-next">
                  <div className="sim-what-next-head">
                    <h4 className="sim-what-next-title">O que acontece agora</h4>
                    <span className="sim-what-next-pill">100% local · sem envio automático</span>
                  </div>

                  <p className="sim-what-next-copy">
                    {SIMULATOR_NEXT_STEP_GUIDES[perspective].localPrivacyNote}
                  </p>
                  <p className="sim-what-next-copy">
                    Na triagem inicial (sem prazo fixo publicado), a faixa{' '}
                    <strong>{estimate.complexityLabel}</strong> (<strong>Piso ↔ Teto</strong>, sem
                    valores em R$) e o enquadramento <strong>{estimate.commercialBadge}</strong>{' '}
                    orientam o alinhamento de escopo — consulte{' '}
                    <a href="/manual/#termo">Termo v1.0</a>,{' '}
                    <a href="/manual/#glossario">Glossário</a> e{' '}
                    <a href="/governanca/#privacidade">Privacidade &amp; LGPD</a>.
                  </p>

                  <div className="sim-next-step-highlight">
                    <div className="sim-next-step-body">
                      <span className="sim-next-step-badge">
                        {SIMULATOR_NEXT_STEP_GUIDES[perspective].nextStepBadge}
                      </span>
                      <strong className="sim-next-step-title">
                        {SIMULATOR_NEXT_STEP_GUIDES[perspective].nextStepTitle}
                      </strong>
                      <p className="sim-next-step-desc">
                        {SIMULATOR_NEXT_STEP_GUIDES[perspective].nextStepDetail}
                      </p>
                    </div>
                    <a
                      href={DISCORD_INVITE_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-tonal sim-next-step-cta"
                    >
                      {SIMULATOR_NEXT_STEP_GUIDES[perspective].discordCtaLabel}
                    </a>
                  </div>

                  <div className="sim-direct-triage">
                    <div className="sim-direct-triage-head">
                      <strong className="sim-direct-triage-title">
                        {SIMULATOR_DIRECT_TRIAGE_CONFIG.sectionTitle}
                      </strong>
                      <span className="sim-direct-triage-badge">
                        {SIMULATOR_DIRECT_TRIAGE_CONFIG.sectionBadge}
                      </span>
                    </div>

                    <p className="sim-direct-triage-desc">
                      {SIMULATOR_DIRECT_TRIAGE_CONFIG.introText}
                    </p>

                    <label htmlFor={consentCheckboxId} className="sim-triage-consent">
                      <input
                        id={consentCheckboxId}
                        type="checkbox"
                        className="sim-triage-checkbox"
                        checked={lgpdSendConsent}
                        onChange={(e) => {
                          setLgpdSendConsent(e.target.checked);
                          if (activeTriageState.status === 'error') {
                            setTriageState({ status: 'idle' });
                          }
                        }}
                      />
                      <span>{SIMULATOR_DIRECT_TRIAGE_CONFIG.consentLabel}</span>
                    </label>

                    <div className="sim-direct-triage-actions">
                      <button
                        type="button"
                        className="btn btn-tonal sim-direct-triage-btn"
                        disabled={!lgpdSendConsent || activeTriageState.status === 'submitting'}
                        onClick={() => void handleDirectTriageSubmit()}
                      >
                        {activeTriageState.status === 'submitting'
                          ? SIMULATOR_DIRECT_TRIAGE_CONFIG.submittingLabel
                          : SIMULATOR_DIRECT_TRIAGE_CONFIG.submitLabel}
                      </button>
                    </div>

                    <div
                      className={`sim-triage-status${
                        activeTriageState.status === 'success'
                          ? ' is-success'
                          : activeTriageState.status === 'error'
                            ? ' is-error'
                            : activeTriageState.status === 'submitting'
                              ? ' is-pending'
                              : ''
                      }`}
                      aria-live="polite"
                      role="status"
                    >
                      {activeTriageState.status === 'submitting' && (
                        <p className="sim-triage-status-copy">
                          Validando e registrando solicitação no canal /api/triagem...
                        </p>
                      )}
                      {activeTriageState.status === 'success' && (
                        <>
                          <p className="sim-triage-status-title">
                            Protocolo: <code>{activeTriageState.protocolId}</code>{' '}
                            <span>
                              (
                              {activeTriageState.mode === 'forwarded'
                                ? 'encaminhado para triagem'
                                : 'protocolo validado'}
                              )
                            </span>
                          </p>
                          <p className="sim-triage-status-copy">
                            {activeTriageState.apiMessage ? `${activeTriageState.apiMessage} ` : ''}
                            {activeTriageState.mode === 'forwarded'
                              ? SIMULATOR_DIRECT_TRIAGE_CONFIG.forwardedHint
                              : SIMULATOR_DIRECT_TRIAGE_CONFIG.protocolOnlyHint}
                          </p>
                        </>
                      )}
                      {activeTriageState.status === 'error' && (
                        <>
                          <p className="sim-triage-status-title">
                            Envio direto não concluído
                            {activeTriageState.errorCode ? ` (${activeTriageState.errorCode})` : ''}
                            {activeTriageState.protocolId ? (
                              <>
                                {' '}
                                · Protocolo: <code>{activeTriageState.protocolId}</code>
                              </>
                            ) : null}
                          </p>
                          <p className="sim-triage-status-copy">
                            {activeTriageState.errorMessage}{' '}
                            {SIMULATOR_DIRECT_TRIAGE_CONFIG.fallbackHint}
                          </p>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <pre className="sim-preview-pre">{orderSummaryText}</pre>
              </div>
            )}

            <div className="sim-intake-guide">
              <p>
                <strong>Como encaminhar:</strong> via{' '}
                <strong>Canais Institucionais e Gerais</strong> no Discord (envie o .txt apenas no
                canal dedicado após triagem), por <strong>Yuko Field</strong> / indicação ou, após
                gerar o resumo, pelo envio direto opcional em <strong>/api/triagem</strong>.
              </p>
              <p className="sim-triage-note">
                <strong>Triagem &amp; guarda anti-PII (§8.1):</strong> avaliamos aderência,
                disponibilidade voluntária, criticidade e risco técnico/LGPD, sem prazo fixo
                publicado. Não inclua dados pessoais reais — veja{' '}
                <a href="/governanca/#privacidade">Privacidade &amp; LGPD</a>.
              </p>
            </div>

            <p className="sim-footer-note">
              Estimativa orientativa sem valores em R$ (combinado bilateral direto entre Prestador
              Executor e Microempresa) · <a href="/manual/#termo">Termo v1.0</a> ·{' '}
              <a href="/manual/#glossario">Glossário</a> ·{' '}
              <a href="/governanca/#privacidade">Privacidade &amp; LGPD</a> ·{' '}
              <a href="/manual/">Manual v1.0 ↗</a>
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
