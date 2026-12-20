import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { DISCORD_INVITE_URL } from '../data/core';
import {
  MAX_SPRINT_TITLE_LENGTH,
  SPRINT_EXTENSIONS,
  SPRINT_NEEDS,
  buildGithubIssueUrl,
  buildSprintTemplates,
  detectObviousSecrets,
  formatDiscordPost,
  formatGithubIssue,
  validateSprintInput,
  type SecretFinding,
  type SprintExtension,
  type SprintNeed,
  type SprintProposalInput,
  type SprintTemplateFile,
} from '../lib/sprint-kit';

type PreviewTabId = 'discord' | 'github' | 'templates';

const PREVIEW_TABS: readonly { id: PreviewTabId; label: string }[] = [
  { id: 'discord', label: 'Post Discord' },
  { id: 'github', label: 'GitHub Issue' },
  { id: 'templates', label: 'Templates MIT' },
];

const SYNTHETIC_EXAMPLE: SprintProposalInput = {
  title: 'Lista de leitura comentada de IA aplicada (exemplo sintético)',
  summary:
    'Reunir 10 referências gratuitas e abertas em PT-BR com resumos curtos para quem está começando a explorar automações leves em grupo.',
  extension: 'Work',
  scope:
    '- Organizar critérios simples de seleção\n- Curar até 10 links públicos e gratuitos\n- Publicar índice em Markdown com README.md e LICENSE MIT\n- Revisar em par antes de encerrar a sprint',
  need: 'IA & Automação',
  discordHandle: '@exemplo-sintetico',
};

function notifyToast(message: string) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('yuko:toast', { detail: { message } }));
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) {
    return false;
  }
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export default function SprintKitBuilder() {
  const uid = useId();
  const titleId = `${uid}-title`;
  const titleHintId = `${uid}-title-hint`;
  const summaryId = `${uid}-summary`;
  const summaryHintId = `${uid}-summary-hint`;
  const extGroupLabelId = `${uid}-ext-label`;
  const scopeId = `${uid}-scope`;
  const scopeHintId = `${uid}-scope-hint`;
  const needId = `${uid}-need`;
  const handleId = `${uid}-handle`;
  const handleHintId = `${uid}-handle-hint`;
  const secretAlertId = `${uid}-secret-alert`;

  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [extension, setExtension] = useState<SprintExtension>('Work');
  const [scope, setScope] = useState('');
  const [need, setNeed] = useState<SprintNeed | ''>('');
  const [discordHandle, setDiscordHandle] = useState('');

  const [activeTab, setActiveTab] = useState<PreviewTabId>('discord');
  const [activeTemplateId, setActiveTemplateId] = useState<SprintTemplateFile['id']>('readme');
  const [statusMessage, setStatusMessage] = useState('');

  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const statusTimerRef = useRef<number | undefined>(undefined);

  const announceStatus = useCallback((message: string, toast = true) => {
    setStatusMessage(message);
    if (toast) notifyToast(message);
    if (typeof window === 'undefined') return;
    if (statusTimerRef.current !== undefined) {
      window.clearTimeout(statusTimerRef.current);
    }
    statusTimerRef.current = window.setTimeout(() => {
      setStatusMessage('');
    }, 5000);
  }, []);

  useEffect(() => {
    return () => {
      if (statusTimerRef.current !== undefined && typeof window !== 'undefined') {
        window.clearTimeout(statusTimerRef.current);
      }
    };
  }, []);

  const proposal = useMemo<SprintProposalInput>(
    () => ({
      title,
      summary,
      extension,
      scope,
      need,
      discordHandle,
    }),
    [title, summary, extension, scope, need, discordHandle]
  );

  const combinedText = useMemo(
    () => [title, summary, scope, discordHandle].filter(Boolean).join('\n'),
    [title, summary, scope, discordHandle]
  );

  const secretFindings = useMemo<SecretFinding[]>(() => {
    if (!combinedText.trim()) return [];
    const seen = new Set<string>();
    return detectObviousSecrets(combinedText).filter((finding) => {
      if (seen.has(finding.ruleId)) return false;
      seen.add(finding.ruleId);
      return true;
    });
  }, [combinedText]);

  const validation = useMemo(() => validateSprintInput(proposal), [proposal]);

  const hasSecrets = secretFindings.length > 0;
  const hasAnyContent = Boolean(title || summary || scope || need || discordHandle);
  const canPublishProposal = !hasSecrets && validation.ok;

  const discordPost = useMemo(() => formatDiscordPost(proposal), [proposal]);
  const githubIssueBody = useMemo(() => formatGithubIssue(proposal), [proposal]);
  const githubIssueUrl = useMemo(
    () => (canPublishProposal ? buildGithubIssueUrl(proposal) : ''),
    [canPublishProposal, proposal]
  );

  const templateFiles = useMemo(
    () =>
      buildSprintTemplates({
        title: title.trim() || undefined,
        summary: summary.trim() || undefined,
        extension,
      }),
    [title, summary, extension]
  );

  const activeTemplate = useMemo(
    () => templateFiles.find((file) => file.id === activeTemplateId) ?? templateFiles[0],
    [templateFiles, activeTemplateId]
  );

  const handleFillSynthetic = () => {
    setTitle(SYNTHETIC_EXAMPLE.title);
    setSummary(SYNTHETIC_EXAMPLE.summary);
    setExtension(SYNTHETIC_EXAMPLE.extension);
    setScope(SYNTHETIC_EXAMPLE.scope ?? '');
    setNeed(SYNTHETIC_EXAMPLE.need ?? '');
    setDiscordHandle(SYNTHETIC_EXAMPLE.discordHandle ?? '');
    announceStatus('Exemplo sintético preenchido localmente.', false);
  };

  const handleClear = () => {
    setTitle('');
    setSummary('');
    setExtension('Work');
    setScope('');
    setNeed('');
    setDiscordHandle('');
    announceStatus('Campos limpos.', false);
  };

  const handleCopy = async (content: string, successLabel: string) => {
    const ok = await copyTextToClipboard(content);
    if (ok) {
      announceStatus(successLabel);
    } else {
      announceStatus('Não foi possível copiar automaticamente. Selecione o texto no painel.');
    }
  };

  const handleDownloadTemplate = (file: SprintTemplateFile) => {
    if (hasSecrets) return;
    try {
      const blob = new Blob([file.content], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = file.filename;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      window.setTimeout(() => URL.revokeObjectURL(url), 100);
      announceStatus(`Arquivo ${file.filename} baixado localmente.`);
    } catch {
      announceStatus(`Não foi possível baixar ${file.filename}. Tente copiar o conteúdo.`);
    }
  };

  const handleTabKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    const lastIndex = PREVIEW_TABS.length - 1;
    let nextIndex: number | null = null;

    if (event.key === 'ArrowRight') nextIndex = index === lastIndex ? 0 : index + 1;
    else if (event.key === 'ArrowLeft') nextIndex = index === 0 ? lastIndex : index - 1;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = lastIndex;

    if (nextIndex === null) return;
    event.preventDefault();
    const nextTab = PREVIEW_TABS[nextIndex];
    if (!nextTab) return;
    setActiveTab(nextTab.id);
    tabRefs.current[nextIndex]?.focus();
  };

  return (
    <div className="sk-shell">
      {/* Formulário */}
      <section className="sk-panel" aria-labelledby="sk-form-heading">
        <div className="sk-panel-header">
          <div>
            <h2 id="sk-form-heading" className="sk-panel-title">
              Montar proposta
            </h2>
            <p className="sk-panel-subtitle">
              Tudo roda no seu navegador. Nenhum campo é enviado a servidores da Yuko.
            </p>
          </div>
          <div className="sk-header-actions">
            <button
              type="button"
              className="btn btn-tonal btn-sm"
              onClick={handleFillSynthetic}
            >
              Preencher exemplo sintético
            </button>
            {hasAnyContent && (
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={handleClear}
              >
                Limpar
              </button>
            )}
          </div>
        </div>

        {/* Alerta / Status Zero Segredos */}
        {hasSecrets ? (
          <div
            id={secretAlertId}
            className="sk-shield is-alert"
            role="alert"
            aria-labelledby={`${secretAlertId}-title`}
          >
            <p id={`${secretAlertId}-title`} className="sk-shield-title">
              Alerta Zero Segredos — exportação bloqueada
            </p>
            <p className="sk-shield-copy">
              Detectamos padrão compatível com credencial ou segredo. Por segurança, exibimos apenas
              a categoria (nunca o valor). Remova o trecho antes de copiar ou abrir uma Issue.
            </p>
            <ul className="sk-finding-list">
              {secretFindings.map((finding) => (
                <li key={finding.ruleId}>{finding.label}</li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="sk-shield is-safe" role="status" aria-live="polite">
            <p className="sk-shield-title">Verificação local Zero Segredos ativa</p>
            <p className="sk-shield-copy">
              Nenhum padrão óbvio de token, chave ou senha encontrado nos campos. Use sempre dados
              sintéticos (LGPD).
            </p>
          </div>
        )}

        <form className="sk-form" onSubmit={(event) => event.preventDefault()} noValidate>
          <div className="sk-field">
            <div className="sk-label-row">
              <label htmlFor={titleId} className="sk-label">
                Título da ideia <span className="sk-label-meta">(obrigatório)</span>
              </label>
              <span
                className={
                  title.length >= MAX_SPRINT_TITLE_LENGTH
                    ? 'sk-label-meta is-limit'
                    : 'sk-label-meta'
                }
                aria-live="polite"
              >
                {title.length}/{MAX_SPRINT_TITLE_LENGTH}
              </span>
            </div>
            <input
              id={titleId}
              className="sk-input"
              type="text"
              maxLength={MAX_SPRINT_TITLE_LENGTH}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Ex.: Guia aberto de acessibilidade para páginas estáticas"
              aria-describedby={hasSecrets ? `${titleHintId} ${secretAlertId}` : titleHintId}
              aria-invalid={hasSecrets || (title.length > 0 && title.length > MAX_SPRINT_TITLE_LENGTH)}
            />
            <p id={titleHintId} className="sk-hint">
              Curto e direto (até {MAX_SPRINT_TITLE_LENGTH} caracteres) para virar título no
              #mural-de-ideias e no GitHub.
            </p>
          </div>

          <div className="sk-field">
            <label htmlFor={summaryId} className="sk-label">
              Resumo objetivo <span className="sk-label-meta">(obrigatório)</span>
            </label>
            <textarea
              id={summaryId}
              className="sk-textarea"
              rows={3}
              value={summary}
              onChange={(event) => setSummary(event.target.value)}
              placeholder="Em 1–2 frases: que problema resolve e o que vai existir no final da sprint?"
              aria-describedby={hasSecrets ? `${summaryHintId} ${secretAlertId}` : summaryHintId}
              aria-invalid={hasSecrets}
            />
            <p id={summaryHintId} className="sk-hint">
              Evite nomes reais de clientes, e-mails privados ou chaves de API.
            </p>
          </div>

          <div className="sk-field">
            <span id={extGroupLabelId} className="sk-label">
              Extensão
            </span>
            <div className="sk-chip-group" role="group" aria-labelledby={extGroupLabelId}>
              {SPRINT_EXTENSIONS.map((ext) => {
                const isSelected = extension === ext;
                return (
                  <button
                    key={ext}
                    type="button"
                    className="sk-chip"
                    aria-pressed={isSelected}
                    onClick={() => setExtension(ext)}
                  >
                    {ext}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="sk-field">
            <label htmlFor={scopeId} className="sk-label">
              Escopo enxuto (7–14 dias) <span className="sk-label-meta">(opcional)</span>
            </label>
            <textarea
              id={scopeId}
              className="sk-textarea sk-textarea-mono"
              rows={4}
              value={scope}
              onChange={(event) => setScope(event.target.value)}
              placeholder={
                '- Definir entrega mínima\n- Criar README.md + LICENSE MIT\n- Revisar em par antes de publicar'
              }
              aria-describedby={hasSecrets ? `${scopeHintId} ${secretAlertId}` : scopeHintId}
              aria-invalid={hasSecrets}
            />
            <p id={scopeHintId} className="sk-hint">
              Uma lista curta ajuda outras pessoas a entrarem rápido sem burocracia.
            </p>
          </div>

          <div className="sk-row-2">
            <div className="sk-field">
              <label htmlFor={needId} className="sk-label">
                Precisa de apoio em <span className="sk-label-meta">(opcional)</span>
              </label>
              <select
                id={needId}
                className="sk-select"
                value={need}
                onChange={(event) => setNeed(event.target.value as SprintNeed | '')}
              >
                <option value="">Sem preferência</option>
                {SPRINT_NEEDS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div className="sk-field">
              <label htmlFor={handleId} className="sk-label">
                Seu @ no Discord <span className="sk-label-meta">(opcional)</span>
              </label>
              <input
                id={handleId}
                className="sk-input"
                type="text"
                value={discordHandle}
                onChange={(event) => setDiscordHandle(event.target.value)}
                placeholder="Ex.: @seu-usuario"
                aria-describedby={handleHintId}
              />
              <p id={handleHintId} className="sk-hint">
                Usado apenas no texto gerado para facilitar o contato.
              </p>
            </div>
          </div>
        </form>
      </section>

      {/* Pré-visualização e Exportação */}
      <section className="sk-panel" aria-labelledby="sk-preview-heading">
        <div className="sk-panel-header">
          <div>
            <h2 id="sk-preview-heading" className="sk-panel-title">
              Pré-visualização &amp; arquivos
            </h2>
            <p className="sk-panel-subtitle">
              Copie direto para o Discord/GitHub ou baixe os templates MIT prontos.
            </p>
          </div>
        </div>

        <div className="sk-tablist" role="tablist" aria-label="Visualizações do Sprint Kit">
          {PREVIEW_TABS.map((tab, index) => {
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabRefs.current[index] = el;
                }}
                id={`sk-tab-${tab.id}`}
                type="button"
                role="tab"
                className="sk-tab"
                aria-selected={isSelected}
                aria-controls={`sk-panel-${tab.id}`}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => setActiveTab(tab.id)}
                onKeyDown={(event) => handleTabKeyDown(event, index)}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Aba 1: Post Discord */}
        <div
          id="sk-panel-discord"
          className="sk-tabpanel"
          role="tabpanel"
          aria-labelledby="sk-tab-discord"
          hidden={activeTab !== 'discord'}
        >
          <div className="sk-panel-meta">
            <span>
              Canal sugerido: <strong>#mural-de-ideias</strong>
            </span>
            <span className="card-code">Tags: Ideia · Buscando apoio</span>
          </div>

          <div className="sk-code-wrap">
            <div className="sk-code-bar">
              <span className="sk-code-label">post-discord.md</span>
              {!hasAnyContent && <span className="sk-label-meta">Prévia de estrutura</span>}
            </div>
            <pre className="sk-pre">
              {discordPost}
            </pre>
          </div>

          <div className="sk-actions">
            <button
              type="button"
              className="btn btn-primary btn-sm"
              disabled={!canPublishProposal}
              onClick={() => handleCopy(discordPost, 'Post para #mural-de-ideias copiado.')}
            >
              Copiar post
            </button>
            <a
              href={DISCORD_INVITE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline btn-sm"
            >
              Abrir Discord ↗
            </a>
          </div>

          {hasSecrets ? (
            <p className="sk-action-note">
              Remova os possíveis segredos detectados para liberar a cópia do post.
            </p>
          ) : (
            !validation.ok && (
              <p className="sk-action-note">
                Preencha título e resumo para liberar a cópia do post.
              </p>
            )
          )}
        </div>

        {/* Aba 2: GitHub Issue */}
        <div
          id="sk-panel-github"
          className="sk-tabpanel"
          role="tabpanel"
          aria-labelledby="sk-tab-github"
          hidden={activeTab !== 'github'}
        >
          <div className="sk-panel-meta">
            <span>
              Compatível com o template <code>proposta-sprint.yml</code>
            </span>
            <span className="card-code">Label: sprint</span>
          </div>

          <div className="sk-code-wrap">
            <div className="sk-code-bar">
              <span className="sk-code-label">github-issue.md</span>
              {!hasAnyContent && <span className="sk-label-meta">Prévia de estrutura</span>}
            </div>
            <pre className="sk-pre">
              {githubIssueBody}
            </pre>
          </div>

          <div className="sk-actions">
            <button
              type="button"
              className="btn btn-tonal btn-sm"
              disabled={!canPublishProposal}
              onClick={() => handleCopy(githubIssueBody, 'Texto da GitHub Issue copiado.')}
            >
              Copiar Issue
            </button>
            {canPublishProposal ? (
              <a
                href={githubIssueUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary btn-sm"
              >
                Abrir Issue no GitHub ↗
              </a>
            ) : (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                disabled
                aria-disabled="true"
              >
                Abrir Issue no GitHub ↗
              </button>
            )}
          </div>

          {hasSecrets ? (
            <p className="sk-action-note">
              Remova os possíveis segredos detectados para liberar o link e a cópia da Issue.
            </p>
          ) : (
            !validation.ok && (
              <p className="sk-action-note">
                Preencha título e resumo para gerar e abrir a Issue no GitHub.
              </p>
            )
          )}
        </div>

        {/* Aba 3: Templates MIT */}
        <div
          id="sk-panel-templates"
          className="sk-tabpanel"
          role="tabpanel"
          aria-labelledby="sk-tab-templates"
          hidden={activeTab !== 'templates'}
        >
          <div className="sk-chip-group" role="group" aria-label="Selecionar template MIT">
            {templateFiles.map((file) => {
              const isSelected = activeTemplate?.id === file.id;
              return (
                <button
                  key={file.id}
                  type="button"
                  className="sk-chip"
                  aria-pressed={isSelected}
                  onClick={() => setActiveTemplateId(file.id)}
                >
                  {file.filename}
                </button>
              );
            })}
          </div>

          {activeTemplate && (
            <>
              <p className="sk-template-meta">{activeTemplate.description}</p>

              <div className="sk-code-wrap">
                <div className="sk-code-bar">
                  <span className="sk-code-label">{activeTemplate.filename}</span>
                  <span className="sk-label-meta">{activeTemplate.label}</span>
                </div>
                <pre className="sk-pre">
                  {activeTemplate.content}
                </pre>
              </div>

              <div className="sk-actions">
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={hasSecrets}
                  onClick={() =>
                    handleCopy(
                      activeTemplate.content,
                      `Conteúdo de ${activeTemplate.filename} copiado.`
                    )
                  }
                >
                  Copiar arquivo
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  disabled={hasSecrets}
                  onClick={() => handleDownloadTemplate(activeTemplate)}
                >
                  Baixar arquivo
                </button>
              </div>

              {hasSecrets && (
                <p className="sk-action-note">
                  Remova os possíveis segredos detectados nos campos antes de copiar ou baixar o
                  arquivo.
                </p>
              )}
            </>
          )}
        </div>

        <p className="sk-live-status" role="status" aria-live="polite">
          {statusMessage}
        </p>
      </section>
    </div>
  );
}
