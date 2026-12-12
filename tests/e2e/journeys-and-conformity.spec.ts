import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import {
  CANONICAL_ROUTES,
  FORBIDDEN_LEGACY_ASSETS,
  SEED_LABEL_PATTERNS,
  SITE_ORIGIN,
  THEME_COLOR_MAP,
} from './helpers/constants';
import { assertNoHorizontalOverflow } from './helpers/a11y';
import { crawlAllDistLinksAndTargets, runConformityAudit } from './helpers/dist-crawler';
import {
  assertZeroRuntimeErrors,
  attachTelemetry,
  gotoReady,
} from './helpers/telemetry';

test.describe('Tier 4 Real-World User Journeys & Strict dist/ Policy Conformity Gate', () => {
  test('T4-JRN-01: First-Time Microempresa Owner journey across 1440x900 & 390x844 (Hero -> #simulador -> .txt & clipboard -> #duvidas)', async ({
    browser,
  }) => {
    const context = await browser.newContext({
      locale: 'pt-BR',
      timezoneId: 'America/Sao_Paulo',
      viewport: { width: 1440, height: 900 },
      permissions: ['clipboard-read', 'clipboard-write'],
    });

    try {
      const page = await context.newPage();
      const telemetry = await attachTelemetry(page);
      await gotoReady(page, '/');

      await expect(page.locator('html')).toHaveAttribute('data-seed', 'oslo');
      await expect(page.locator('h1')).toContainText(/respaldo/i);
      await expect(page.locator('main#conteudo section').first()).toContainText(
        /em implanta[çc][ãa]o gradual/i,
      );

      // Verify #atuacao balanced cards before jumping via Hero CTA
      const atuacaoCards = page.locator('#atuacao article, #atuacao [class*="card"]').filter({
        has: page.locator('h3'),
      });
      expect(await atuacaoCards.count()).toBe(2);

      await page.locator('main#conteudo section').first().locator('a[href="#simulador"], a[href="/#simulador"]').first().click();
      const sim = page.locator('#simulador');
      await expect(sim).toBeInViewport();

      // Hydrate & configure Site & Presença + Essencial + Projeto novo + LGPD OFF
      await expect(async () => {
        const siteBtn = sim.getByRole('button', { name: /Site & Presen[çc]a/i });
        const essBtn = sim.getByRole('button', { name: /Essencial/i });
        await siteBtn.click();
        await essBtn.click();
        await expect(siteBtn).toHaveAttribute('aria-pressed', 'true', { timeout: 350 });
        await expect(essBtn).toHaveAttribute('aria-pressed', 'true', { timeout: 350 });
      }).toPass({ timeout: 10_000 });
      await sim.getByRole('button', { name: /Projeto novo/i }).click();

      const lgpdPos = sim
        .locator('button[aria-pressed]')
        .filter({ hasNotText: /^Seguran[çc]a\s*&\s*LGPD/i })
        .filter({ hasText: /coleta sens[íi]vel|dados sens[íi]veis|com coleta|lgpd ativa|trata dados|dados pessoais/i })
        .first();
      const lgpdNeg = sim
        .locator('button[aria-pressed]')
        .filter({ hasNotText: /^Seguran[çc]a\s*&\s*LGPD/i })
        .filter({ hasText: /sem coleta|sem dados|n[ãa]o coleta|sem lgpd/i })
        .first();
      if ((await lgpdNeg.count()) > 0) {
        await lgpdNeg.click();
      } else if ((await lgpdPos.getAttribute('aria-pressed')) === 'true') {
        await lgpdPos.click();
      }

      await expect(sim).toContainText(/Assinatura Mensal/i);
      await expect(sim).toContainText(/Na ponta/i);

      await sim.locator('input').nth(0).fill('Padaria Horizonte');
      await sim.locator('input').nth(1).fill('Belo Horizonte / Panificação');
      await sim.locator('textarea').first().fill('Catálogo simples sem área de login.');
      await sim.getByRole('button', { name: /gerar resumo/i }).click();

      const pre = sim.locator('pre').first();
      const offPreText = (await pre.textContent()) ?? '';
      expect(offPreText).toMatch(/sem coleta de dados pessoais/i);
      expect(offPreText).not.toMatch(/Controladora/i);
      expect(offPreText).toMatch(/Canais Institucionais e Gerais/i);
      expect(await sim.innerText()).toMatch(/Yuko Field/i);
      expect(await sim.innerText()).toMatch(/PII|dados pessoais/i);
      expect(await sim.innerText()).toMatch(/triagem|SLA/i);

      // Escalate to Agenda & Pedidos + Completo + LGPD ON -> Controladora + Termo Aditivo
      await sim.getByRole('button', { name: /Agenda & Pedidos/i }).click();
      await sim.getByRole('button', { name: /Completo/i }).click();
      if ((await lgpdPos.getAttribute('aria-pressed')) === 'false') {
        await lgpdPos.click();
      }
      await sim.getByRole('button', { name: /gerar resumo/i }).click();

      const escalatedText = (await pre.textContent()) ?? '';
      expect(escalatedText).toMatch(/Controladora/i);
      expect(await sim.innerText()).toMatch(/Termo Aditivo/i);

      const downloadPromise = page.waitForEvent('download');
      await sim.getByRole('button', { name: /baixar.*\.txt|download/i }).click();
      const download = await downloadPromise;
      const downloaded = await readFile((await download.path()) as string, 'utf8');
      expect(downloaded.trim()).toBe(escalatedText.trim());

      await sim.getByRole('button', { name: /copiar resumo/i }).click();
      const clipboard = await page.evaluate(() => navigator.clipboard.readText());
      expect(clipboard.trim()).toBe(escalatedText.trim());

      // Inspect FAQ on mobile viewport too
      await page.setViewportSize({ width: 390, height: 844 });
      await assertNoHorizontalOverflow(page, 'T4-JRN-01 mobile 390x844');
      await page.locator('#duvidas').scrollIntoViewIfNeeded();
      await page.locator('#duvidas details summary').nth(2).click();
      await expect(page.locator('#duvidas')).toContainText(/lock-in/i);

      await assertZeroRuntimeErrors(telemetry);
    } finally {
      await context.close();
    }
  });

  test('T4-JRN-02: Legacy System Rescue & Simulator Boundary Stress Test (deep-link, locks, empty fields, 280-char clamp, 0 outbound requests)', async ({
    page,
  }) => {
    const telemetry = await attachTelemetry(page);
    await gotoReady(page, '/#simulador');

    const sim = page.locator('#simulador');
    await expect(sim.locator('[role="tab"]')).toHaveCount(2);

    const extBefore = telemetry.snapshotExternalRequestCount();

    await expect(async () => {
      await sim.getByRole('button', { name: /Seguran[çc]a & LGPD/i }).click();
      const lgpd = sim
        .locator('button[aria-pressed]')
        .filter({ hasNotText: /^Seguran[çc]a\s*&\s*LGPD/i })
        .filter({ hasText: /coleta sens[íi]vel|dados sens[íi]veis|com coleta|lgpd ativa|trata dados|dados pessoais/i })
        .first();
      await expect(lgpd).toHaveAttribute('aria-pressed', 'true', { timeout: 350 });
    }).toPass({ timeout: 10_000 });

    await sim.getByRole('button', { name: /^Resgate\b/i }).click();
    const novo = sim.getByRole('button', { name: /^Projeto novo$/i });
    const evoluir = sim.getByRole('button', { name: /^Evoluir$/i });
    await expect(novo).toBeDisabled();
    await expect(evoluir).toBeDisabled();

    await sim.getByRole('button', { name: /Site & Presen[çc]a/i }).click();
    await expect(novo).toBeEnabled();
    await expect(evoluir).toBeEnabled();

    await sim.getByRole('button', { name: /gerar resumo/i }).click();
    const emptyOutput = (await sim.locator('pre').first().textContent()) ?? '';
    expect(emptyOutput.length).toBeGreaterThan(30);
    expect(emptyOutput).not.toMatch(/\bundefined\b|\bnull\b/i);

    const textarea = sim.locator('textarea').first();
    await sim.locator('input').first().fill('<script>alert(1)</script>');
    await textarea.fill('B'.repeat(300));
    expect((await textarea.inputValue()).length).toBeLessThanOrEqual(280);
    await sim.getByRole('button', { name: /gerar resumo/i }).click();
    const stressedOutput = (await sim.locator('pre').first().textContent()) ?? '';
    expect(stressedOutput).toContain('<script>alert(1)</script>');
    expect(await sim.locator('pre script').count()).toBe(0);

    expect(telemetry.snapshotExternalRequestCount()).toBe(extBefore);
    await assertZeroRuntimeErrors(telemetry);
  });

  test('T4-JRN-03: Independent Developer Onboarding & Subpage Soft Navigation Audit', async ({
    page,
  }) => {
    const telemetry = await attachTelemetry(page);
    await gotoReady(page, '/#simulador');

    const sim = page.locator('#simulador');
    const microTab = sim.getByRole('tab', { name: /microempresa/i });
    await expect(async () => {
      await microTab.focus();
      await page.keyboard.press('ArrowRight');
      await expect(sim.getByRole('tab', { name: /desenvolvedor/i })).toHaveAttribute(
        'aria-selected',
        'true',
        { timeout: 350 },
      );
    }).toPass({ timeout: 10_000 });

    await sim.getByRole('button', { name: /Revisar 2\+/i }).click();
    await sim.locator('input').nth(0).fill('@dev.exemplo');
    await sim.locator('input').nth(1).fill('TypeScript + PostgreSQL');
    await sim.getByRole('button', { name: /gerar resumo/i }).click();

    const devPre = (await sim.locator('pre').first().textContent()) ?? '';
    expect(devPre).toContain('1 dev + 2+ pares');
    expect(devPre).toMatch(/5\s+dias\s+[úu]teis/i);
    expect(devPre).toMatch(/chore/i);
    expect(devPre).toMatch(/Canais Institucionais e Gerais/i);

    // Follow always-visible /ciclo/#papeis link inside #continuidade
    const stagePapeisLink = page.locator('#continuidade a[href="/ciclo/#papeis"]').first();
    await stagePapeisLink.scrollIntoViewIfNeeded();
    await stagePapeisLink.click();
    await expect(page).toHaveURL(/\/ciclo\/#papeis$/);
    await expect(page.locator('#triagem')).toContainText(/Criticidade Operacional/i);
    await expect(page.locator('#modelo-comercial')).toContainText(/Termo v1\.0/i);

    // Soft-nav to /governanca/
    await page.locator('header nav').getByRole('link', { name: 'Qualidade & LGPD' }).click();
    await expect(page).toHaveURL(/\/governanca\/$/);
    await expect(page.locator('#arquitetura')).toContainText(/\bchore\b/i);
    await expect(page.locator('#seguranca')).toContainText('.env.example');
    await expect(page.locator('#etica')).toContainText(/Media[çc][ãa]o de Conflitos/i);

    // Soft-nav to /extensoes/
    await page.locator('header nav').getByRole('link', { name: 'Extensões & Rede' }).click();
    await expect(page).toHaveURL(/\/extensoes\/$/);
    expect(await page.locator('h1').innerText()).not.toMatch(/\b(NYX|Expliance)\b/i);
    await expect(page.locator('#fundamentos')).toContainText(/NYX/i);

    // Soft-nav to /manual/
    await page.locator('header nav').getByRole('link', { name: 'Manual v1.0' }).click();
    await expect(page).toHaveURL(/\/manual\/$/);
    await expect(page.locator('#quadro dl')).toBeVisible();
    await expect(page.locator('#origem')).toContainText(/Termo v1\.0/i);

    const glossary = page.locator('#glossario');
    await glossary.scrollIntoViewIfNeeded();
    const search = glossary.getByRole('searchbox');
    const glossStatus = glossary.locator('[aria-live="polite"]').first();
    const beforeStatus = (await glossStatus.textContent()) ?? '';
    await expect(async () => {
      await search.fill('');
      await search.fill('LGPD');
      await expect(glossStatus).not.toHaveText(beforeStatus, { timeout: 350 });
    }).toPass({ timeout: 10_000 });
    await expect(glossary).toContainText(/Controladora/i);
    await glossary.getByRole('button', { name: /limpar/i }).first().click();
    await expect(search).toHaveValue('');

    await assertZeroRuntimeErrors(telemetry);
  });

  test('T4-JRN-04: Appearance Customizer, Persistence, Invalid Recovery, Reduced Motion & Mobile Ergonomics', async ({
    page,
  }) => {
    const telemetry = await attachTelemetry(page);
    await gotoReady(page, '/');

    const apTrigger = page.getByRole('button', { name: /apar[êe]ncia/i });
    const triggerBox = await apTrigger.boundingBox();
    expect(triggerBox?.width).toBeGreaterThanOrEqual(40);
    expect(triggerBox?.height).toBeGreaterThanOrEqual(40);

    await expect(async () => {
      if ((await apTrigger.getAttribute('aria-expanded')) !== 'true') {
        await apTrigger.click();
      }
      await expect(apTrigger).toHaveAttribute('aria-expanded', 'true', { timeout: 350 });
    }).toPass({ timeout: 10_000 });
    const panel = page.locator(`#${await apTrigger.getAttribute('aria-controls')}`);
    await expect(panel).toBeVisible();
    const panelText = await panel.innerText();
    expect(panelText).not.toMatch(/\bmola\b/i);

    await panel.getByRole('button', { name: SEED_LABEL_PATTERNS.terracota }).click();
    await panel.getByRole('button', { name: /escuro/i }).click();
    await panel.getByRole('button', { name: /suaves/i }).click();
    await page.keyboard.press('Escape');
    await expect(apTrigger).toBeFocused();

    await expect(page.locator('html')).toHaveAttribute('data-seed', 'terracota');
    await expect(page.locator('html')).toHaveAttribute('data-mode', 'dark');
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'calm');
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute(
      'content',
      THEME_COLOR_MAP.terracota.dark,
    );

    await page.locator('header nav').getByRole('link', { name: 'Como funciona' }).click();
    await expect(page).toHaveURL(/\/ciclo\/$/);
    await expect(page.locator('html')).toHaveAttribute('data-seed', 'terracota');
    await page.reload({ waitUntil: 'load' });
    await expect(page.locator('html')).toHaveAttribute('data-seed', 'terracota');
    await expect(page.locator('html')).toHaveAttribute('data-mode', 'dark');
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'calm');

    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator('.mobile-nav').getByRole('link', { name: 'Início' }).click();
    await expect(page).toHaveURL(/\/$/);
    await assertNoHorizontalOverflow(page, 'T4-JRN-04 mobile 390x844');

    const splitToggle = page
      .locator('main#conteudo section')
      .first()
      .locator('button[aria-expanded]')
      .first();
    await expect(async () => {
      if ((await splitToggle.getAttribute('aria-expanded')) !== 'true') {
        await splitToggle.click();
      }
      await expect(splitToggle).toHaveAttribute('aria-expanded', 'true', { timeout: 350 });
    }).toPass({ timeout: 10_000 });
    const splitBox = await page.locator('.split-menu').first().boundingBox();
    expect(splitBox).not.toBeNull();
    expect(splitBox?.x).toBeGreaterThanOrEqual(0);
    expect((splitBox?.x ?? 0) + (splitBox?.width ?? 0)).toBeLessThanOrEqual(391);
    await page.keyboard.press('Escape');

    // Corrupt localStorage & verify clean fallback on next load
    await page.evaluate(() => {
      window.localStorage.setItem('yuko_seed', 'corrupted');
      window.localStorage.setItem('yuko_mode', 'corrupted');
      window.localStorage.setItem('yuko_motion', 'corrupted');
    });
    await page.reload({ waitUntil: 'load' });
    await expect(page.locator('html')).toHaveAttribute('data-seed', 'oslo');
    await expect(page.locator('html')).toHaveAttribute('data-mode', 'light');
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'expressive');

    await assertZeroRuntimeErrors(telemetry);
  });

  test('T4-JRN-05: Crawl Discovery, 404 Recovery, Deleted Legacy Assets & dist/ Link Integrity', async ({
    page,
  }) => {
    const telemetry = await attachTelemetry(page);

    await gotoReady(page, '/rota-inexistente/', { expectedStatus: 404 });
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex,\s*nofollow/i);
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
    await page.locator('main#conteudo a[href="/"]').first().click();
    await expect(page).toHaveURL(/\/$/);

    const robotsRes = await page.request.get('/robots.txt');
    expect(robotsRes.status()).toBe(200);
    expect(await robotsRes.text()).toContain(`Sitemap: ${SITE_ORIGIN}/sitemap-index.xml`);

    const sitemapIdxRes = await page.request.get('/sitemap-index.xml');
    expect(sitemapIdxRes.status()).toBe(200);
    const idxXml = await sitemapIdxRes.text();
    const childLoc = /<loc>(.*?)<\/loc>/i.exec(idxXml)?.[1]?.trim();
    expect(childLoc).toBeTruthy();
    const childPath = new URL(childLoc as string).pathname;
    const sitemapChildRes = await page.request.get(childPath);
    expect(sitemapChildRes.status()).toBe(200);
    const sitemapXml = await sitemapChildRes.text();
    for (const route of CANONICAL_ROUTES) {
      expect(sitemapXml).toContain(`${SITE_ORIGIN}${route}`);
    }
    expect(sitemapXml).not.toContain('/404');

    for (const deletedAsset of FORBIDDEN_LEGACY_ASSETS) {
      const assetRes = await page.request.get(deletedAsset);
      expect(assetRes.status()).toBe(404);
    }

    const crawl = await crawlAllDistLinksAndTargets();
    expect(crawl.brokenLinks).toEqual([]);
    expect(crawl.brokenHashes).toEqual([]);
    expect(crawl.missingAssets).toEqual([]);
    expect(crawl.unsafeExternalLinks).toEqual([]);

    await assertZeroRuntimeErrors(telemetry, {
      allow404Urls: ['/rota-inexistente/'],
      allowExpected404ConsoleError: true,
    });
  });

  test('T4-DIST-CONFORMITY: CONF-01..CONF-08 static dist/ policy & zero-leak conformity gate passes with 0 violations', async () => {
    const violations = await runConformityAudit();
    const ids = [
      'CONF-01',
      'CONF-02',
      'CONF-03',
      'CONF-04',
      'CONF-05',
      'CONF-06',
      'CONF-07',
      'CONF-08',
    ] as const;

    for (const checkId of ids) {
      const matching = violations.filter((v) => v.checkId === checkId);
      expect(
        matching,
        `${checkId} violations found in dist/: ${JSON.stringify(matching, null, 2)}`,
      ).toEqual([]);
    }
  });
});
