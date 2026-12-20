import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { CANONICAL_ROUTES, DISCORD_INVITE_URL, GITHUB_REPO_URL, SITE_ORIGIN } from './helpers/constants';

const FORBIDDEN_LEGACY_TERMS = [
  'Termo v1.0',
  'Assinatura Mensal',
  'Piso ↔ Teto',
  'Anexo I',
  'Alta Cúpula',
  '/api/triagem',
  'YukoOrderSimulator',
  'Simular pedido',
];

test.describe('Conformidade editorial, SEO e assets (Yuko v1.0)', () => {
  test('rotas canônicas não carregam termos B2B descartados e preservam SEO/OG', async ({ page }) => {
    for (const route of CANONICAL_ROUTES) {
      const response = await page.goto(route);
      expect(response?.status(), `status for ${route}`).toBe(200);

      const text = await page.locator('body').innerText();
      for (const term of FORBIDDEN_LEGACY_TERMS) {
        expect(text, `legacy term "${term}" leaked on ${route}`).not.toContain(term);
      }

      const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
      expect(canonical).toBe(`${SITE_ORIGIN}${route}`);

      const ogImage = await page.locator('meta[property="og:image"]').getAttribute('content');
      expect(ogImage).toBe(`${SITE_ORIGIN}/assets/og-yuko.png`);
    }
  });

  test('404 traz noindex/nofollow e redirects 308 estão configurados no vercel.json', async ({ page }) => {
    const response = await page.goto('/rota-que-nao-existe/');
    expect(response?.status()).toBe(404);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
    await expect(page.locator('body')).toContainText('Página não encontrada');

    const vercelRaw = await readFile(join(process.cwd(), 'vercel.json'), 'utf8');
    const vercel = JSON.parse(vercelRaw) as {
      redirects?: Array<{ source: string; destination: string; permanent: boolean }>;
      rewrites?: unknown[];
    };
    expect(vercel.rewrites ?? []).toHaveLength(0);
    expect(vercel.redirects).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ source: '/ciclo/', destination: '/projetos/', permanent: true }),
        expect.objectContaining({ source: '/governanca/', destination: '/manual/#regras', permanent: true }),
      ]),
    );
  });

  test('assets OG, robots.txt e sitemap-index.xml existem e links oficiais batem', async ({ request }) => {
    const ogRes = await request.get('/assets/og-yuko.png');
    expect(ogRes.status()).toBe(200);
    expect(ogRes.headers()['content-type']).toContain('image/png');

    const robotsRes = await request.get('/robots.txt');
    expect(robotsRes.status()).toBe(200);
    const robots = await robotsRes.text();
    expect(robots).toContain('sitemap-index.xml');

    const sitemapRes = await request.get('/sitemap-0.xml');
    expect(sitemapRes.status()).toBe(200);
    const sitemap = await sitemapRes.text();
    expect(sitemap).toContain('/projetos/');
    expect(sitemap).toContain('/extensoes/');
    expect(sitemap).toContain('/manual/');
    expect(sitemap).not.toContain('/ciclo/');
    expect(sitemap).not.toContain('/governanca/');

    expect(DISCORD_INVITE_URL).toMatch(/^https:\/\/discord\.gg\//);
    expect(GITHUB_REPO_URL).toBe('https://github.com/liwlk/Yuko');
  });
});
