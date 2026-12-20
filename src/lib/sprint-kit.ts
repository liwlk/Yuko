export type SprintExtension = 'Place' | 'Dev' | 'Inline' | 'Make' | 'Work' | 'Field';

export type SprintNeed =
  | 'Dev'
  | 'IA & Automação'
  | 'Design & Mídia'
  | 'Jogos'
  | 'Explorando';

export interface SprintProposalInput {
  title: string;
  summary: string;
  extension: SprintExtension;
  scope?: string;
  need?: SprintNeed | '';
  discordHandle?: string;
}

export interface SecretFinding {
  ruleId: string;
  label: string;
}

export interface SprintTemplateFile {
  id: 'readme' | 'license' | 'env' | 'security';
  filename: string;
  label: string;
  description: string;
  content: string;
}

export const SPRINT_EXTENSIONS: readonly SprintExtension[] = [
  'Place',
  'Dev',
  'Inline',
  'Make',
  'Work',
  'Field',
] as const;

export const SPRINT_NEEDS: readonly SprintNeed[] = [
  'Dev',
  'IA & Automação',
  'Design & Mídia',
  'Jogos',
  'Explorando',
] as const;

export const MAX_SPRINT_TITLE_LENGTH = 80;

const MAX_ISSUE_URL_LENGTH = 7500;
const TRUNCATION_NOTICE =
  '\n\n… (texto truncado para caber na URL; cole o restante manualmente)';

const EXTENSION_ISSUE_LABELS: Record<SprintExtension, string> = {
  Dev: 'Yuko Dev (Código & Templates MIT)',
  Inline: 'Yuko Inline (IA, Workflows & Automações)',
  Make: 'Yuko Make (Design, UI & Redes)',
  Place: 'Yuko Place (Comunidade & Jogos)',
  Work: 'Yuko Work (Infra / Fluxo de Sprint)',
  Field: 'Yuko Field (Pontes & Colabs)',
};

interface SecretRule {
  ruleId: string;
  label: string;
  pattern: RegExp;
}

const SECRET_RULES: readonly SecretRule[] = [
  {
    ruleId: 'github-token',
    label: 'Token do GitHub (ghp_/gho_/github_pat_)',
    pattern: /\b(?:gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,})\b/,
  },
  {
    ruleId: 'sk-api-key',
    label: 'Chave de API (prefixo sk-)',
    pattern: /\bsk-(?:[A-Za-z0-9]+-)?[A-Za-z0-9_-]{20,}\b/,
  },
  {
    ruleId: 'slack-token',
    label: 'Token do Slack (xox)',
    pattern: /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/,
  },
  {
    ruleId: 'aws-access-key',
    label: 'Chave de acesso AWS (AKIA)',
    pattern: /\bAKIA[0-9A-Z]{16}\b/,
  },
  {
    ruleId: 'discord-webhook',
    label: 'URL de webhook do Discord',
    pattern:
      /https?:\/\/(?:(?:ptb|canary)\.)?discord(?:app)?\.com\/api\/(?:v\d+\/)?webhooks\/\d+\/[A-Za-z0-9_-]{20,}/i,
  },
  {
    ruleId: 'discord-style-token',
    label: 'Token de 3 segmentos (formato estilo Discord)',
    pattern: /\b[A-Za-z0-9_-]{23,28}\.[A-Za-z0-9_-]{6}\.[A-Za-z0-9_-]{27,}\b/,
  },
  {
    ruleId: 'pem-private-key',
    label: 'Chave privada PEM (PRIVATE KEY)',
    pattern: /-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----/,
  },
  {
    ruleId: 'secret-assignment',
    label: 'Atribuição de segredo (password/senha/secret/token=valor)',
    pattern:
      /\b(?:[a-z0-9]+_)*(?:password|passwd|senha|secret|token|api[_-]?key)[ \t]*[:=][ \t]*(?:"(?![ \t]*(?:"|<[^>]+>|(?:your|seu|sua)[_-]|coloque|exemplo|example|placeholder|changeme|xxx+"|\*+"))[^"\r\n]{4,}"|'(?![ \t]*(?:'|<[^>]+>|(?:your|seu|sua)[_-]|coloque|exemplo|example|placeholder|changeme|xxx+'|\*+'))[^'\r\n]{4,}'|(?!(?:<[^>]+>|(?:your|seu|sua)[_-]|coloque|exemplo|example|placeholder|changeme|xxx+(?:\s|$)|\*+(?:\s|$)|null(?:\s|$)|undefined(?:\s|$)|none(?:\s|$)))[^\s"'`]{4,})/i,
  },
];

const DEFAULT_SCOPE_LINES = [
  '- [ ] Primeira versão funcional pequena (7 a 14 dias)',
  '- [ ] README claro e licença MIT',
  '- [ ] Zero segredos e apenas dados sintéticos (LGPD)',
].join('\n');

const MIT_LICENSE_TEXT = `MIT License

Copyright (c) 2026 Yuko

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
`;

function normalizeHandle(handle?: string): string {
  const trimmed = (handle ?? '').trim();
  if (!trimmed) {
    return '';
  }
  return trimmed.startsWith('@') ? trimmed : `@${trimmed}`;
}

function isValidExtension(value: unknown): value is SprintExtension {
  return (
    typeof value === 'string' &&
    (SPRINT_EXTENSIONS as readonly string[]).includes(value)
  );
}

function isValidNeed(value: unknown): value is SprintNeed {
  return (
    typeof value === 'string' &&
    (SPRINT_NEEDS as readonly string[]).includes(value)
  );
}

export function detectObviousSecrets(text: string): SecretFinding[] {
  if (!text) {
    return [];
  }

  const findings: SecretFinding[] = [];
  const seenRuleIds = new Set<string>();

  for (const rule of SECRET_RULES) {
    if (seenRuleIds.has(rule.ruleId)) {
      continue;
    }
    if (rule.pattern.test(text)) {
      seenRuleIds.add(rule.ruleId);
      findings.push({ ruleId: rule.ruleId, label: rule.label });
    }
  }

  return findings;
}

export function validateSprintInput(input: SprintProposalInput): {
  ok: boolean;
  errors: string[];
} {
  const errors: string[] = [];
  const title = (input.title ?? '').trim();
  const summary = (input.summary ?? '').trim();

  if (!title) {
    errors.push('Título da ideia é obrigatório.');
  } else if (title.length > MAX_SPRINT_TITLE_LENGTH) {
    errors.push(
      `O título deve ter no máximo ${MAX_SPRINT_TITLE_LENGTH} caracteres.`,
    );
  }

  if (!summary) {
    errors.push('Resumo objetivo é obrigatório.');
  }

  if (!isValidExtension(input.extension)) {
    errors.push('Escolha uma extensão válida da Yuko.');
  }

  if (input.need && !isValidNeed(input.need)) {
    errors.push('Escolha uma área de apoio válida ou deixe em branco.');
  }

  return {
    ok: errors.length === 0,
    errors,
  };
}

export function formatDiscordPost(input: SprintProposalInput): string {
  const title = input.title.trim() || '[Título da ideia]';
  const summary = input.summary.trim() || '[Resumo objetivo]';
  const extension = isValidExtension(input.extension) ? input.extension : 'Work';
  const scope = (input.scope ?? '').trim();
  const need = input.need && isValidNeed(input.need) ? input.need : '';
  const handle = normalizeHandle(input.discordHandle);

  const lines: string[] = [
    `**[Sprint] ${title}**`,
    `**Extensão:** Yuko ${extension}`,
    `**Tags sugeridas:** \`Ideia\` · \`Buscando apoio\``,
    '',
    '**Resumo**',
    summary,
    '',
    '**Escopo enxuto (7–14 dias)**',
    scope || DEFAULT_SCOPE_LINES,
  ];

  if (need) {
    lines.push('', `**Apoio desejado:** ${need}`);
  }

  if (handle) {
    lines.push(`**Contato:** ${handle}`);
  }

  lines.push(
    '',
    '---',
    'Canal sugerido: `#mural-de-ideias` · Licença padrão: MIT',
    'Segurança: zero segredos (tokens, chaves ou senhas) e apenas dados sintéticos (LGPD).',
  );

  return lines.join('\n');
}

export function formatGithubIssue(input: SprintProposalInput): string {
  const title = input.title.trim() || '[Título da ideia]';
  const summary = input.summary.trim() || '[Resumo objetivo]';
  const extension = isValidExtension(input.extension) ? input.extension : 'Work';
  const scope = (input.scope ?? '').trim();
  const need = input.need && isValidNeed(input.need) ? input.need : '';
  const handle = normalizeHandle(input.discordHandle);

  const lines: string[] = [
    '### Nome curto da ideia',
    '',
    title,
    '',
    '### Extensão principal',
    '',
    EXTENSION_ISSUE_LABELS[extension],
    '',
    '### O que queremos construir e por quê?',
    '',
    summary,
    '',
    '### Escopo enxuto (7 a 14 dias)',
    '',
    scope || DEFAULT_SCOPE_LINES,
  ];

  if (need) {
    lines.push('', '### Apoio desejado', '', need);
  }

  if (handle) {
    lines.push('', '### Seu @ no Discord (opcional)', '', handle);
  }

  lines.push(
    '',
    '---',
    '**Segurança:** não inclua tokens, senhas, chaves de API ou dados pessoais reais. Use apenas dados sintéticos (LGPD).',
  );

  return lines.join('\n');
}

export function buildGithubIssueUrl(
  input: SprintProposalInput,
  repoUrl = 'https://github.com/liwlk/Yuko',
): string {
  const cleanRepoUrl = repoUrl.trim().replace(/\/+$/, '');
  const baseUrl = `${cleanRepoUrl}/issues/new`;
  const title = input.title.trim() || 'Nova ideia';
  const issueTitle = `[Sprint] ${title}`;
  const fullBody = formatGithubIssue(input);

  const buildUrl = (body: string): string => {
    const params = new URLSearchParams({
      title: issueTitle,
      labels: 'sprint',
      body,
    });
    return `${baseUrl}?${params.toString()}`;
  };

  const fullUrl = buildUrl(fullBody);
  if (fullUrl.length <= MAX_ISSUE_URL_LENGTH) {
    return fullUrl;
  }

  let low = 0;
  let high = fullBody.length;
  let best = buildUrl(TRUNCATION_NOTICE.trimStart());

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const candidateBody = `${fullBody.slice(0, mid).trimEnd()}${TRUNCATION_NOTICE}`;
    const candidateUrl = buildUrl(candidateBody);

    if (candidateUrl.length <= MAX_ISSUE_URL_LENGTH) {
      best = candidateUrl;
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }

  return best;
}

export function buildSprintTemplates(
  input?: Partial<Pick<SprintProposalInput, 'title' | 'summary' | 'extension'>>,
): SprintTemplateFile[] {
  const title = input?.title?.trim() || 'Nome do projeto';
  const summary =
    input?.summary?.trim() ||
    'Descreva em poucas linhas o problema e a primeira versão funcional.';
  const extension = isValidExtension(input?.extension)
    ? input.extension
    : 'Work';

  const readmeContent = `# ${title}

> Projeto curto da Yuko (extensão **Yuko ${extension}**), construído em sprint de 7 a 14 dias sob licença MIT.

## Resumo

${summary}

## Princípios

- **Regra 70/30:** comunidade primeiro, entregas públicas pequenas e constantes.
- **Escopo enxuto:** entregue o essencial funcionando antes de ampliar.
- **Código aberto:** licenciado sob MIT.

## Como começar

1. Clone este repositório.
2. Se precisar de variáveis de ambiente, copie \`.env.example\` para \`.env\` e preencha localmente (nunca envie o \`.env\` ao Git).
3. Consulte \`SECURITY.md\` antes de publicar exemplos, prints ou dados de teste.

## Segurança e privacidade

- **Zero segredos:** nunca publique tokens, senhas, chaves de API ou webhooks no código, nas issues ou no Discord.
- **Dados sintéticos (LGPD):** use apenas dados fictícios ou anonimizados em exemplos, testes e capturas de tela.

## Licença

[MIT](./LICENSE) — Copyright (c) 2026 Yuko.
`;

  const envContent = `# Modelo de variáveis de ambiente (sem segredos)
# Copie este arquivo para .env apenas no seu ambiente local.
# Nunca faça commit do .env nem cole valores reais no Discord ou em Issues.

PUBLIC_APP_URL=
APP_ENV=
`;

  const securityContent = `# Política de Segurança

Este projeto segue a política aberta de sprints da **Yuko** (extensão **Yuko ${extension}**).

## Zero segredos

Nunca publique no repositório, em Pull Requests, em Issues ou em canais do Discord:

- Tokens pessoais ou de serviço
- Chaves de API ou credenciais de nuvem
- Senhas ou strings de conexão
- URLs de webhook ou chaves privadas PEM

Use \`.env.example\` apenas com nomes de variáveis vazios e mantenha valores reais exclusivamente no ambiente local ou no gerenciador de segredos da plataforma.

## Dados sintéticos (LGPD)

Em exemplos, documentação, testes automatizados e capturas de tela, utilize somente **dados sintéticos** (fictícios ou anonimizados). Não inclua nomes reais, e-mails pessoais, documentos ou conversas privadas sem base legal e consentimento.

## Como agir em caso de vazamento acidental

1. **Revogue ou rotacione** a credencial imediatamente no provedor de origem.
2. Remova a exposição do histórico do Git, quando aplicável.
3. Avise a pessoa mantenedora por canal privado ou via GitHub Security Advisory — **sem repetir o segredo** na mensagem.

## Reportar vulnerabilidades

Para falhas de segurança, abra um Security Advisory privado no repositório em vez de criar uma issue pública.
`;

  return [
    {
      id: 'readme',
      filename: 'README.md',
      label: 'README.md',
      description:
        'Apresentação enxuta do projeto, extensão Yuko, segurança e licença MIT.',
      content: readmeContent,
    },
    {
      id: 'license',
      filename: 'LICENSE',
      label: 'LICENSE',
      description: 'Licença MIT padrão (Copyright 2026 Yuko).',
      content: MIT_LICENSE_TEXT,
    },
    {
      id: 'env',
      filename: '.env.example',
      label: '.env.example',
      description:
        'Modelo de variáveis de ambiente vazio, sem nenhum token ou segredo.',
      content: envContent,
    },
    {
      id: 'security',
      filename: 'SECURITY.md',
      label: 'SECURITY.md',
      description:
        'Política de zero segredos, dados sintéticos (LGPD) e relato privado.',
      content: securityContent,
    },
  ];
}
