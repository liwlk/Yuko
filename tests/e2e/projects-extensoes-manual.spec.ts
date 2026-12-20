import { expect, test } from '@playwright/test';

test.describe('Subpáginas: Projetos, Extensões e Manual v1.0', () => {
  test('/projetos/ filtra catálogo e destaca DK Dimos como Projeto Associado', async ({ page }) => {
    const response = await page.goto('/projetos/');
    expect(response?.status()).toBe(200);

    const cards = page.locator('[data-project-card="true"]');
    await expect(cards).toHaveCount(3);

    await page.getByRole('button', { name: 'Associados' }).click();
    await expect(cards).toHaveCount(1);
    await expect(cards.first()).toContainText('DK Dimos');
    await expect(cards.first()).toContainText('Projeto Associado');

    await page.getByRole('button', { name: 'Open Source' }).click();
    await expect(cards).toHaveCount(1);
    await expect(cards.first()).toContainText('Portal Web da Yuko');
    await expect(cards.first()).toContainText('MIT');

    await page.getByRole('button', { name: 'Sprints' }).click();
    await expect(cards).toHaveCount(1);
    await expect(cards.first()).toContainText('Sprint #01');
    await expect(cards.first()).toContainText('Yuko Sprint Kit');
    await expect(cards.first().locator('a[href="/sprint-kit/"]')).toBeVisible();

    await page.getByRole('button', { name: 'Todos' }).click();
    await expect(cards).toHaveCount(3);
  });

  test('/extensoes/ lista as 6 extensões, estratégia Hub não Ilha e estrutura Discord', async ({ page }) => {
    const response = await page.goto('/extensoes/');
    expect(response?.status()).toBe(200);

    for (const ext of ['Yuko Place', 'Yuko Dev', 'Yuko Inline', 'Yuko Make', 'Yuko Work', 'Yuko Field']) {
      await expect(page.locator('#extensoes')).toContainText(ext);
    }

    await expect(page.locator('#estrategia')).toContainText('Hub, não Ilha');
    await expect(page.locator('#estrategia')).toContainText('Build in Public');
    await expect(page.locator('#discord')).toContainText('COMEÇAR');
    await expect(page.locator('#discord')).toContainText('PARCEIROS');
    await expect(page.locator('#discord')).toContainText('#dk-dimos');
  });

  test('/manual/ exibe diretrizes MIT/segurança e filtra glossário', async ({ page }) => {
    const response = await page.goto('/manual/');
    expect(response?.status()).toBe(200);

    await expect(page.locator('#quadro')).toContainText('Edição Inaugural');
    await expect(page.locator('#regras')).toContainText('Licença MIT');
    await expect(page.locator('#regras')).toContainText('Zero segredos');

    const search = page.locator('#glossarySearch');
    const items = page.locator('[data-glossary-item="true"]');
    await search.scrollIntoViewIfNeeded();
    await expect(async () => {
      await search.fill('');
      await search.fill('70/30');
      await expect(items).toHaveCount(1, { timeout: 1000 });
    }).toPass({ timeout: 5000 });
    await expect(items.first()).toContainText('Regra 70/30');

    await page.getByRole('button', { name: /Limpar busca/i }).click();
    await expect(search).toHaveValue('');
    const total = await items.count();
    expect(total).toBeGreaterThanOrEqual(10);
  });
});
