import { expect, test } from '@playwright/test';
import { DISCORD_INVITE_URL } from './helpers/constants';
import { assertZeroRuntimeErrors, attachTelemetry, gotoReady } from './helpers/telemetry';

test.describe('Tier 1–3 Home Page: Zero SiteIntro, Hero, HeroSculpture, SplitButton, #atuacao, Stage, #pilares & FAQ', () => {
  test('T1-SHL-01: zero blocking SiteIntro overlay and instant opacity-1 <h1> at domcontentloaded', async ({
    page,
  }) => {
    const telemetry = await attachTelemetry(page);
    await gotoReady(page, '/', { waitUntil: 'domcontentloaded' });

    const immediate = await page.evaluate(() => {
      const introCount = document.querySelectorAll('#yukoIntro, [data-intro-active]').length;
      const h1 = document.querySelector('h1');
      if (!h1) {
        return { introCount, hasH1: false, opacity: '0', overflowY: '', hitInsideH1: false };
      }
      const h1Style = window.getComputedStyle(h1);
      const bodyStyle = window.getComputedStyle(document.body);
      const rect = h1.getBoundingClientRect();
      const centerEl = document.elementFromPoint(
        rect.left + rect.width / 2,
        rect.top + rect.height / 2,
      );
      const hitInsideH1 = Boolean(centerEl && (centerEl === h1 || h1.contains(centerEl)));
      return {
        introCount,
        hasH1: true,
        opacity: h1Style.opacity,
        overflowY: bodyStyle.overflowY,
        hitInsideH1,
        width: rect.width,
        height: rect.height,
      };
    });

    expect(immediate.introCount, 'SiteIntro must be completely removed').toBe(0);
    expect(immediate.hasH1).toBe(true);
    expect(immediate.opacity).toBe('1');
    expect(immediate.overflowY).not.toBe('hidden');
    expect(immediate.width).toBeGreaterThan(0);
    expect(immediate.height).toBeGreaterThan(0);
    expect(immediate.hitInsideH1, 'Nothing may visually block <h1> pointer hit-testing').toBe(true);

    await assertZeroRuntimeErrors(telemetry);
  });

  test('T1-SHL-04 (Home): inline <YukoMark /> SVGs, monument Footer (§1.3/§1.2/#inicio-pagina), and zero rotation/morph gimmicks', async ({
    page,
  }) => {
    const telemetry = await attachTelemetry(page);
    await gotoReady(page, '/');

    const brandMetrics = await page.evaluate(() => {
      const legacyImgs = document.querySelectorAll('img[src*="yuko-logo"]').length;
      const headerSvg = document.querySelector('header svg');
      const footerSvg = document.querySelector('footer svg');
      const headerRect = headerSvg?.getBoundingClientRect();
      const footerRect = footerSvg?.getBoundingClientRect();

      const headerSvgStyle = headerSvg ? window.getComputedStyle(headerSvg) : null;
      const footerSvgStyle = footerSvg ? window.getComputedStyle(footerSvg) : null;

      return {
        legacyImgs,
        hasHeaderSvg: Boolean(headerSvg && headerRect && headerRect.width > 0 && headerRect.height > 0),
        hasFooterSvg: Boolean(footerSvg && footerRect && footerRect.width > 0 && footerRect.height > 0),
        headerMixBlend: headerSvgStyle?.mixBlendMode ?? '',
        footerMixBlend: footerSvgStyle?.mixBlendMode ?? '',
        headerFilter: headerSvgStyle?.filter ?? '',
        footerFilter: footerSvgStyle?.filter ?? '',
        footerText: document.querySelector('footer')?.innerText ?? '',
        backToTopHref:
          document.querySelector('footer a[href="#inicio-pagina"]')?.getAttribute('href') ?? '',
      };
    });

    expect(brandMetrics.legacyImgs).toBe(0);
    expect(brandMetrics.hasHeaderSvg).toBe(true);
    expect(brandMetrics.hasFooterSvg).toBe(true);
    expect(brandMetrics.headerMixBlend).not.toBe('multiply');
    expect(brandMetrics.footerMixBlend).not.toBe('multiply');
    expect(brandMetrics.headerFilter).not.toContain('invert(');
    expect(brandMetrics.footerFilter).not.toContain('invert(');
    expect(brandMetrics.footerText).toMatch(/implanta[çc][ãa]o gradual/i);
    expect(brandMetrics.footerText).toMatch(/sem v[íi]nculo/i);
    expect(brandMetrics.backToTopHref).toBe('#inicio-pagina');

    const brandLink = page.locator('header a[href="/"]').first();
    await brandLink.hover();
    const headerMarkTransform = await page
      .locator('header a[href="/"] svg')
      .first()
      .evaluate((el) => window.getComputedStyle(el).transform);
    expect(headerMarkTransform).not.toMatch(/matrix\([^)]*0\.309|0\.5/);

    const monumentEl = page.locator('footer .footer-monument, footer').first();
    const beforeRadius = await monumentEl.evaluate((el) => window.getComputedStyle(el).borderRadius);
    await monumentEl.hover();
    const afterRadius = await monumentEl.evaluate((el) => window.getComputedStyle(el).borderRadius);
    expect(afterRadius).toBe(beforeRadius);

    await assertZeroRuntimeErrors(telemetry);
  });

  test('T1-SHL-07 & T2-HERO-01: Hero copy (respaldo, §1.3 kicker, lead, HERO_METRICS) and zero exatidão', async ({
    page,
  }) => {
    const telemetry = await attachTelemetry(page);
    await gotoReady(page, '/');

    const hero = page.locator('main#conteudo section').first();
    const h1Text = (await hero.locator('h1').innerText()).trim();
    const heroText = (await hero.innerText()).trim();

    expect(h1Text).toMatch(/respaldo/i);
    expect(h1Text).not.toMatch(/exatid[aã]o/i);
    expect(heroText).toMatch(/em implanta[çc][ãa]o gradual/i);

    const heroLeadEl = hero.locator('.hero-lead');
    const heroLead = await (
      (await heroLeadEl.count()) > 0 ? heroLeadEl.first() : hero.locator('p').first()
    ).innerText();
    expect(heroLead).toMatch(/desenvolvedor|microempresa/i);
    expect(heroLead).not.toMatch(/\bdev\b/i);

    expect(heroText).toMatch(/6\s+etapas/i);
    expect(heroText).toMatch(/2\+\s*revisores/i);
    expect(heroText).toMatch(/5\s+dias\s+[úu]teis/i);
    expect(heroText).not.toMatch(/regra\s*5d|>\s*5\s*dias/i);

    await assertZeroRuntimeErrors(telemetry);
  });

  test('T2-HERO-CTA-01 & T2-SHL-02: SplitButton routes to #simulador & /ciclo/, handles keyboard nav, and stays in bounds at 390x844 & 360x640', async ({
    page,
  }) => {
    const telemetry = await attachTelemetry(page);
    await gotoReady(page, '/');

    const hero = page.locator('main#conteudo section').first();
    const primarySimLink = hero.locator('a[href="#simulador"], a[href="/#simulador"]').first();
    await expect(primarySimLink).toBeVisible();
    await expect(hero.locator('a[href="/ciclo/"]').first()).toBeVisible();

    const microAudienceCta = hero.getByRole('link', { name: /Sou microempresa/i });
    const devAudienceCta = hero.getByRole('link', { name: /Sou desenvolvedor/i });
    await expect(microAudienceCta).toBeVisible();
    await expect(devAudienceCta).toBeVisible();
    await expect(microAudienceCta).toHaveAttribute('href', '#cardMicroempresa');
    await expect(devAudienceCta).toHaveAttribute('href', '#cardDesenvolvedor');
    const trustSeals = hero.locator('.hero-trust-seal');
    expect(await trustSeals.count()).toBeGreaterThanOrEqual(3);
    expect(await hero.innerText()).toMatch(/Desligamento assistido sem vendor lock-in/i);

    const toggle = hero.locator('button[aria-expanded]').first();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');

    await toggle.focus();
    await page.keyboard.press('Enter');
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');

    const splitMenu = hero.locator('.split-menu').first();
    await expect(splitMenu).toBeVisible();

    const menuItems = splitMenu.locator('a[href], button');
    const itemCount = await menuItems.count();
    expect(itemCount).toBeGreaterThanOrEqual(4);

    const menuHrefs = await menuItems.evaluateAll((els) =>
      els.map((el) => el.getAttribute('href') ?? ''),
    );
    expect(menuHrefs.some((h) => h.startsWith('/extensoes/'))).toBe(true);
    expect(menuHrefs.some((h) => h.startsWith('/ciclo/'))).toBe(true);
    expect(menuHrefs.some((h) => h.startsWith('/governanca/'))).toBe(true);
    expect(menuHrefs.some((h) => h.startsWith('/manual/'))).toBe(true);

    const discordMenuLink = splitMenu.locator(`a[href="${DISCORD_INVITE_URL}"]`);
    if ((await discordMenuLink.count()) > 0) {
      const rel = (await discordMenuLink.getAttribute('rel')) ?? '';
      expect(rel).toContain('noopener');
      expect(rel).toContain('noreferrer');
    }

    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('End');
    const lastFocused = await menuItems
      .last()
      .evaluate((el) => document.activeElement === el);
    expect(lastFocused).toBe(true);

    await page.keyboard.press('ArrowUp');
    const prevFocused = await menuItems
      .nth(itemCount - 2)
      .evaluate((el) => document.activeElement === el);
    expect(prevFocused).toBe(true);

    await page.keyboard.press('Home');
    const firstFocused = await menuItems
      .first()
      .evaluate((el) => document.activeElement === el);
    expect(firstFocused).toBe(true);

    await page.keyboard.press('Escape');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(splitMenu).toBeHidden();
    const toggleRestored = await toggle.evaluate((el) => document.activeElement === el);
    expect(toggleRestored).toBe(true);

    await page.keyboard.press('Space');
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(splitMenu).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(splitMenu).toBeHidden();

    for (const width of [390, 360]) {
      await page.setViewportSize({ width, height: 800 });
      await toggle.click();
      await expect(splitMenu).toBeVisible();
      const box = await splitMenu.boundingBox();
      expect(box, `.split-menu bbox at ${width}px`).not.toBeNull();
      expect(box?.x, `.split-menu left >= 0 at ${width}px`).toBeGreaterThanOrEqual(0);
      expect(
        (box?.x ?? 0) + (box?.width ?? 0),
        `.split-menu right <= ${width}px`,
      ).toBeLessThanOrEqual(width + 1);
      await page.keyboard.press('Escape');
    }

    await page.setViewportSize({ width: 1280, height: 720 });
    await primarySimLink.click();
    await expect(page.locator('#simulador')).toBeInViewport();

    await assertZeroRuntimeErrors(telemetry);
  });

  test('T2-SCULPTURE-01: HeroSculpture renders single role=img SVG with 4-petal emblem, 3 labeled nodes >=12px, and zero legacy grids/skeletons/spins', async ({
    page,
  }) => {
    const telemetry = await attachTelemetry(page);
    await gotoReady(page, '/');

    const sculptureStats = await page.evaluate(() => {
      const hero = document.querySelector('main#conteudo section');
      if (!hero) return null;

      const gridRemnants = hero.querySelectorAll('.hero-minimal-grid').length;
      const roleImgs = Array.from(hero.querySelectorAll('[role="img"]'));
      const svgsWithRole = roleImgs.filter((el) => el.tagName.toLowerCase() === 'svg');
      const ariaLabeledWrappers = Array.from(hero.querySelectorAll('div[aria-label], figure[aria-label]')).filter(
        (wrapper) => Boolean(wrapper.querySelector('svg[aria-label]')),
      );

      const diagramSvg = svgsWithRole[0] ?? hero.querySelector('svg');
      const textNodes = diagramSvg
        ? Array.from(diagramSvg.querySelectorAll('text')).map((t) => ({
            text: (t.textContent ?? '').replace(/\s+/g, ' ').trim(),
            fontSize: Number.parseFloat(window.getComputedStyle(t).fontSize),
          }))
        : [];

      const shapeCount = diagramSvg
        ? diagramSvg.querySelectorAll('path, circle, ellipse').length
        : 0;

      // Blank skeleton placeholder bars were narrow rects inside SVG without descriptive text groups
      const rectCount = diagramSvg ? diagramSvg.querySelectorAll('rect').length : 0;
      const infiniteAnimations = hero.querySelectorAll('*').length
        ? Array.from(hero.querySelectorAll('*')).filter((el) => {
            const anim = window.getComputedStyle(el);
            return (
              anim.animationName !== 'none' &&
              anim.animationIterationCount === 'infinite'
            );
          }).length
        : 0;

      return {
        gridRemnants,
        roleImgCount: roleImgs.length,
        svgRoleCount: svgsWithRole.length,
        svgAriaLabel: diagramSvg?.getAttribute('aria-label') ?? '',
        nestedAriaLabelCount: ariaLabeledWrappers.length,
        textNodes,
        shapeCount,
        rectCount,
        infiniteAnimations,
      };
    });

    expect(sculptureStats).not.toBeNull();
    expect(sculptureStats?.gridRemnants).toBe(0);
    expect(sculptureStats?.roleImgCount).toBe(1);
    expect(sculptureStats?.svgRoleCount).toBe(1);
    expect(sculptureStats?.nestedAriaLabelCount).toBe(0);
    expect((sculptureStats?.svgAriaLabel ?? '').length).toBeGreaterThan(10);
    expect(sculptureStats?.shapeCount).toBeGreaterThanOrEqual(4);
    expect(sculptureStats?.infiniteAnimations).toBe(0);

    const allSvgLabels = (sculptureStats?.textNodes ?? []).map((n) => n.text).join(' | ');
    expect(allSvgLabels).toMatch(/Executor/i);
    expect(allSvgLabels).toMatch(/2\+\s*Revisores/i);
    expect(allSvgLabels).toMatch(/Reposit[óo]rio\s*&\s*Suporte/i);

    for (const labelNode of sculptureStats?.textNodes ?? []) {
      if (labelNode.text.length > 0) {
        expect(labelNode.fontSize, `SVG label "${labelNode.text}" >= 12px`).toBeGreaterThanOrEqual(
          11.5,
        );
      }
    }

    await assertZeroRuntimeErrors(telemetry);
  });

  test('T2-HOME-ORDER-01: vertical section flow is Hero -> #atuacao -> #continuidade -> #pilares -> #simulador -> #duvidas -> #manual -> Footer at 1440x900 & 390x844', async ({
    page,
  }) => {
    const telemetry = await attachTelemetry(page);

    for (const vp of [
      { width: 1440, height: 900 },
      { width: 390, height: 844 },
    ]) {
      await page.setViewportSize(vp);
      await gotoReady(page, '/');

      const order = await page.evaluate(() => {
        const sections = Array.from(document.querySelectorAll('main#conteudo > section'));
        const footer = document.querySelector('footer');
        const entries = sections.map((sec, index) => ({
          index,
          id: sec.id || (index === 0 ? 'hero' : `section-${index}`),
          y: Math.round(sec.getBoundingClientRect().top + window.scrollY),
        }));
        return {
          ids: entries.map((e) => e.id),
          ys: entries.map((e) => e.y),
          footerY: footer ? Math.round(footer.getBoundingClientRect().top + window.scrollY) : -1,
        };
      });

      expect(order.ids, `Section order at ${vp.width}x${vp.height}`).toEqual([
        'hero',
        'atuacao',
        'continuidade',
        'pilares',
        'simulador',
        'duvidas',
        'manual',
      ]);

      for (let i = 1; i < order.ys.length; i += 1) {
        expect(
          order.ys[i],
          `Section ${order.ids[i]} must sit below ${order.ids[i - 1]}`,
        ).toBeGreaterThan(order.ys[i - 1]);
      }
      expect(order.footerY).toBeGreaterThan(order.ys[order.ys.length - 1]);
    }

    await assertZeroRuntimeErrors(telemetry);
  });

  test('T2-ATUACAO-01: #atuacao renders balanced elevation cards with 2-CTA parity and PT-BR glosses', async ({
    page,
  }) => {
    const telemetry = await attachTelemetry(page);
    await page.setViewportSize({ width: 1280, height: 720 });
    await gotoReady(page, '/');

    const atuacao = page.locator('#atuacao');
    await atuacao.scrollIntoViewIfNeeded();

    const cards = atuacao.locator('article, .audience-card, [class*="card"]').filter({
      has: page.locator('h3'),
    });
    const cardCount = await cards.count();
    expect(cardCount).toBe(2);

    const cardAudit = await cards.evaluateAll((els) =>
      els.map((el) => {
        const style = window.getComputedStyle(el);
        const rect = el.getBoundingClientRect();
        const links = Array.from(el.querySelectorAll('a[href]')).map((a) => ({
          href: a.getAttribute('href') ?? '',
          text: (a.textContent ?? '').trim(),
        }));
        return {
          hasFeaturedClass: el.classList.contains('featured'),
          bg: style.backgroundColor,
          borderWidth: style.borderTopWidth,
          boxShadow: style.boxShadow,
          y: rect.top,
          links,
          text: (el as HTMLElement).innerText,
        };
      }),
    );

    expect(cardAudit[0].hasFeaturedClass).toBe(false);
    expect(cardAudit[1].hasFeaturedClass).toBe(false);
    expect(cardAudit[0].bg).toBe(cardAudit[1].bg);
    expect(cardAudit[0].borderWidth).toBe(cardAudit[1].borderWidth);
    expect(cardAudit[0].boxShadow).toBe(cardAudit[1].boxShadow);
    expect(Math.abs(cardAudit[0].y - cardAudit[1].y)).toBeLessThanOrEqual(8);

    expect(cardAudit[0].links.length).toBe(2);
    expect(cardAudit[1].links.length).toBe(2);

    const microCard = cardAudit.find((c) => /microempresa/i.test(c.text));
    const devCard = cardAudit.find((c) => /desenvolvedor/i.test(c.text));
    expect(microCard).toBeDefined();
    expect(devCard).toBeDefined();

    expect(microCard?.links.some((l) => l.href.includes('#simulador'))).toBe(true);
    expect(microCard?.links.some((l) => l.href.includes('/ciclo/'))).toBe(true);
    expect(microCard?.text).toMatch(/Assinatura Mensal/i);
    expect(microCard?.text).toMatch(/Termo Aditivo/i);
    expect(microCard?.text).toMatch(/lock-in/i);
    expect(microCard?.text).toMatch(/staging/i);
    expect(microCard?.text).toMatch(/homologa[çc][ãa]o/i);
    expect(microCard?.text).toMatch(/Controladora/i);

    expect(devCard?.links.some((l) => l.href === DISCORD_INVITE_URL)).toBe(true);
    expect(devCard?.links.some((l) => l.href.includes('/governanca/'))).toBe(true);
    expect(devCard?.text).toMatch(/DoD/i);
    expect(devCard?.text).toMatch(/linter/i);
    expect(devCard?.text).toMatch(/commits sem[âa]nticos/i);
    expect(devCard?.text).toMatch(/issue/i);
    expect(devCard?.text).toMatch(/Peer Review/i);
    expect(devCard?.text).toMatch(/push/i);
    expect(devCard?.text).toMatch(/5\s+dias\s+[úu]teis/i);
    expect(devCard?.text).not.toMatch(/Zero c[óo]digo local/i);

    await assertZeroRuntimeErrors(telemetry);
  });

  test('T2-STAGE-01 & T3-STAGE-01: YukoContinuityStage fits compactly (<=100vh), removes clickable aria-hidden SVG & lenses, always shows /ciclo/#papeis, and switches without scroll hijack', async ({
    page,
  }) => {
    const telemetry = await attachTelemetry(page);

    for (const vp of [
      { width: 1280, height: 720 },
      { width: 1024, height: 768 },
    ]) {
      await page.setViewportSize(vp);
      await gotoReady(page, '/');

      const section = page.locator('#continuidade');
      await section.scrollIntoViewIfNeeded();

      const h2Text = (await section.locator('h2').innerText()).trim();
      expect(h2Text).toMatch(/como protegemos a continuidade de cada projeto/i);
      expect(h2Text).not.toMatch(/nenhum projeto fica na m[aã]o/i);

      await expect(section.locator('[data-stage-lens]')).toHaveCount(0);

      const stageMetrics = await section.evaluate((sec) => {
        const secStyle = window.getComputedStyle(sec);
        const secHeight = sec.getBoundingClientRect().height;
        const innerStage = sec.querySelector('astro-island > div, [class*="stage-shell"], [class*="stage-grid"]');
        const innerHeight = innerStage ? innerStage.getBoundingClientRect().height : secHeight;

        const svgInteractive = sec.querySelectorAll(
          'svg[aria-hidden="true"] [onclick], svg[aria-hidden="true"] [role], svg[aria-hidden="true"] [tabindex]',
        ).length;
        const svgPointer = Array.from(sec.querySelectorAll('svg[aria-hidden="true"] *')).filter(
          (node) => window.getComputedStyle(node).cursor === 'pointer',
        ).length;

        const nestedInteractive = sec.querySelectorAll(
          'button button, button a, [onclick] button, [onclick] a',
        ).length;

        return {
          minHeight: secStyle.minHeight,
          secHeight,
          innerHeight,
          vh: window.innerHeight,
          svgInteractive,
          svgPointer,
          nestedInteractive,
        };
      });

      expect(stageMetrics.minHeight).not.toBe('230vh');
      expect(
        stageMetrics.innerHeight,
        `Stage container height at ${vp.width}x${vp.height} <= viewport`,
      ).toBeLessThanOrEqual(stageMetrics.vh + 2);
      expect(
        stageMetrics.secHeight,
        `#continuidade height at ${vp.width}x${vp.height} < 1.35 * vh`,
      ).toBeLessThan(stageMetrics.vh * 1.35);
      expect(stageMetrics.svgInteractive).toBe(0);
      expect(stageMetrics.svgPointer).toBe(0);
      expect(stageMetrics.nestedInteractive).toBe(0);
    }

    await page.setViewportSize({ width: 1280, height: 720 });
    const stageSection = page.locator('#continuidade');
    await stageSection.scrollIntoViewIfNeeded();

    const stepButtons = stageSection.locator('button.stage-chapter-trigger');
    expect(await stepButtons.count()).toBe(4);

    const papeisLink = stageSection.locator('a[href="/ciclo/#papeis"]').first();
    await expect(papeisLink).toBeVisible();

    // Wait for client:visible hydration before sequential step verification
    await expect(async () => {
      await stepButtons.nth(1).click();
      const pressed = await stepButtons.nth(1).getAttribute('aria-pressed');
      const current = await stepButtons.nth(1).getAttribute('aria-current');
      expect(pressed === 'true' || current === 'step').toBe(true);
    }).toPass({ timeout: 10_000 });

    const readStageBodyText = async (): Promise<string> =>
      stageSection.evaluate((sec) => {
        const clone = sec.cloneNode(true) as HTMLElement;
        for (const el of clone.querySelectorAll('button, h2')) {
          el.remove();
        }
        return (clone.textContent ?? '').replace(/\s+/g, ' ').trim();
      });

    const scrollBefore = await page.evaluate(() => window.scrollY);
    const seenPanelTexts = new Set<string>();
    for (let idx = 0; idx < 4; idx += 1) {
      const btn = stepButtons.nth(idx);
      await expect(async () => {
        await btn.click();
        const pressed = await btn.getAttribute('aria-pressed');
        const current = await btn.getAttribute('aria-current');
        expect(pressed === 'true' || current === 'step', `Step ${idx + 1} must indicate active state`).toBe(
          true,
        );
      }).toPass({ timeout: 10_000 });
      await expect(papeisLink).toBeVisible();
      const activePanelBody = await readStageBodyText();
      expect(activePanelBody.length, `Step ${idx + 1} detail panel text must be non-empty`).toBeGreaterThan(
        20,
      );
      seenPanelTexts.add(activePanelBody);

      const scrollAfter = await page.evaluate(() => window.scrollY);
      expect(
        Math.abs(scrollAfter - scrollBefore),
        'Clicking stage buttons must not hijack window.scrollY',
      ).toBeLessThan(30);
    }

    expect(
      seenPanelTexts.size,
      'Clicking steps 01..04 must update the active step panel body text distinctly',
    ).toBe(4);

    await assertZeroRuntimeErrors(telemetry);
  });

  test('T2-PILARES-01: #pilares renders 3 uniform cards with aligned <h3> baselines, concise link names, and PT-BR glosses', async ({
    page,
  }) => {
    const telemetry = await attachTelemetry(page);
    await page.setViewportSize({ width: 1280, height: 720 });
    await gotoReady(page, '/');

    const pilares = page.locator('#pilares');
    await pilares.scrollIntoViewIfNeeded();

    expect(await pilares.locator('.feature-topics, .feature-intro').count()).toBe(0);

    const pillarCards = pilares.locator('article.feature-card').filter({
      has: page.locator('h3'),
    });
    expect(await pillarCards.count()).toBe(3);

    const audit = await pillarCards.evaluateAll((els) =>
      els.map((el) => {
        const h3 = el.querySelector('h3');
        const link = el.querySelector('a[href]');
        return {
          radius: window.getComputedStyle(el).borderRadius,
          h3Top: h3 ? h3.getBoundingClientRect().top : 0,
          href: link?.getAttribute('href') ?? '',
          linkText: (link?.textContent ?? '').replace(/\s+/g, ' ').trim(),
          cardText: (el as HTMLElement).innerText,
        };
      }),
    );

    expect(new Set(audit.map((c) => c.radius)).size).toBe(1);
    const h3Tops = audit.map((c) => c.h3Top);
    expect(Math.max(...h3Tops) - Math.min(...h3Tops)).toBeLessThanOrEqual(6);

    const hrefs = audit.map((c) => c.href);
    expect(hrefs).toContain('/extensoes/');
    expect(hrefs).toContain('/ciclo/');
    expect(hrefs).toContain('/governanca/');

    for (const card of audit) {
      expect(card.linkText.length, `Link "${card.linkText}" must be concise`).toBeGreaterThan(0);
      expect(card.linkText.length, `Link "${card.linkText}" must not wrap full body`).toBeLessThanOrEqual(
        60,
      );
    }

    const fullPillarsText = await pilares.innerText();
    expect(fullPillarsText).toMatch(/Field/i);
    expect(fullPillarsText).toMatch(/Inline/i);
    expect(fullPillarsText).toMatch(/lock-in/i);
    expect(fullPillarsText).toMatch(/SQLi/i);
    expect(fullPillarsText).toMatch(/XSS/i);
    expect(fullPillarsText).toMatch(/Controladora/i);
    expect(fullPillarsText).toMatch(/Operador/i);

    await assertZeroRuntimeErrors(telemetry);
  });

  test('T2-FAQ-01 & T3-FAQ-01: #duvidas exposes 7 semantic <details> FAQ items covering P1-P9 with click and keyboard toggles', async ({
    page,
  }) => {
    const telemetry = await attachTelemetry(page);
    await gotoReady(page, '/');

    const faq = page.locator('#duvidas');
    await faq.scrollIntoViewIfNeeded();

    const items = faq.locator('details');
    expect(await items.count()).toBe(7);

    for (let i = 0; i < 7; i += 1) {
      const item = items.nth(i);
      const summary = item.locator('summary');
      const initialOpen = await item.evaluate((el) => (el as HTMLDetailsElement).open);

      await summary.focus();
      await page.keyboard.press('Enter');
      const afterEnter = await item.evaluate((el) => (el as HTMLDetailsElement).open);
      expect(afterEnter).toBe(!initialOpen);

      if (!afterEnter) {
        await summary.click();
        await expect(item).toHaveAttribute('open', '');
      }
    }

    const faqText = await faq.innerText();
    expect(faqText).toMatch(/Assinatura Mensal|Mensalidade-Base/i);
    expect(faqText).toMatch(/Termo Aditivo/i);
    expect(faqText).toMatch(/sem v[íi]nculo/i);
    expect(faqText).toMatch(/dom[íi]nio|c[óo]digo/i);
    expect(faqText).toMatch(/lock-in/i);
    expect(faqText).toMatch(/5\s+dias\s+[úu]teis/i);
    expect(faqText).toMatch(/SLA|prazo fixo/i);
    expect(faqText).toMatch(/Yuko Field/i);
    expect(faqText).toMatch(/Canais Institucionais e Gerais/i);
    expect(faqText).not.toMatch(/R\$\s*\d/);

    // ALE-114 & ALE-116: #duvidas and #manual link directly to /governanca/#..., /manual/#termo, /manual/#glossario
    await expect(faq.locator('a[href="/manual/#termo"]').first()).toBeVisible();
    await expect(faq.locator('a[href="/governanca/#etica"]').first()).toBeVisible();

    const manualSec = page.locator('#manual');
    await manualSec.scrollIntoViewIfNeeded();
    await expect(manualSec.locator('a[href="/manual/#termo"]').first()).toBeVisible();
    await expect(manualSec.locator('a[href="/manual/#glossario"]').first()).toBeVisible();
    await expect(manualSec.locator('a[href="/governanca/#arquitetura"]').first()).toBeVisible();
    await expect(manualSec.locator('a[href="/governanca/#seguranca"]').first()).toBeVisible();
    await expect(manualSec.locator('a[href="/governanca/#privacidade"]').first()).toBeVisible();
    await expect(manualSec.locator('a[href="/governanca/#etica"]').first()).toBeVisible();

    await assertZeroRuntimeErrors(telemetry);
  });

  test('T5-STAGE-SYNC-01: YukoContinuityStage mobile tab keyboard sync, rapid-click settle, breakpoint geometry, and SplitButton outside-click', async ({
    page,
  }) => {
    const telemetry = await attachTelemetry(page);

    // 1. Mobile tab keyboard sync at 390x844
    await page.setViewportSize({ width: 390, height: 844 });
    await gotoReady(page, '/');

    const stage = page.locator('#continuidade');
    await stage.scrollIntoViewIfNeeded();

    const mobileTabs = stage.locator('.stage-mobile-tab');
    const chapterTriggers = stage.locator('.stage-chapter-trigger');
    const stepBadge = stage.locator('.stage-step-badge');

    await expect(mobileTabs.first()).toBeVisible();
    await expect(async () => {
      await mobileTabs.nth(1).focus();
      await page.keyboard.press('Enter');
      await expect(mobileTabs.nth(1)).toHaveAttribute('aria-pressed', 'true', { timeout: 350 });
    }).toPass({ timeout: 10_000 });

    await expect(chapterTriggers.nth(1)).toHaveAttribute('aria-pressed', 'true');
    await expect(stepBadge).toHaveText('02 / 04');

    await mobileTabs.nth(3).focus();
    await page.keyboard.press('Space');
    await expect(mobileTabs.nth(3)).toHaveAttribute('aria-pressed', 'true');
    await expect(chapterTriggers.nth(3)).toHaveAttribute('aria-pressed', 'true');
    await expect(stepBadge).toHaveText('04 / 04');

    // 2. Rapid multi-step click settle at desktop width
    await page.setViewportSize({ width: 1280, height: 720 });
    await stage.scrollIntoViewIfNeeded();
    for (const idx of [0, 1, 2, 3, 0, 2]) {
      await chapterTriggers.nth(idx).click();
    }
    await expect(stepBadge).toHaveText('03 / 04');
    await expect(stage.locator('.stage-rising-name')).toHaveText(/2\+\s*revisores e teste antes do ar/i);

    // 3. Resize geometry & mobile-tabs breakpoint visibility
    const breakpoints = [
      { width: 768, height: 1024, expectMobileTabs: true },
      { width: 920, height: 720, expectMobileTabs: false },
      { width: 1024, height: 600, expectMobileTabs: false },
      { width: 1280, height: 720, expectMobileTabs: false },
    ] as const;

    for (const bp of breakpoints) {
      await page.setViewportSize({ width: bp.width, height: bp.height });
      const geom = await page.evaluate(() => {
        const intro = document.querySelector('#continuidade .stage-intro');
        const panorama = document.getElementById('yukoStagePanorama');
        if (!intro || !panorama) return null;
        return {
          introBottom: intro.getBoundingClientRect().bottom,
          panoramaBottom: panorama.getBoundingClientRect().bottom,
        };
      });
      expect(geom, `Geometry at ${bp.width}x${bp.height}`).not.toBeNull();
      expect(
        geom!.introBottom,
        `.stage-intro bottom <= #yukoStagePanorama bottom at ${bp.width}x${bp.height}`,
      ).toBeLessThanOrEqual(geom!.panoramaBottom + 1);

      if (bp.expectMobileTabs) {
        await expect(stage.locator('.stage-mobile-tabs')).toBeVisible();
      } else {
        await expect(stage.locator('.stage-mobile-tabs')).toBeHidden();
      }
    }

    // 4. SplitButton outside-click closes menu
    const hero = page.locator('main#conteudo section').first();
    const heroH1 = hero.locator('h1');
    await heroH1.scrollIntoViewIfNeeded();
    const toggle = hero.locator('button[aria-expanded]').first();
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(hero.locator('.split-menu').first()).toBeVisible();

    await heroH1.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(hero.locator('.split-menu').first()).toBeHidden();

    await assertZeroRuntimeErrors(telemetry);
  });
});
