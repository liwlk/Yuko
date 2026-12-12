import { expect, test } from '@playwright/test';
import {
  CANONICAL_ROUTES,
  NARROW_VIEWPORT,
  NAV_ITEMS,
  PAGE_ANCHORS,
  SEED_LABEL_PATTERNS,
  THEME_COLOR_MAP,
  VIEWPORTS,
} from './helpers/constants';
import {
  assertNoHorizontalOverflow,
  assertWcagTargetSizes,
  assertZeroAxeViolations,
} from './helpers/a11y';
import { measureElementColors } from './helpers/contrast';
import { crawlAllDistLinksAndTargets } from './helpers/dist-crawler';
import type { Locator } from '@playwright/test';
import {
  assertZeroRuntimeErrors,
  attachTelemetry,
  gotoReady,
} from './helpers/telemetry';

async function openExpandedTrigger(trigger: Locator): Promise<void> {
  await expect(async () => {
    if ((await trigger.getAttribute('aria-expanded')) !== 'true') {
      await trigger.click();
    }
    await expect(trigger).toHaveAttribute('aria-expanded', 'true', { timeout: 350 });
  }).toPass({ timeout: 10_000 });
}

test.describe('Tier 2–3 Navigation, ClientRouter, Matrix A11y, Viewports, Motion & Runtime', () => {
  test('T1-SHL-02, T1-SHL-05, T1-LANDMARK-01, T1-NAV-01 & T1-ANCHOR-01: landmarks, 5 NAV_ITEMS, Simular pedido CTA, skip-link, and all 22 PAGE_ANCHORS', async ({
    page,
  }) => {
    const telemetry = await attachTelemetry(page);

    for (const route of CANONICAL_ROUTES) {
      await gotoReady(page, route);

      const expectedAnchors = PAGE_ANCHORS[route];
      const audit = await page.evaluate(
        ({ routeAnchors, expectedNav }) => {
          const topAnchor = document.getElementById('inicio-pagina');
          const mainEl = document.querySelector('main#conteudo');
          const skipLink = document.querySelector('a.skip-link');
          const legacyCount = document.querySelectorAll('#topo, #topo-pagina, #controle').length;

          const headerNavLinks = Array.from(document.querySelectorAll('header nav a[href]')).map(
            (a) => ({
              label: (a.textContent ?? '').replace(/\s+/g, ' ').trim(),
              href: a.getAttribute('href') ?? '',
              ariaCurrent: a.getAttribute('aria-current') ?? '',
            }),
          );

          const simCta = Array.from(document.querySelectorAll('header a[href]')).find((a) =>
            /simular pedido/i.test(a.textContent ?? ''),
          );

          const missingAnchors = routeAnchors.filter((id) => document.getElementById(id) === null);
          const footerAnchorHrefs = Array.from(
            document.querySelectorAll('footer a[href*="#"]'),
          ).map((a) => a.getAttribute('href') ?? '');

          return {
            topAnchorHidden: topAnchor?.getAttribute('aria-hidden') === 'true',
            mainCount: document.querySelectorAll('main').length,
            mainTabIndex: mainEl?.getAttribute('tabindex'),
            skipHref: skipLink?.getAttribute('href') ?? '',
            legacyCount,
            headerNavLinks,
            expectedNavLen: expectedNav.length,
            simCtaHref: simCta?.getAttribute('href') ?? '',
            missingAnchors,
            footerAnchorHrefs,
          };
        },
        { routeAnchors: expectedAnchors, expectedNav: NAV_ITEMS },
      );

      expect(audit.topAnchorHidden, `${route} #inicio-pagina aria-hidden`).toBe(true);
      expect(audit.mainCount, `${route} single <main>`).toBe(1);
      expect(audit.mainTabIndex, `${route} <main id="conteudo" tabindex="-1">`).toBe('-1');
      expect(audit.skipHref, `${route} .skip-link href`).toBe('#conteudo');
      expect(audit.legacyCount, `${route} zero legacy #topo/#topo-pagina/#controle`).toBe(0);

      expect(audit.headerNavLinks.length).toBe(NAV_ITEMS.length);
      for (let i = 0; i < NAV_ITEMS.length; i += 1) {
        expect(audit.headerNavLinks[i].label).toBe(NAV_ITEMS[i].label);
        expect(audit.headerNavLinks[i].href).toBe(NAV_ITEMS[i].href);
        if (NAV_ITEMS[i].href === route) {
          expect(audit.headerNavLinks[i].ariaCurrent).toBe('page');
        } else {
          expect(audit.headerNavLinks[i].ariaCurrent).toBe('');
        }
      }

      expect(audit.simCtaHref).toMatch(/^\/?#simulador$/);
      expect(audit.missingAnchors, `${route} missing contracted section IDs`).toEqual([]);
      for (const anchorId of expectedAnchors) {
        expect(
          audit.footerAnchorHrefs.some((href) => href.endsWith(`#${anchorId}`)),
          `${route} footer must reference #${anchorId}`,
        ).toBe(true);
      }
    }

    // Verify skip-link activation on / and TopBar CTA navigation from /ciclo/
    await gotoReady(page, '/');
    await page.keyboard.press('Tab');
    const skipLink = page.locator('a.skip-link');
    await expect(skipLink).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#conteudo$/);
    await expect(page.locator('main#conteudo')).toBeFocused();

    await gotoReady(page, '/ciclo/');
    await page.locator('header').getByRole('link', { name: /simular pedido/i }).click();
    await expect(page).toHaveURL(/\/#simulador$/);
    await expect(page.locator('#simulador')).toBeInViewport();

    await assertZeroRuntimeErrors(telemetry);
  });

  test('T3-NAV-01, T3-NAV-02, T3-NAV-03 & T3-NAV-05: ClientRouter soft nav preserves botanico dark calm + typography + contrast, recovers tampered storage, and resolves Footer anchors', async ({
    page,
  }) => {
    const telemetry = await attachTelemetry(page);
    await gotoReady(page, '/');

    const apTrigger = page.getByRole('button', { name: /apar[êe]ncia/i });
    await openExpandedTrigger(apTrigger);
    const apPanel = page.locator(`#${await apTrigger.getAttribute('aria-controls')}`);
    await apPanel.getByRole('button', { name: SEED_LABEL_PATTERNS.botanico }).click();
    await apPanel.getByRole('button', { name: /escuro/i }).click();
    await apPanel.getByRole('button', { name: /suaves/i }).click();
    await page.keyboard.press('Escape');

    const navSequence = ['/extensoes/', '/ciclo/', '/governanca/', '/manual/', '/'] as const;
    for (const nextRoute of navSequence) {
      const targetItem = NAV_ITEMS.find((item) => item.href === nextRoute);
      expect(targetItem).toBeDefined();

      await page.locator('header nav').getByRole('link', { name: targetItem!.label }).click();
      await expect(page).toHaveURL(
        nextRoute === '/' ? /\/$/ : new RegExp(`${nextRoute.replace('/', '\\/')}$`),
      );

      await expect(page.locator('html')).toHaveAttribute('data-seed', 'botanico');
      await expect(page.locator('html')).toHaveAttribute('data-mode', 'dark');
      await expect(page.locator('html')).toHaveAttribute('data-motion', 'calm');
      await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute(
        'content',
        THEME_COLOR_MAP.botanico.dark,
      );

      const state = await page.evaluate(() => {
        const h1Font = window.getComputedStyle(document.querySelector('h1') ?? document.body).fontFamily;
        const bodyFont = window.getComputedStyle(document.body).fontFamily;
        const footerText = document.querySelector('footer')?.innerText ?? '';
        const favicon =
          document
            .querySelector('link#yukoFavicon, link[rel="icon"][type="image/svg+xml"]')
            ?.getAttribute('href') ?? '';
        return { h1Font, bodyFont, footerText, favicon };
      });
      expect(state.h1Font).toMatch(/fraunces/i);
      expect(state.bodyFont).toMatch(/dm sans/i);
      expect(state.footerText).toMatch(/implanta[çc][ãa]o gradual/i);
      expect(state.footerText).toMatch(/sem v[íi]nculo/i);
      expect(state.favicon).toMatch(/^data:image\/svg\+xml/);

      const outlineBtn = page.getByRole('button', { name: /apar[êe]ncia/i });
      const borderContrast = await measureElementColors(page, outlineBtn, {
        fgProp: 'borderTopColor',
        includeSelfBg: false,
      });
      if (borderContrast && borderContrast.fg.a > 0) {
        expect(borderContrast.ratio, `${nextRoute} button border >= 3.0`).toBeGreaterThanOrEqual(
          3.0,
        );
      }

      // Verify every same-page Footer #anchor href on this route points to an existing DOM #id
      const badSamePageAnchors = await page.evaluate(() => {
        const currentPath = window.location.pathname;
        const missing: string[] = [];
        for (const link of document.querySelectorAll('footer a[href*="#"]')) {
          const href = link.getAttribute('href') ?? '';
          const [rawPath, hash] = href.split('#');
          if (!hash) continue;
          if (!rawPath || rawPath === currentPath) {
            if (!document.getElementById(hash)) {
              missing.push(href);
            }
          }
        }
        return missing;
      });
      expect(badSamePageAnchors, `${nextRoute} same-page footer anchors`).toEqual([]);

      // Check back-to-top anchor scroll behavior on subpage
      if (nextRoute === '/ciclo/') {
        const backToTop = page.locator('footer a[href="#inicio-pagina"]').first();
        await backToTop.scrollIntoViewIfNeeded();
        await backToTop.click();
        await expect(async () => {
          const y = await page.evaluate(() => window.scrollY);
          expect(y).toBeLessThan(120);
        }).toPass({ timeout: 3_000 });
      }
    }

    // T3-NAV-02: tamper storage mid-session and soft navigate to /ciclo/
    await page.evaluate(() => {
      window.localStorage.setItem('yuko_seed', 'broken');
      window.localStorage.setItem('yuko_mode', 'broken');
      window.localStorage.setItem('yuko_motion', 'broken');
    });
    await page.locator('header nav').getByRole('link', { name: 'Como funciona' }).click();
    await expect(page).toHaveURL(/\/ciclo\/$/);
    await expect(page.locator('html')).toHaveAttribute('data-seed', 'oslo');
    await expect(page.locator('html')).toHaveAttribute('data-mode', 'light');
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'expressive');

    await assertZeroRuntimeErrors(telemetry);
  });

  test('T3-NAV-04: dist/ crawler verifies every internal href, #hash anchor, local asset, and safe rel on target="_blank"', async ({
    page,
  }) => {
    const report = await crawlAllDistLinksAndTargets();
    expect(report.routesFound.length).toBeGreaterThanOrEqual(6);
    expect(report.linksChecked).toBeGreaterThan(20);
    expect(report.brokenLinks, 'Broken internal links in dist/').toEqual([]);
    expect(report.brokenHashes, 'Broken #hash anchors in dist/').toEqual([]);
    expect(report.missingAssets, 'Missing static assets in dist/').toEqual([]);
    expect(report.unsafeExternalLinks, 'External target="_blank" without rel="noopener noreferrer"').toEqual(
      [],
    );

    const routesToFetch = Array.from(
      new Set([...CANONICAL_ROUTES, ...report.routesFound.filter((r) => r !== '/404.html')]),
    );
    for (const route of routesToFetch) {
      const res = await page.request.get(route);
      expect(res.status(), `Live HTTP check for ${route}`).toBe(200);
    }
  });

  test('T2-A11Y-01: @axe-core/playwright WCAG 2.2 AA passes with 0 violations across 6 routes × 2 modes (12 scans)', async ({
    page,
  }) => {
    test.setTimeout(240_000);
    const telemetry = await attachTelemetry(page);
    const routes = [...CANONICAL_ROUTES, '/rota-inexistente-404/'] as const;

    for (const route of routes) {
      const expectedStatus = route === '/rota-inexistente-404/' ? 404 : 200;
      await gotoReady(page, route, { expectedStatus });

      await page.evaluate(async () => {
        await Promise.all(
          document.getAnimations().map((anim) => anim.finished.catch(() => undefined)),
        );
      });
      await assertZeroAxeViolations(page, `${route} (oslo light)`);

      const apTrigger = page.getByRole('button', { name: /apar[êe]ncia/i });
      await openExpandedTrigger(apTrigger);
      const apPanel = page.locator(`#${await apTrigger.getAttribute('aria-controls')}`);
      await apPanel.getByRole('button', { name: /escuro/i }).click();
      await page.keyboard.press('Escape');
      await expect(page.locator('html')).toHaveAttribute('data-mode', 'dark');
      await page.evaluate(async () => {
        await Promise.all(
          document.getAnimations().map((anim) => anim.finished.catch(() => undefined)),
        );
      });

      await assertZeroAxeViolations(page, `${route} (oslo dark)`);

      // Reset to light for deterministic next iteration
      await openExpandedTrigger(apTrigger);
      await apPanel.getByRole('button', { name: /claro/i }).click();
      await page.keyboard.press('Escape');
    }

    await assertZeroRuntimeErrors(telemetry, {
      allow404Urls: ['/rota-inexistente-404/'],
      allowExpected404ConsoleError: true,
    });
  });

  test('T2-A11Y-02: @axe-core/playwright passes on all 5 interactive open states', async ({
    page,
  }) => {
    test.setTimeout(60_000);
    const telemetry = await attachTelemetry(page);
    await gotoReady(page, '/');

    // (a) Aparência popover open
    const apTrigger = page.getByRole('button', { name: /apar[êe]ncia/i });
    await openExpandedTrigger(apTrigger);
    await expect(page.locator('.appearance-popover')).toHaveCSS('opacity', '1');
    await page.evaluate(async () => {
      await Promise.all(
        document.getAnimations().map((anim) => anim.finished.catch(() => undefined)),
      );
    });
    await assertZeroAxeViolations(page, 'Aparência popover open');
    await page.keyboard.press('Escape');

    // (b) Hero SplitButton menu open
    const splitToggle = page.locator('main#conteudo section').first().locator('button[aria-expanded]').first();
    await openExpandedTrigger(splitToggle);
    await expect(page.locator('.split-menu.open')).toHaveCSS('opacity', '1');
    await page.evaluate(async () => {
      await Promise.all(
        document.getAnimations().map((anim) => anim.finished.catch(() => undefined)),
      );
    });
    await assertZeroAxeViolations(page, 'Hero SplitButton menu open');
    await page.keyboard.press('Escape');

    // (c) #duvidas <details> expanded
    await page.locator('#duvidas').scrollIntoViewIfNeeded();
    await expect(page.locator('#pilares .feature-card').last()).toHaveCSS('opacity', '1');
    await expect(page.locator('#duvidas .faq-item').first()).toHaveCSS('opacity', '1');
    await page.locator('#duvidas details summary').first().click();
    await page.evaluate(async () => {
      await Promise.all(
        document.getAnimations().map((anim) => anim.finished.catch(() => undefined)),
      );
    });
    await assertZeroAxeViolations(page, 'FAQ details expanded');

    // (d) #simulador generated <pre> visible
    const sim = page.locator('#simulador');
    await sim.scrollIntoViewIfNeeded();
    await expect(async () => {
      await sim.getByRole('button', { name: /gerar resumo/i }).click();
      await expect(sim.locator('pre')).toBeVisible({ timeout: 350 });
    }).toPass({ timeout: 10_000 });
    await page.evaluate(async () => {
      await Promise.all(
        document.getAnimations().map((anim) => anim.finished.catch(() => undefined)),
      );
    });
    await assertZeroAxeViolations(page, 'Simulator generated preview visible');

    // (e) /manual/ glossary filtered
    await gotoReady(page, '/manual/#glossario');
    const glossario = page.locator('#glossario');
    await glossario.scrollIntoViewIfNeeded();
    const glossStatus = glossario.locator('[aria-live="polite"]').first();
    const initialGlossText = (await glossStatus.textContent()) ?? '';
    await expect(async () => {
      await glossario.getByRole('searchbox').fill('');
      await glossario.getByRole('searchbox').fill('LGPD');
      await expect(glossStatus).not.toHaveText(initialGlossText, { timeout: 350 });
    }).toPass({ timeout: 10_000 });
    await page.evaluate(async () => {
      await Promise.all(
        document.getAnimations().map((anim) => anim.finished.catch(() => undefined)),
      );
    });
    await assertZeroAxeViolations(page, 'Glossary filtered state');

    await assertZeroRuntimeErrors(telemetry);
  });

  test('T2-A11Y-05 & T2-A11Y-06: WCAG 2.5.8 target sizes (>=24px global, >=40px primary/Aparência/mobile) and 0 interactive controls inside aria-hidden', async ({
    page,
  }) => {
    const telemetry = await attachTelemetry(page);

    for (const route of CANONICAL_ROUTES) {
      await gotoReady(page, route);
      const hiddenInteractive = await page.evaluate(() => {
        return document.querySelectorAll(
          '[aria-hidden="true"] button, [aria-hidden="true"] a[href], [aria-hidden="true"] input, [aria-hidden="true"] [onclick], [aria-hidden="true"] [tabindex]:not([tabindex="-1"]), svg[aria-hidden="true"] [style*="cursor: pointer"]',
        ).length;
      });
      expect(hiddenInteractive, `${route} interactive controls inside aria-hidden`).toBe(0);
    }

    await page.setViewportSize({ width: 1440, height: 900 });
    await gotoReady(page, '/');
    await page.locator('#simulador').scrollIntoViewIfNeeded();
    await assertWcagTargetSizes(page, {
      contextLabel: '/ desktop 1440x900',
      minSizePx: 24,
      largeControlSelectors: [
        'header a[href="/#simulador"], header a[href="#simulador"]',
        'header button[aria-controls]',
        'main#conteudo section:first-of-type a[href*="#simulador"]',
      ],
      minLargeHeightPx: 40,
    });

    const apTrigger = page.getByRole('button', { name: /apar[êe]ncia/i });
    await openExpandedTrigger(apTrigger);
    const controlsId = await apTrigger.getAttribute('aria-controls');
    expect(controlsId).toBeTruthy();
    await assertWcagTargetSizes(page, {
      contextLabel: '/ desktop Aparência open',
      minSizePx: 24,
      largeControlSelectors: [`#${controlsId} button`],
      minLargeHeightPx: 40,
    });
    await page.keyboard.press('Escape');

    await page.setViewportSize({ width: 390, height: 844 });
    await gotoReady(page, '/');
    await page.locator('#simulador').scrollIntoViewIfNeeded();
    await assertWcagTargetSizes(page, {
      contextLabel: '/ mobile 390x844',
      minSizePx: 24,
      largeControlSelectors: [
        'header button[aria-controls]',
        'main#conteudo section:first-of-type a[href*="#simulador"]',
      ],
      minLargeHeightPx: 40,
    });

    const mobileApTrigger = page.getByRole('button', { name: /apar[êe]ncia/i });
    await openExpandedTrigger(mobileApTrigger);
    const mobileControlsId = await mobileApTrigger.getAttribute('aria-controls');
    expect(mobileControlsId).toBeTruthy();
    await assertWcagTargetSizes(page, {
      contextLabel: '/ mobile Aparência open',
      minSizePx: 24,
      largeControlSelectors: [`#${mobileControlsId} button`],
      minLargeHeightPx: 40,
    });
    await page.keyboard.press('Escape');
    await page.waitForLoadState('networkidle', { timeout: 3_000 }).catch(() => undefined);

    await gotoReady(page, '/manual/#glossario');
    await page.locator('#glossario').scrollIntoViewIfNeeded();
    await assertWcagTargetSizes(page, {
      contextLabel: '/manual/ mobile 390x844',
      minSizePx: 24,
    });

    await assertZeroRuntimeErrors(telemetry);
  });

  test('T2-VPT-01 & T2-VPT-03: zero horizontal overflow across 4 viewports × 6 routes and open menus on 390x844 / 360x640', async ({
    page,
  }) => {
    test.setTimeout(60_000);
    const telemetry = await attachTelemetry(page);
    const routes = [...CANONICAL_ROUTES, '/rota-inexistente-404/'] as const;

    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      for (const route of routes) {
        const expectedStatus = route === '/rota-inexistente-404/' ? 404 : 200;
        await gotoReady(page, route, { expectedStatus });
        await assertNoHorizontalOverflow(page, `${route} at ${vp.name} (${vp.width}x${vp.height})`);
      }
    }

    for (const mobileVp of [VIEWPORTS[0], NARROW_VIEWPORT]) {
      await page.setViewportSize({ width: mobileVp.width, height: mobileVp.height });
      await gotoReady(page, '/');

      const apTrigger = page.getByRole('button', { name: /apar[êe]ncia/i });
      await openExpandedTrigger(apTrigger);
      const apPanel = page.locator(`#${await apTrigger.getAttribute('aria-controls')}`);
      const apBox = await apPanel.boundingBox();
      expect(apBox).not.toBeNull();
      expect(apBox?.x).toBeGreaterThanOrEqual(0);
      expect((apBox?.x ?? 0) + (apBox?.width ?? 0)).toBeLessThanOrEqual(mobileVp.width + 1);
      await assertNoHorizontalOverflow(page, `Aparência open at ${mobileVp.width}x${mobileVp.height}`);
      await page.keyboard.press('Escape');

      const splitToggle = page
        .locator('main#conteudo section')
        .first()
        .locator('button[aria-expanded]')
        .first();
      await openExpandedTrigger(splitToggle);
      const splitMenu = page.locator('.split-menu').first();
      const splitBox = await splitMenu.boundingBox();
      expect(splitBox).not.toBeNull();
      expect(splitBox?.x).toBeGreaterThanOrEqual(0);
      expect((splitBox?.x ?? 0) + (splitBox?.width ?? 0)).toBeLessThanOrEqual(mobileVp.width + 1);
      await assertNoHorizontalOverflow(page, `SplitButton open at ${mobileVp.width}x${mobileVp.height}`);
      await page.keyboard.press('Escape');
    }

    await assertZeroRuntimeErrors(telemetry, {
      allow404Urls: ['/rota-inexistente-404/'],
      allowExpected404ConsoleError: true,
    });
  });

  test('T2-MOT-01, T2-KBD-01 & T2-RUN-01: reduced motion/calm suppresses infinite loops, full keyboard traversal succeeds, and zero runtime/CSP/font CDN errors occur', async ({
    page,
  }) => {
    const telemetry = await attachTelemetry(page);

    // 1. Test data-motion="calm" (Suaves) WITHOUT OS reducedMotion: 'reduce'
    await gotoReady(page, '/');
    const apTrigger = page.getByRole('button', { name: /apar[êe]ncia/i });
    await openExpandedTrigger(apTrigger);
    const apPanel = page.locator(`#${await apTrigger.getAttribute('aria-controls')}`);
    await apPanel.getByRole('button', { name: /suaves/i }).click();
    await page.keyboard.press('Escape');
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'calm');

    await page.reload({ waitUntil: 'load' });
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'calm');

    const calmAudit = await page.evaluate(() => {
      const h1 = document.querySelector('h1');
      const h1Opacity = h1 ? window.getComputedStyle(h1).opacity : '0';
      const heroArtCard = document.querySelector('.hero-art-card');
      const heroArtOpacity = heroArtCard ? window.getComputedStyle(heroArtCard).opacity : '0';
      const infiniteRunning = document.getAnimations().filter((anim) => {
        const timing = anim.effect?.getComputedTiming();
        return timing?.iterations === Infinity && anim.playState === 'running';
      }).length;
      return {
        h1Opacity,
        hasHeroArtCard: Boolean(heroArtCard),
        heroArtOpacity,
        infiniteRunning,
      };
    });

    expect(calmAudit.h1Opacity).toBe('1');
    expect(calmAudit.hasHeroArtCard, '.hero-art-card must exist on /').toBe(true);
    expect(calmAudit.heroArtOpacity).toBe('1');
    expect(calmAudit.infiniteRunning).toBe(0);

    // 2. Test OS prefers-reduced-motion: reduce (after clearing calm storage override)
    await page.evaluate(() => window.localStorage.clear());
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.reload({ waitUntil: 'load' });

    const motionAudit = await page.evaluate(() => {
      const h1 = document.querySelector('h1');
      const h1Opacity = h1 ? window.getComputedStyle(h1).opacity : '0';
      const heroArtCard = document.querySelector('.hero-art-card');
      const heroArtOpacity = heroArtCard ? window.getComputedStyle(heroArtCard).opacity : '0';
      const infiniteRunning = document.getAnimations().filter((anim) => {
        const timing = anim.effect?.getComputedTiming();
        return timing?.iterations === Infinity && anim.playState === 'running';
      }).length;
      return { h1Opacity, heroArtOpacity, infiniteRunning };
    });

    expect(motionAudit.h1Opacity).toBe('1');
    expect(motionAudit.heroArtOpacity).toBe('1');
    expect(motionAudit.infiniteRunning).toBe(0);

    // 3. T2-KBD-01: Genuine Tab traversal across TopBar, .skip-link -> main#conteudo, SplitButton, #atuacao, #continuidade, #duvidas, and Footer
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await gotoReady(page, '/');

    let reachedHeaderNav = false;
    let reachedHeaderSimCta = false;
    let reachedApTrigger = false;

    for (let step = 0; step < 30; step += 1) {
      await page.keyboard.press('Tab');
      const state = await page.evaluate(() => {
        const active = document.activeElement as HTMLElement | null;
        if (!active) return { inHeaderNav: false, inHeaderSim: false, isApTrigger: false };
        return {
          inHeaderNav: Boolean(active.closest('header nav')),
          inHeaderSim:
            Boolean(active.closest('header a')) && /simular pedido/i.test(active.textContent ?? ''),
          isApTrigger:
            Boolean(active.closest('header button[aria-controls]')) ||
            (active.tagName === 'BUTTON' && /apar[êe]ncia/i.test(active.getAttribute('aria-label') ?? active.textContent ?? '')),
        };
      });
      if (state.inHeaderNav) reachedHeaderNav = true;
      if (state.inHeaderSim) reachedHeaderSimCta = true;
      if (state.isApTrigger) {
        reachedApTrigger = true;
        await page.keyboard.press('Enter');
        await expect(apPanel).toBeVisible();
        await page.keyboard.press('Escape');
        await expect(apPanel).toBeHidden();
        await expect(apTrigger).toBeFocused();
        break;
      }
    }

    expect(reachedHeaderNav, 'TopBar nav links must be reachable via Tab').toBe(true);
    expect(reachedHeaderSimCta, 'TopBar Simular pedido CTA must be reachable via Tab').toBe(true);
    expect(reachedApTrigger, 'TopBar Aparência trigger must be reachable via Tab').toBe(true);

    // Activate .skip-link and verify main#conteudo receives focus
    await gotoReady(page, '/');
    await page.keyboard.press('Tab');
    await expect(page.locator('a.skip-link')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#conteudo$/);
    await expect(page.locator('main#conteudo')).toBeFocused();

    let reachedSplitButton = false;
    let reachedAtuacao = false;
    let reachedContinuidade = false;
    let reachedDuvidas = false;
    let toggledFaqViaKbd = false;
    let reachedFooter = false;

    for (let step = 0; step < 160; step += 1) {
      await page.keyboard.press('Tab');
      const region = await page.evaluate(() => {
        const active = document.activeElement as HTMLElement | null;
        if (!active) {
          return {
            inSplit: false,
            isSplitToggle: false,
            inAtuacao: false,
            inContinuidade: false,
            inDuvidasSummary: false,
            inFooter: false,
          };
        }
        const firstSection = document.querySelector('main#conteudo section:first-of-type');
        return {
          inSplit: Boolean(
            firstSection?.contains(active) &&
              (active.matches('a[href*="#simulador"], button[aria-expanded]') ||
                Boolean(active.closest('[class*="split"]'))),
          ),
          isSplitToggle: Boolean(firstSection?.contains(active) && active.matches('button[aria-expanded]')),
          inAtuacao: Boolean(active.closest('#atuacao')),
          inContinuidade: Boolean(active.closest('#continuidade')),
          inDuvidasSummary: Boolean(active.closest('#duvidas details summary')),
          inFooter: Boolean(active.closest('footer')),
        };
      });

      if (region.inSplit) reachedSplitButton = true;
      if (region.isSplitToggle) {
        await page.keyboard.press('Enter');
        await expect(
          page.locator('main#conteudo section').first().locator('button[aria-expanded]').first(),
        ).toHaveAttribute('aria-expanded', 'true');
        await page.keyboard.press('Escape');
      }
      if (region.inAtuacao) reachedAtuacao = true;
      if (region.inContinuidade) reachedContinuidade = true;
      if (region.inDuvidasSummary) {
        reachedDuvidas = true;
        if (!toggledFaqViaKbd) {
          const beforeOpen = await page.evaluate(() =>
            Boolean(document.activeElement?.closest('details')?.hasAttribute('open')),
          );
          await page.keyboard.press('Enter');
          await expect(async () => {
            const afterOpen = await page.evaluate(() =>
              Boolean(document.activeElement?.closest('details')?.hasAttribute('open')),
            );
            expect(afterOpen).toBe(!beforeOpen);
          }).toPass({ timeout: 2_000 });
          toggledFaqViaKbd = true;
        }
      }
      if (region.inFooter) {
        reachedFooter = true;
        if (reachedSplitButton && reachedAtuacao && reachedContinuidade && reachedDuvidas) {
          break;
        }
      }
    }

    expect(reachedSplitButton, 'SplitButton must be reachable via Tab').toBe(true);
    expect(reachedAtuacao, '#atuacao must be reachable via Tab').toBe(true);
    expect(reachedContinuidade, '#continuidade must be reachable via Tab').toBe(true);
    expect(reachedDuvidas, '#duvidas summary must be reachable via Tab').toBe(true);
    expect(toggledFaqViaKbd, 'FAQ summary must toggle via Enter during Tab traversal').toBe(true);
    expect(reachedFooter, 'Footer must be reachable via Tab').toBe(true);

    await assertZeroRuntimeErrors(telemetry);
  });

  test('T5-NAV-HISTORY-01: ClientRouter popstate back/forward, popover open-during-nav cleanup, Lenis #inicio-pagina, and mid-scroll choreography stability', async ({
    page,
  }) => {
    test.setTimeout(120_000);
    const telemetry = await attachTelemetry(page);
    await gotoReady(page, '/');
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'expressive');

    // 1. Lenis active in expressive mode: scroll to bottom and use Footer #inicio-pagina
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    const backToTop = page.locator('footer a[href="#inicio-pagina"]').first();
    await backToTop.click();
    await expect(async () => {
      const y = await page.evaluate(() => window.scrollY);
      expect(y).toBeLessThan(5);
    }).toPass({ timeout: 5_000 });

    // Install astro:page-load counter so ClientRouter soft swaps and popstate traversals settle cleanly
    await page.evaluate(() => {
      const win = window as unknown as {
        __yukoPageLoadCount?: number;
        __yukoPageLoadListenerInstalled?: boolean;
      };
      win.__yukoPageLoadCount = 0;
      if (!win.__yukoPageLoadListenerInstalled) {
        win.__yukoPageLoadListenerInstalled = true;
        document.addEventListener('astro:page-load', () => {
          win.__yukoPageLoadCount = (win.__yukoPageLoadCount ?? 0) + 1;
        });
      }
    });

    const getPageLoadCount = async (): Promise<number> =>
      page.evaluate(
        () => (window as unknown as { __yukoPageLoadCount?: number }).__yukoPageLoadCount ?? 0,
      );

    const waitForClientSwap = async (previousCount: number, urlPattern: RegExp): Promise<void> => {
      await expect(page).toHaveURL(urlPattern);
      await page.waitForFunction(
        (expectedCount) => {
          const currentCount =
            (window as unknown as { __yukoPageLoadCount?: number }).__yukoPageLoadCount ?? 0;
          return (
            currentCount > expectedCount &&
            !document.documentElement.hasAttribute('data-astro-transition')
          );
        },
        previousCount,
        { timeout: 15_000 },
      );
    };

    // 2. Forward navigation followed by popstate goBack() x 3 -> goForward() x 2 -> goForward()
    const forwardSequence = [
      { label: 'Extensões & Rede', pattern: /\/extensoes\/$/ },
      { label: 'Como funciona', pattern: /\/ciclo\/$/ },
      { label: 'Qualidade & LGPD', pattern: /\/governanca\/$/ },
      { label: 'Manual v1.0', pattern: /\/manual\/$/ },
      { label: 'Início', pattern: /\/$/ },
    ] as const;

    for (const step of forwardSequence) {
      const beforeCount = await getPageLoadCount();
      await page.locator('header nav').getByRole('link', { name: step.label }).click();
      await waitForClientSwap(beforeCount, step.pattern);
    }

    const backTargets = [/\/manual\/$/, /\/governanca\/$/, /\/ciclo\/$/] as const;
    for (const pattern of backTargets) {
      const beforeCount = await getPageLoadCount();
      await page.goBack();
      await waitForClientSwap(beforeCount, pattern);
    }

    const forwardTargets = [/\/governanca\/$/, /\/manual\/$/, /\/$/] as const;
    for (const pattern of forwardTargets) {
      const beforeCount = await getPageLoadCount();
      await page.goForward();
      await waitForClientSwap(beforeCount, pattern);
    }

    // 3. Leave Aparência popover open during soft navigation to Como funciona (/ciclo/)
    const apTrigger = page.getByRole('button', { name: /apar[êe]ncia/i });
    await openExpandedTrigger(apTrigger);
    const beforePopoverNavCount = await getPageLoadCount();
    await page.locator('header nav').getByRole('link', { name: 'Como funciona' }).click();
    await waitForClientSwap(beforePopoverNavCount, /\/ciclo\/$/);
    await expect(page.getByRole('button', { name: /apar[êe]ncia/i })).toHaveAttribute(
      'aria-expanded',
      'false',
    );

    // 4. Click TopBar Simular pedido, scroll up to #pilares & #atuacao, toggle Suaves -> Expressivas mid-scroll, scroll down
    const beforeSimNavCount = await getPageLoadCount();
    await page.locator('header').getByRole('link', { name: /simular pedido/i }).click();
    await waitForClientSwap(beforeSimNavCount, /\/#simulador$/);
    await expect(page.locator('#simulador')).toBeInViewport();

    await page.locator('#pilares').scrollIntoViewIfNeeded();
    await page.locator('#atuacao').scrollIntoViewIfNeeded();

    const homeApTrigger = page.getByRole('button', { name: /apar[êe]ncia/i });
    await openExpandedTrigger(homeApTrigger);
    const homeApPanel = page.locator(`#${await homeApTrigger.getAttribute('aria-controls')}`);
    await homeApPanel.locator('#motionCalmBtn').click();
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'calm');
    await homeApPanel.locator('#motionExpressiveBtn').click();
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'expressive');
    await page.keyboard.press('Escape');

    for (const selector of ['#pilares', '#duvidas', '#manual']) {
      await page.locator(selector).scrollIntoViewIfNeeded();
      await expect(async () => {
        const stuckHidden = await page.evaluate(() => {
          const targets = document.querySelectorAll(
            '.section-head, .feature-card, .audience-card, .faq-item, .lab-panel, .cta-banner',
          );
          const failures: string[] = [];
          for (const el of targets) {
            const rect = el.getBoundingClientRect();
            const inViewport = rect.bottom > 0 && rect.top < window.innerHeight;
            if (inViewport && window.getComputedStyle(el).opacity !== '1') {
              failures.push(`${el.className}:${window.getComputedStyle(el).opacity}`);
            }
          }
          return failures;
        });
        expect(stuckHidden, `In-viewport elements stuck below opacity 1 at ${selector}`).toEqual([]);
      }).toPass({ timeout: 5_000 });
    }

    await assertZeroRuntimeErrors(telemetry);
  });
});
