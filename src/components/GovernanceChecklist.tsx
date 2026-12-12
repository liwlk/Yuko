import { useEffect, useId, useMemo, useRef, useState } from 'react';
import './governance-checklist.css';

type DiagnosticAxisId = 'continuidade' | 'lgpd';

interface DiagnosticItem {
  id: string;
  axis: DiagnosticAxisId;
  title: string;
  description: string;
  gapAction: string;
  refTag: string;
}

const DIAGNOSTIC_AXES: ReadonlyArray<{ id: DiagnosticAxisId; title: string }> = [
  { id: 'continuidade', title: 'Continuidade & Titularidade' },
  { id: 'lgpd', title: 'LGPD & Segurança' },
];

const DIAGNOSTIC_ITEMS: ReadonlyArray<DiagnosticItem> = [
  {
    id: 'dominio-hospedagem',
    axis: 'continuidade',
    title: 'Titularidade de domínio e hospedagem',
    description:
      'A microempresa possui login administrativo direto no provedor de domínio e nos servidores de produção.',
    gapAction: 'Solicitar transferência ou acesso administrativo titular de domínio e hospedagem.',
    refTag: 'Termo §5.2',
  },
  {
    id: 'repositorio-central',
    axis: 'continuidade',
    title: 'Código centralizado e sincronizado',
    description:
      'O código-fonte atualizado permanece em repositório central acessível à empresa, sem retenção em máquina local.',
    gapAction: 'Centralizar o repositório com branches sincronizadas e permissão titular.',
    refTag: 'Manual §7.4',
  },
  {
    id: 'registro-revisao',
    axis: 'continuidade',
    title: 'Registro escrito e revisão por 2+ pares',
    description:
      'Demandas e alterações relevantes têm ficha oficial (issue), critérios de aceite e aprovação independente de 2+ pares.',
    gapAction: 'Adotar ficha oficial por escrito e revisão técnica independente antes de publicar.',
    refTag: 'Manual §8.4 · §9',
  },
  {
    id: 'transicao-sem-lockin',
    axis: 'continuidade',
    title: 'Roteiro de operação e desligamento sem lock-in',
    description:
      'Há guia básico de uso, arquivo modelo .env.example e inventário técnico para troca de equipe sem multa punitiva.',
    gapAction: 'Documentar operação, variáveis modelo e passos de transição em código portátil.',
    refTag: 'Termo §8.3',
  },
  {
    id: 'coleta-minima',
    axis: 'lgpd',
    title: 'Coleta mínima e finalidade definida',
    description:
      'Formulários e rotinas solicitam apenas os dados estritamente necessários ao atendimento da microempresa Controladora.',
    gapAction: 'Revisar campos de formulários removendo dados pessoais supérfluos.',
    refTag: 'Manual §13.3',
  },
  {
    id: 'dados-sinteticos',
    axis: 'lgpd',
    title: 'Regra de Ouro: apenas dados sintéticos em testes',
    description:
      'Desenvolvimento local, homologação e testes usam dados fictícios ou anonimizados, nunca registros reais de clientes.',
    gapAction: 'Substituir cópias de produção em testes por massa sintética ou anonimizada.',
    refTag: 'Regra de Ouro',
  },
  {
    id: 'criptografia-segredos',
    axis: 'lgpd',
    title: 'HTTPS/TLS, hash seguro e ausência de segredos no código',
    description:
      'O tráfego usa HTTPS/TLS, senhas utilizam Argon2 ou bcrypt e chaves ficam em variáveis de ambiente fora do repositório.',
    gapAction: 'Habilitar HTTPS/TLS, migrar senhas para hash forte e remover segredos fixos.',
    refTag: 'Manual §10.5',
  },
  {
    id: 'direitos-auditoria',
    axis: 'lgpd',
    title: 'Direitos do titular e auditoria de dependências',
    description:
      'Existe fluxo claro para o titular consultar ou excluir dados e checagem recorrente de vulnerabilidades em pacotes.',
    gapAction: 'Definir rotina para pedidos de titulares e rodar auditoria automatizada de pacotes.',
    refTag: 'LGPD · DoD',
  },
];

const TOTAL_ITEMS = DIAGNOSTIC_ITEMS.length;

function resolveReadinessBand(checkedCount: number): {
  label: string;
  summary: string;
} {
  if (checkedCount === TOTAL_ITEMS) {
    return {
      label: 'Prontidão completa',
      summary:
        'Todos os 8 controles essenciais estão marcados. A operação demonstra base sólida de titularidade, continuidade e Privacy by Design.',
    };
  }
  if (checkedCount >= 6) {
    return {
      label: 'Boa maturidade operacional',
      summary:
        'A base principal está estruturada, restando ajustes pontuais para eliminar riscos residuais de dependência ou privacidade.',
    };
  }
  if (checkedCount >= 3) {
    return {
      label: 'Base em construção',
      summary:
        'Há práticas importantes em andamento, porém lacunas abertas ainda expõem a microempresa a interrupções ou falhas de conformidade.',
    };
  }
  return {
    label: 'Atenção prioritária',
    summary:
      'A maioria dos controles ainda não está marcada. Vale priorizar titularidade de acessos, repositório central e proteção mínima de dados.',
  };
}

function fallbackCopyText(text: string): boolean {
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

export default function GovernanceChecklist() {
  const uid = useId().replace(/:/g, '');
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({});
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'fallback'>('idle');
  const feedbackTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current !== null && typeof window !== 'undefined') {
        window.clearTimeout(feedbackTimerRef.current);
      }
    };
  }, []);

  const { checkedCount, percentage, axisCounts, uncheckedItems, checkedItems } = useMemo(() => {
    const checked: DiagnosticItem[] = [];
    const unchecked: DiagnosticItem[] = [];
    const perAxis: Record<DiagnosticAxisId, { checked: number; total: number }> = {
      continuidade: { checked: 0, total: 0 },
      lgpd: { checked: 0, total: 0 },
    };

    for (const item of DIAGNOSTIC_ITEMS) {
      perAxis[item.axis].total += 1;
      if (checkedIds[item.id]) {
        checked.push(item);
        perAxis[item.axis].checked += 1;
      } else {
        unchecked.push(item);
      }
    }

    const totalChecked = checked.length;
    const pct = Math.round((totalChecked / TOTAL_ITEMS) * 100);

    return {
      checkedCount: totalChecked,
      percentage: pct,
      axisCounts: perAxis,
      uncheckedItems: unchecked,
      checkedItems: checked,
    };
  }, [checkedIds]);

  const readiness = useMemo(() => resolveReadinessBand(checkedCount), [checkedCount]);

  const diagnosticReportText = useMemo(() => {
    const lines: string[] = [
      'YUKO — Diagnóstico de Continuidade & LGPD para Microempresas',
      `Prontidão atual: ${checkedCount} de ${TOTAL_ITEMS} controles (${percentage}%) — ${readiness.label}`,
      `Eixo 1 — Continuidade & Titularidade: ${axisCounts.continuidade.checked}/${axisCounts.continuidade.total}`,
      `Eixo 2 — LGPD & Segurança: ${axisCounts.lgpd.checked}/${axisCounts.lgpd.total}`,
      '',
      'Controles atendidos:',
      ...(checkedItems.length > 0
        ? checkedItems.map((item) => `- ✓ ${item.title} (${item.refTag})`)
        : ['- Nenhum controle marcado até o momento.']),
      '',
      'Lacunas identificadas para priorização:',
      ...(uncheckedItems.length > 0
        ? uncheckedItems.map((item) => `- ○ ${item.title}: ${item.gapAction}`)
        : ['- Nenhuma lacuna aberta neste autodiagnóstico.']),
      '',
      'Próximo passo sugerido: levar as lacunas priorizadas para o simulador em /#simulador.',
      'Observação: autodiagnóstico local sem coleta de PII; não substitui assessoria jurídica (Manual v1.0 · §1.2).',
    ];
    return lines.join('\n');
  }, [axisCounts, checkedCount, checkedItems, percentage, readiness.label, uncheckedItems]);

  function toggleItem(id: string) {
    setCheckedIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
    if (copyStatus !== 'idle') {
      setCopyStatus('idle');
    }
  }

  function handleClear() {
    setCheckedIds({});
    setCopyStatus('idle');
  }

  async function handleCopyDiagnostic() {
    if (feedbackTimerRef.current !== null && typeof window !== 'undefined') {
      window.clearTimeout(feedbackTimerRef.current);
      feedbackTimerRef.current = null;
    }

    let ok = false;
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(diagnosticReportText);
        ok = true;
      } catch {
        ok = false;
      }
    }

    if (!ok) {
      ok = fallbackCopyText(diagnosticReportText);
    }

    if (ok) {
      setCopyStatus('copied');
      if (typeof window !== 'undefined') {
        feedbackTimerRef.current = window.setTimeout(() => {
          setCopyStatus('idle');
        }, 4000);
      }
    } else {
      setCopyStatus('fallback');
    }
  }

  const headingId = `${uid}-diag-title`;
  const progressLabelId = `${uid}-progress-label`;

  return (
    <div
      id="diagnostico-prontidao"
      className="gov-diag-shell"
      role="region"
      aria-labelledby={headingId}
    >
      <div className="gov-diag-head">
        <div className="gov-diag-badges">
          <span className="gov-diag-badge">Autodiagnóstico gratuito</span>
          <span className="gov-diag-privacy-pill">
            100% local · sem coleta de PII · sem requisições externas
          </span>
        </div>
        <h3 id={headingId} className="gov-diag-title">
          Diagnóstico de Continuidade &amp; LGPD para Microempresas
        </h3>
        <p className="gov-diag-lead">
          Marque os controles já aplicados na operação digital da sua empresa para mapear lacunas de
          titularidade, continuidade técnica e privacidade antes de abrir um pedido.
        </p>
      </div>

      <div className="gov-diag-meter-card">
        <div className="gov-diag-meter-top">
          <div className="gov-diag-score-group" aria-live="polite">
            <span id={progressLabelId} className="gov-diag-score-text">
              {checkedCount} de {TOTAL_ITEMS} itens ({percentage}%)
            </span>
            <span className="gov-diag-band-pill">{readiness.label}</span>
          </div>
          <div className="gov-diag-axis-counts">
            <span>
              Continuidade: {axisCounts.continuidade.checked}/{axisCounts.continuidade.total}
            </span>
            <span>
              LGPD &amp; Segurança: {axisCounts.lgpd.checked}/{axisCounts.lgpd.total}
            </span>
          </div>
        </div>

        <div
          className="gov-diag-progress-rail"
          role="progressbar"
          aria-labelledby={progressLabelId}
          aria-valuenow={checkedCount}
          aria-valuemin={0}
          aria-valuemax={TOTAL_ITEMS}
        >
          <div className="gov-diag-progress-fill" style={{ width: `${percentage}%` }} />
        </div>
      </div>

      <div className="gov-diag-axes">
        {DIAGNOSTIC_AXES.map((axis) => {
          const items = DIAGNOSTIC_ITEMS.filter((item) => item.axis === axis.id);
          const count = axisCounts[axis.id];
          return (
            <div key={axis.id} className="gov-diag-axis">
              <div className="gov-diag-axis-head">
                <h4 className="gov-diag-axis-title">{axis.title}</h4>
                <span className="gov-diag-axis-tally">
                  {count.checked}/{count.total}
                </span>
              </div>
              <ul className="gov-diag-list">
                {items.map((item) => {
                  const isChecked = Boolean(checkedIds[item.id]);
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={isChecked}
                        className="gov-diag-item"
                        onClick={() => toggleItem(item.id)}
                      >
                        <span className="gov-diag-checkbox" aria-hidden="true">
                          {isChecked ? (
                            <svg
                              width="14"
                              height="14"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="3"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                          ) : null}
                        </span>
                        <span className="gov-diag-item-body">
                          <span className="gov-diag-item-top">
                            <span className="gov-diag-item-title">{item.title}</span>
                            <span className="gov-diag-item-tag">{item.refTag}</span>
                          </span>
                          <span className="gov-diag-item-desc">{item.description}</span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>

      <div className="gov-diag-summary" aria-live="polite">
        <h4 className="gov-diag-summary-title">Resumo qualitativo de lacunas</h4>
        <p className="gov-diag-summary-text">{readiness.summary}</p>
        {uncheckedItems.length > 0 && (
          <ul className="gov-diag-gap-list">
            {uncheckedItems.slice(0, 4).map((item) => (
              <li key={item.id}>
                <strong>{item.title}:</strong> {item.gapAction}
              </li>
            ))}
            {uncheckedItems.length > 4 && (
              <li>
                Mais {uncheckedItems.length - 4}{' '}
                {uncheckedItems.length - 4 === 1 ? 'controle aberto' : 'controles abertos'} no
                checklist acima — copie o diagnóstico para ver a lista completa.
              </li>
            )}
          </ul>
        )}
        <p className="gov-diag-note">
          Este autodiagnóstico orientativo não coleta dados pessoais, não envia informações pela
          rede e não substitui assessoria jurídica especializada (Manual v1.0 · §1.2).
        </p>
      </div>

      <div className="gov-diag-actions">
        <button type="button" className="btn btn-tonal btn-sm" onClick={handleCopyDiagnostic}>
          Copiar diagnóstico
        </button>
        {checkedCount > 0 && (
          <button type="button" className="btn btn-outline btn-sm" onClick={handleClear}>
            Limpar marcações
          </button>
        )}
        <a href="/#simulador" className="btn btn-primary btn-sm">
          Levar diagnóstico para o simulador →
        </a>
        <p className="gov-diag-feedback" aria-live="polite">
          {copyStatus === 'copied'
            ? 'Diagnóstico copiado para a área de transferência.'
            : copyStatus === 'fallback'
              ? 'Cópia automática indisponível neste navegador; copie o texto abaixo:'
              : ''}
        </p>
      </div>

      {copyStatus === 'fallback' && (
        <pre className="gov-diag-fallback-pre">{diagnosticReportText}</pre>
      )}
    </div>
  );
}
