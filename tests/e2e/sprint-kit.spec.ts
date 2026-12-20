import { expect, test } from '@playwright/test';
import { assertNoHorizontalOverflow, assertZeroAxeViolations } from './helpers/a11y';

const FORBIDDEN_BOT_PATTERNS = [
  new RegExp(['yuko', '-', 'bot'].join(''), 'i'),
  new RegExp(['yuko', '\\s+', 'bot'].join(''), 'i'),
  new RegExp(['dis', 'cloud'].join(''), 'i'),
  new RegExp(['discord', '\\.', 'js'].join(''), 'i'),
];

const TEMPLATE_FILES = ['README.md', 'LICENSE', '.env.example', 'SECURITY.md'] as const;

test.describe('Yuko Sprint Kit (/sprint-kit/)', () => {
  test('carrega com status 200, sem erros de console, WCAG 2.2 AA e sem termos de bot', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => consoleErrors.push(err.message));

    await page.setViewportSize({ width: 1440, height: 900 });
    const response = await page.goto('/sprint-kit/');
    expect(response?.status()).toBe(200);

    await assertNoHorizontalOverflow(page, '/sprint-kit/ desktop');
    await assertZeroAxeViolations(page, '/sprint-kit/ desktop');

    const bodyText = await page.locator('body').innerText();
    for (const pattern of FORBIDDEN_BOT_PATTERNS) {
      expect(bodyText, `unexpected match for ${pattern} on /sprint-kit/`).not.toMatch(pattern);
    }

    await page.setViewportSize({ width: 390, height: 844 });
    await assertNoHorizontalOverflow(page, '/sprint-kit/ mobile');

    expect(consoleErrors, 'console/page errors on /sprint-kit/').toEqual([]);
  });

  test('gera pré-visualização no Post Discord ao preencher título e resumo', async ({ page }) => {
    await page.goto('/sprint-kit/');

    const sampleTitle = 'Checklist aberto de acessibilidade estática';
    const sampleSummary =
      'Reunir um roteiro curto em PT-BR para revisar contraste, teclado e foco em páginas estáticas.';

    await page.getByLabel(/Título da ideia/i).fill(sampleTitle);
    await page.getByLabel(/Resumo objetivo/i).fill(sampleSummary);

    const discordPanel = page.getByRole('tabpanel', { name: 'Post Discord' });
    await expect(discordPanel).toContainText('#mural-de-ideias');
    await expect(discordPanel.locator('pre')).toContainText(sampleTitle);
    await expect(discordPanel.locator('pre')).toContainText(sampleSummary);
    await expect(discordPanel.getByRole('button', { name: 'Copiar post' })).toBeEnabled();
  });

  test('dispara alerta Zero Segredos sem ecoar valor e bloqueia cópia/abertura de Issue', async ({
    page,
  }) => {
    await page.goto('/sprint-kit/');

    const syntheticToken = ['ghp', '_'].join('') + 'A'.repeat(36);

    await page.getByLabel(/Título da ideia/i).fill('Sprint de teste sintético');
    await page.getByLabel(/Resumo objetivo/i).fill(`Referência sintética: ${syntheticToken}`);

    const alert = page.getByRole('alert');
    await expect(alert).toBeVisible();
    await expect(alert).toContainText(/Zero Segredos/i);
    await expect(alert).not.toContainText(syntheticToken);

    await expect(page.getByRole('button', { name: 'Copiar post' })).toBeDisabled();

    await page.getByRole('tab', { name: 'GitHub Issue' }).click();
    const githubPanel = page.getByRole('tabpanel', { name: 'GitHub Issue' });
    await expect(githubPanel.getByRole('button', { name: 'Copiar Issue' })).toBeDisabled();
    await expect(
      githubPanel.getByRole('button', { name: /Abrir Issue no GitHub/i }),
    ).toBeDisabled();
  });

  test('aba Templates MIT exibe README.md, LICENSE, .env.example e SECURITY.md', async ({
    page,
  }) => {
    await page.goto('/sprint-kit/');

    await page.getByRole('tab', { name: 'Templates MIT' }).click();
    const templatesPanel = page.getByRole('tabpanel', { name: 'Templates MIT' });
    const selectorGroup = templatesPanel.getByRole('group', { name: 'Selecionar template MIT' });

    for (const filename of TEMPLATE_FILES) {
      const btn = selectorGroup.getByRole('button', { name: filename, exact: true });
      await expect(btn).toBeVisible();
      await btn.click();
      await expect(btn).toHaveAttribute('aria-pressed', 'true');
      await expect(templatesPanel.locator('.sk-code-label')).toHaveText(filename);
      await expect(templatesPanel.locator('pre')).not.toBeEmpty();
    }
  });
});
