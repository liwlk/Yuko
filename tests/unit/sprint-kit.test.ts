import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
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
  type SprintProposalInput,
} from '../../src/lib/sprint-kit.ts';

function assertFindingWithoutEcho(text: string, expectedRuleId: string, secretValue: string): void {
  const findings = detectObviousSecrets(text);
  assert.ok(
    findings.some((finding) => finding.ruleId === expectedRuleId),
    `Expected rule "${expectedRuleId}" to match`,
  );
  for (const finding of findings) {
    assert.equal(finding.ruleId.includes(secretValue), false);
    assert.equal(finding.label.includes(secretValue), false);
    assert.deepEqual(Object.keys(finding).sort(), ['label', 'ruleId']);
  }
}

function assertNoForbiddenBotTerms(content: string): void {
  const bannedTerms = [
    ['yuko', 'bot'].join('-'),
    ['yuko', 'bot'].join(' '),
    ['discord', 'js'].join('.'),
    ['dis', 'cloud'].join(''),
  ];
  for (const term of bannedTerms) {
    assert.equal(
      content.toLowerCase().includes(term),
      false,
      `Found forbidden term: ${term}`,
    );
  }
}

describe('constants', () => {
  it('exposes the 6 Yuko extensions, 5 needs, and title limit of 80', () => {
    assert.deepEqual(SPRINT_EXTENSIONS, [
      'Place',
      'Dev',
      'Inline',
      'Make',
      'Work',
      'Field',
    ]);
    assert.deepEqual(SPRINT_NEEDS, [
      'Dev',
      'IA & Automação',
      'Design & Mídia',
      'Jogos',
      'Explorando',
    ]);
    assert.equal(MAX_SPRINT_TITLE_LENGTH, 80);
  });
});

describe('detectObviousSecrets', () => {
  it('returns empty array for normal PT-BR text and safe placeholders', () => {
    const samples = [
      '',
      'Ideia para melhorar o fluxo de sprints semanais com checklist acessível.',
      'Usaremos dados sintéticos (LGPD) e nenhum token será publicado no canal.',
      'Componente task-manager-com-filtro-avancado-e-ordenacao em React.',
      'secretaria=ana e token nunca deve ser colado em issues públicas.',
      'PUBLIC_APP_URL=\nAPP_ENV=\nAPI_TOKEN=\nDB_PASSWORD=""\nSECRET=\'\'',
      'TOKEN=seu_token_aqui\nSENHA=exemplo\nAPI_KEY=<coloque-localmente>',
      'API_TOKEN=\nOUTRO_CAMPO=valor_normal_aqui',
      'Veja o portal em https://yuko-one.vercel.app/projetos/ e o manual.',
    ];

    for (const sample of samples) {
      assert.deepEqual(
        detectObviousSecrets(sample),
        [],
        `Unexpected finding for: ${sample}`,
      );
    }
  });

  it('detects GitHub tokens (ghp_, gho_, github_pat_) without echoing value', () => {
    const ghp = ['ghp', '_'].join('') + 'A'.repeat(36);
    const gho = ['gho', '_'].join('') + 'B'.repeat(36);
    const pat = ['github', 'pat', ''].join('_') + 'C'.repeat(40);

    assertFindingWithoutEcho(`Meu token é ${ghp}`, 'github-token', ghp);
    assertFindingWithoutEcho(`Auth: ${gho}`, 'github-token', gho);
    assertFindingWithoutEcho(`PAT ${pat}`, 'github-token', pat);
  });

  it('detects sk- API keys without echoing value', () => {
    const key = ['sk', 'proj'].join('-') + '-' + 'x'.repeat(32);
    assertFindingWithoutEcho(`Chave ${key}`, 'sk-api-key', key);
  });

  it('detects Slack tokens (xox) without echoing value', () => {
    const slack = ['xoxb', '1234567890', 'abcdefghijkl'].join('-');
    assertFindingWithoutEcho(`Slack: ${slack}`, 'slack-token', slack);
  });

  it('detects AWS access keys (AKIA) without echoing value', () => {
    const awsKey = ['AK', 'IA'].join('') + 'IOSFODNN7EXAMPLE';
    assertFindingWithoutEcho(`AWS=${awsKey}`, 'aws-access-key', awsKey);
  });

  it('detects Discord webhook URLs without echoing value', () => {
    const webhook =
      'https://' +
      ['discord', 'com'].join('.') +
      '/api/webhooks/123456789012345678/' +
      'W'.repeat(32);
    assertFindingWithoutEcho(`Webhook: ${webhook}`, 'discord-webhook', webhook);
  });

  it('detects 3-segment Discord-style tokens without echoing value', () => {
    const threeSeg = ['M'.repeat(24), 'A'.repeat(6), 'b'.repeat(28)].join('.');
    assertFindingWithoutEcho(`Token ${threeSeg}`, 'discord-style-token', threeSeg);
  });

  it('detects PEM PRIVATE KEY headers without echoing value', () => {
    const pemHeader = ['-----BEGIN', 'RSA', 'PRIVATE', 'KEY-----'].join(' ');
    assertFindingWithoutEcho(`${pemHeader}\nabc`, 'pem-private-key', pemHeader);
  });

  it('detects password/senha/secret/token assignments without echoing value', () => {
    const assignments = [
      { key: 'password', val: 'MinhaSenhaForte1' },
      { key: 'senha', val: 'segredo_sintetico' },
      { key: 'secret', val: 'valor_confidencial_99' },
      { key: 'token', val: 'abc123456789' },
    ];

    for (const item of assignments) {
      const text = `${item.key}=${item.val}`;
      assertFindingWithoutEcho(text, 'secret-assignment', item.val);
    }
  });

  it('deduplicates multiple matches of the same ruleId', () => {
    const first = ['ghp', '_'].join('') + 'A'.repeat(36);
    const second = ['gho', '_'].join('') + 'B'.repeat(36);
    const findings = detectObviousSecrets(`${first} e depois ${second}`);
    const githubMatches = findings.filter((f) => f.ruleId === 'github-token');
    assert.equal(githubMatches.length, 1);
  });
});

describe('validateSprintInput', () => {
  it('accepts valid input and title with exactly 80 chars', () => {
    const input: SprintProposalInput = {
      title: 'A'.repeat(MAX_SPRINT_TITLE_LENGTH),
      summary: 'Construir um guia interativo enxuto para sprints.',
      extension: 'Work',
      need: 'Dev',
      discordHandle: 'ana',
    };
    assert.deepEqual(validateSprintInput(input), { ok: true, errors: [] });
  });

  it('rejects empty title, oversized title, empty summary, and invalid extension', () => {
    const emptyTitle = validateSprintInput({
      title: '   ',
      summary: 'Resumo válido.',
      extension: 'Dev',
    });
    assert.equal(emptyTitle.ok, false);
    assert.ok(emptyTitle.errors.some((e) => e.includes('Título')));

    const longTitle = validateSprintInput({
      title: 'A'.repeat(MAX_SPRINT_TITLE_LENGTH + 1),
      summary: 'Resumo válido.',
      extension: 'Dev',
    });
    assert.equal(longTitle.ok, false);
    assert.ok(longTitle.errors.some((e) => e.includes('80')));

    const emptySummary = validateSprintInput({
      title: 'Ideia válida',
      summary: '',
      extension: 'Dev',
    });
    assert.equal(emptySummary.ok, false);
    assert.ok(emptySummary.errors.some((e) => e.includes('Resumo')));

    const badExt = validateSprintInput({
      title: 'Ideia válida',
      summary: 'Resumo válido.',
      extension: 'Invalida' as SprintProposalInput['extension'],
    });
    assert.equal(badExt.ok, false);
    assert.ok(badExt.errors.some((e) => e.includes('extensão')));
  });
});

describe('formatters and GitHub URL builder', () => {
  const sampleInput: SprintProposalInput = {
    title: 'Checklist de Acessibilidade',
    summary: 'Lista prática e leve para revisar páginas estáticas antes da entrega.',
    extension: 'Make',
    scope: '- [ ] Mapa de itens WCAG AA\n- [ ] Exportação em Markdown',
    need: 'Design & Mídia',
    discordHandle: 'pessoa_exemplo',
  };

  it('formats Discord post for #mural-de-ideias with tags and safety notice', () => {
    const post = formatDiscordPost(sampleInput);
    assert.ok(post.includes('#mural-de-ideias'));
    assert.ok(post.includes('Ideia'));
    assert.ok(post.includes('Buscando apoio'));
    assert.ok(post.includes('Yuko Make'));
    assert.ok(post.includes('zero segredos'));
    assert.ok(post.includes('dados sintéticos (LGPD)'));
    assert.ok(post.includes('@pessoa_exemplo'));
    assertNoForbiddenBotTerms(post);
  });

  it('formats GitHub issue matching proposta-sprint.yml fields', () => {
    const body = formatGithubIssue(sampleInput);
    assert.ok(body.includes('### Nome curto da ideia'));
    assert.ok(body.includes('### Extensão principal'));
    assert.ok(body.includes('Yuko Make (Design, UI & Redes)'));
    assert.ok(body.includes('### O que queremos construir e por quê?'));
    assert.ok(body.includes('### Escopo enxuto (7 a 14 dias)'));
    assert.ok(body.includes('### Seu @ no Discord (opcional)'));
    assert.ok(body.includes('dados sintéticos (LGPD)'));
    assertNoForbiddenBotTerms(body);
  });

  it('builds GitHub issue URL with labels=sprint and truncates long bodies safely', () => {
    const shortUrl = buildGithubIssueUrl(sampleInput, 'https://github.com/liwlk/Yuko/');
    const parsed = new URL(shortUrl);
    assert.equal(parsed.origin, 'https://github.com');
    assert.equal(parsed.pathname, '/liwlk/Yuko/issues/new');
    assert.equal(parsed.searchParams.get('labels'), 'sprint');
    assert.equal(parsed.searchParams.get('title'), '[Sprint] Checklist de Acessibilidade');
    assert.ok(parsed.searchParams.get('body')?.includes('Checklist de Acessibilidade'));

    const hugeUrl = buildGithubIssueUrl({
      ...sampleInput,
      scope: 'Descrição com acentuação e detalhe — '.repeat(400),
    });
    assert.ok(hugeUrl.length <= 7500, `URL too long: ${hugeUrl.length}`);
    const parsedHuge = new URL(hugeUrl);
    assert.ok(parsedHuge.searchParams.get('body')?.includes('truncado'));
  });
});

describe('buildSprintTemplates', () => {
  it('returns 4 clean MIT templates with zero secrets and no bot references', () => {
    const templates = buildSprintTemplates({
      title: 'Guia de Revisão',
      summary: 'Checklist simples para projetos web abertos.',
      extension: 'Dev',
    });

    assert.deepEqual(
      templates.map((t) => ({ id: t.id, filename: t.filename })),
      [
        { id: 'readme', filename: 'README.md' },
        { id: 'license', filename: 'LICENSE' },
        { id: 'env', filename: '.env.example' },
        { id: 'security', filename: 'SECURITY.md' },
      ],
    );

    const [readme, license, env, security] = templates;
    assert.ok(readme.content.includes('# Guia de Revisão'));
    assert.ok(readme.content.includes('Yuko Dev'));
    assert.ok(license.content.includes('MIT License'));
    assert.ok(license.content.includes('Copyright (c) 2026 Yuko'));
    assert.ok(env.content.includes('PUBLIC_APP_URL='));
    assert.ok(security.content.toLowerCase().includes('zero segredos'));
    assert.ok(security.content.includes('LGPD'));

    for (const file of templates) {
      assert.deepEqual(
        detectObviousSecrets(file.content),
        [],
        `Template ${file.filename} triggered secret detector`,
      );
      assertNoForbiddenBotTerms(file.content);
    }
  });

  it('works with no arguments using neutral non-fake defaults', () => {
    const templates = buildSprintTemplates();
    assert.equal(templates.length, 4);
    assert.ok(templates[0].content.includes('# Nome do projeto'));
  });
});
