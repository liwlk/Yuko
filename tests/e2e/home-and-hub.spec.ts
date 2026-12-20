import { expect, test } from '@playwright/test';
import { DISCORD_INVITE_URL, GITHUB_REPO_URL } from './helpers/constants';

test.describe('Home & Ciclo de Sprints (Yuko v1.0)', () => {
  test('exibe Hero, CTAs oficiais, modelo de hub e regra 70/30', async ({ page }) => {
    const response = await page.goto('/');
    expect(response?.status()).toBe(200);

    await expect(page).toHaveTitle(/Yuko — Comunidade, Laboratório Digital/i);
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Construa, teste/i);

    const discordCta = page.locator('.hero-actions a').first();
    await expect(discordCta).toHaveAttribute('href', DISCORD_INVITE_URL);
    await expect(discordCta).toHaveAttribute('target', '_blank');
    await expect(discordCta).toHaveAttribute('rel', /noopener/);

    await expect(page.locator('#cardComunidade')).toContainText('Comunidade & Laboratório Digital');
    await expect(page.locator('#cardAssociado')).toContainText('DK Dimos');
    await expect(page.locator('#cardAssociado')).toContainText('Projeto Associado');

    await expect(page.locator('#ritmo')).toContainText('70% Convivência & Retenção');
    await expect(page.locator('#ritmo')).toContainText('30% Execução Pública');

    const githubLink = page.locator(`footer a[href="${GITHUB_REPO_URL}"]`).first();
    await expect(githubLink).toBeVisible();
  });

  test('navega pelos 5 passos interativos de sprint e abre FAQ', async ({ page }) => {
    await page.goto('/');

    const sprintsSection = page.locator('#sprints');
    await sprintsSection.scrollIntoViewIfNeeded();

    const step03Tab = sprintsSection.getByRole('tab', { name: /03.*Build curto/i });
    await step03Tab.click();
    await expect(step03Tab).toHaveAttribute('aria-selected', 'true');
    await expect(sprintsSection.getByRole('tabpanel')).toContainText('7 a 14 dias');

    const nextBtn = sprintsSection.getByRole('button', { name: /Próximo/i });
    await nextBtn.click();
    await expect(sprintsSection.getByRole('tabpanel')).toContainText('Revisão leve');

    const firstFaq = page.locator('#duvidas details.faq-item').first();
    await firstFaq.scrollIntoViewIfNeeded();
    await firstFaq.locator('summary').click();
    await expect(firstFaq).toHaveAttribute('open', '');
    await expect(firstFaq).toContainText('DK Dimos');
  });
});
