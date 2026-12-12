import { expect, test } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import {
  CANONICAL_ROUTES,
  MODES,
  SEED_LABEL_PATTERNS,
  SEEDS,
  STORAGE_KEYS,
  THEME_COLOR_MAP,
} from './helpers/constants';
import type { ModeId, SeedId } from './helpers/constants';
import {
  contrastRatio,
  measureElementColors,
  resolveCssVarColor,
  resolveRootSurfaceColor,
  srgbToHex,
} from './helpers/contrast';
import {
  assertZeroRuntimeErrors,
  attachTelemetry,
  gotoReady,
  seedInvalidThemeStorage,
  seedThemeStorage,
} from './helpers/telemetry';

async function openAppearancePopover(page: Page): Promise<{ trigger: Locator; panel: Locator }> {
  const trigger = page.getByRole('button', { name: /apar[êe]ncia/i });
  await expect(trigger).toBeVisible();
  await expect(async () => {
    const expanded = await trigger.getAttribute('aria-expanded');
    if (expanded !== 'true') {
      await trigger.click();
    }
    await expect(trigger).toHaveAttribute('aria-expanded', 'true', { timeout: 350 });
  }).toPass({ timeout: 10_000 });
  const controlsId = await trigger.getAttribute('aria-controls');
  expect(controlsId, 'Aparência trigger must declare aria-controls').toBeTruthy();
  const panel = page.locator(`#${controlsId}`);
  await expect(panel).toBeVisible();
  return { trigger, panel };
}

async function selectSeedAndMode(
  page: Page,
  seed: SeedId,
  mode: ModeId,
): Promise<void> {
  const { panel } = await openAppearancePopover(page);
  await panel.getByRole('button', { name: SEED_LABEL_PATTERNS[seed] }).click();
  const modePattern = mode === 'light' ? /claro/i : /escuro/i;
  await panel.getByRole('button', { name: modePattern }).click();
  await expect(page.locator('html')).toHaveAttribute('data-seed', seed);
  await expect(page.locator('html')).toHaveAttribute('data-mode', mode);
}

function decodeSvgDataUri(href: string): string {
  if (href.startsWith('data:image/svg+xml;base64,')) {
    return Buffer.from(href.slice('data:image/svg+xml;base64,'.length), 'base64').toString('utf8');
  }
  const commaIdx = href.indexOf(',');
  return commaIdx >= 0 ? decodeURIComponent(href.slice(commaIdx + 1)) : '';
}

async function measureSimulatorTrackContrast(page: Page): Promise<number> {
  const sim = page.locator('#simulador');
  await sim.scrollIntoViewIfNeeded();

  const semanticMeter = sim.locator('[role="meter"], [role="progressbar"]');
  if ((await semanticMeter.count()) > 0) {
    const measured = await measureElementColors(page, semanticMeter.first(), {
      fgProp: 'backgroundColor',
      includeSelfBg: false,
    });
    if (measured && measured.fg.a > 0) {
      return measured.ratio;
    }
  }

  // Fallback opaque-box lookup for visual HTML or SVG track inside #simulador
  const trackProbe = await page.evaluate((): { kind: 'bg' | 'stroke' } | null => {
    const container = document.querySelector('#simulador');
    if (!container) return null;

    const candidates = Array.from(container.querySelectorAll('div, span'));
    for (const el of candidates) {
      if (el.closest('button, input, textarea, select')) continue;
      const rect = el.getBoundingClientRect();
      if (rect.width < 80 || rect.height < 4 || rect.height > 28) continue;
      const style = window.getComputedStyle(el);
      if (style.backgroundColor === 'rgba(0, 0, 0, 0)' || style.backgroundColor === 'transparent') {
        continue;
      }
      if (el.children.length >= 1) {
        el.setAttribute('data-e2e-track-probe', 'true');
        return { kind: 'bg' };
      }
    }

    const svgCandidates = [
      ...Array.from(container.querySelectorAll('.sim-wavy-track')),
      ...Array.from(container.querySelectorAll('svg line, svg path')),
    ];
    for (const el of svgCandidates) {
      if (el.closest('button, input, textarea, select')) continue;
      const rect = el.getBoundingClientRect();
      if (rect.width < 80) continue;
      const style = window.getComputedStyle(el);
      if (
        style.visibility === 'hidden' ||
        !style.stroke ||
        style.stroke === 'none' ||
        style.stroke === 'transparent' ||
        style.stroke === 'rgba(0, 0, 0, 0)'
      ) {
        continue;
      }
      el.setAttribute('data-e2e-track-probe', 'true');
      return { kind: 'stroke' };
    }

    return null;
  });

  expect(trackProbe, 'Could not find complexity meter track inside #simulador').not.toBeNull();
  const fgProp = trackProbe!.kind === 'stroke' ? 'stroke' : 'backgroundColor';
  try {
    const measured = await measureElementColors(page, '[data-e2e-track-probe="true"]', {
      fgProp,
      includeSelfBg: false,
    });
    expect(measured, 'Measured track color must be parseable').not.toBeNull();
    expect(measured!.fg.a, 'Measured track color alpha must be > 0').toBeGreaterThan(0);
    return measured!.ratio;
  } finally {
    await page.evaluate(() => {
      document.querySelector('[data-e2e-track-probe="true"]')?.removeAttribute('data-e2e-track-probe');
    });
  }
}

async function assertVisibleTopBorder(
  page: Page,
  target: Locator,
  label: string,
): Promise<void> {
  const borderBox = await target.first().evaluate((el) => {
    const style = window.getComputedStyle(el);
    return {
      borderTopStyle: style.borderTopStyle,
      borderTopWidth: Number.parseFloat(style.borderTopWidth),
    };
  });
  expect(borderBox.borderTopStyle, `${label} borderTopStyle must not be none`).not.toBe('none');
  expect(borderBox.borderTopWidth, `${label} borderTopWidth must be > 0`).toBeGreaterThan(0);

  const measured = await measureElementColors(page, target, {
    fgProp: 'borderTopColor',
    includeSelfBg: false,
  });
  expect(measured, `${label} border measurement`).not.toBeNull();
  expect(measured!.fg.a, `${label} border must be visible (fg.a > 0)`).toBeGreaterThan(0);
  expect(measured!.ratio, `${label} border >= 3.0`).toBeGreaterThanOrEqual(3.0);
}

test.describe('Tier 1–2 Theme, Aparência Popover, Typography & 10-Variant WCAG Contrast', () => {
  test('T1-THM-01: fresh context defaults to oslo light expressive with #fafafa theme-color and low-chroma monochrome primary', async ({
    page,
  }) => {
    const telemetry = await attachTelemetry(page);
    await gotoReady(page, '/');

    const rootAttrs = await page.evaluate(() => {
      const el = document.documentElement;
      const themeColor =
        document.querySelector('meta[name="theme-color"]')?.getAttribute('content') ?? '';
      return {
        lang: el.getAttribute('lang'),
        seed: el.getAttribute('data-seed'),
        mode: el.getAttribute('data-mode'),
        motion: el.getAttribute('data-motion'),
        themeColor,
      };
    });

    expect(rootAttrs.lang).toBe('pt-BR');
    expect(rootAttrs.seed).toBe('oslo');
    expect(rootAttrs.mode).toBe('light');
    expect(rootAttrs.motion).toBe('expressive');
    expect(rootAttrs.themeColor.toLowerCase()).toBe('#fafafa');

    const surface = await resolveRootSurfaceColor(page);
    expect(srgbToHex(surface)).toBe('#fafafa');

    const primary = await resolveCssVarColor(page, '--md-primary');
    const primaryHex = srgbToHex(primary);
    expect(primaryHex).not.toBe('#a93714');
    const chromaSpread =
      Math.max(primary.r, primary.g, primary.b) - Math.min(primary.r, primary.g, primary.b);
    expect(chromaSpread, 'Default oslo primary must be low-chroma neutral').toBeLessThan(0.08);

    await assertZeroRuntimeErrors(telemetry);
  });

  test('T1-THM-02 & T1-THM-03: all 5 seeds × 2 modes update root attrs, --md-surface, --md-primary, theme-color, and dynamic SVG favicon', async ({
    page,
  }) => {
    test.setTimeout(60_000);
    const telemetry = await attachTelemetry(page);
    await gotoReady(page, '/');

    const primaryBySeedLight = new Set<string>();
    const surfaceByMode = new Map<ModeId, Set<string>>([
      ['light', new Set<string>()],
      ['dark', new Set<string>()],
    ]);
    const faviconSvgs = new Set<string>();

    for (const seed of SEEDS) {
      for (const mode of MODES) {
        await selectSeedAndMode(page, seed, mode);

        const surface = await resolveRootSurfaceColor(page);
        const surfaceHex = srgbToHex(surface);
        expect(surfaceHex, `${seed}/${mode} computed --md-surface`).toBe(
          THEME_COLOR_MAP[seed][mode],
        );

        const themeColor =
          (await page.locator('meta[name="theme-color"]').getAttribute('content')) ?? '';
        expect(themeColor.toLowerCase(), `${seed}/${mode} meta theme-color`).toBe(
          THEME_COLOR_MAP[seed][mode],
        );

        const primary = await resolveCssVarColor(page, '--md-primary');
        if (mode === 'light') {
          primaryBySeedLight.add(srgbToHex(primary));
        }
        surfaceByMode.get(mode)?.add(surfaceHex);

        const faviconHref =
          (await page
            .locator('link#yukoFavicon, link[rel="icon"][type="image/svg+xml"]')
            .first()
            .getAttribute('href')) ?? '';
        expect(faviconHref, `${seed}/${mode} favicon must be SVG data URI`).toMatch(
          /^data:image\/svg\+xml/,
        );
        const decodedSvg = decodeSvgDataUri(faviconHref);
        expect(decodedSvg).toContain('<svg');
        expect(decodedSvg).toContain('<path');
        faviconSvgs.add(decodedSvg);
      }
    }

    expect(primaryBySeedLight.size, 'All 5 seeds must produce distinct light primary colors').toBe(5);
    expect(
      faviconSvgs.size,
      'Dynamic favicon SVG must adapt palette across theme combinations',
    ).toBeGreaterThanOrEqual(8);

    await assertZeroRuntimeErrors(telemetry);
  });

  test('T1-THM-04: oceanico + dark + Suaves (calm) updates localStorage and persists across full page reload', async ({
    page,
  }) => {
    const telemetry = await attachTelemetry(page);
    await gotoReady(page, '/');

    const { panel } = await openAppearancePopover(page);
    await panel.getByRole('button', { name: SEED_LABEL_PATTERNS.oceanico }).click();
    await panel.getByRole('button', { name: /escuro/i }).click();
    await panel.getByRole('button', { name: /suaves/i }).click();

    const stored = await page.evaluate((keys) => ({
      seed: window.localStorage.getItem(keys.seed),
      mode: window.localStorage.getItem(keys.mode),
      motion: window.localStorage.getItem(keys.motion),
    }), STORAGE_KEYS);

    expect(stored).toEqual({
      seed: 'oceanico',
      mode: 'dark',
      motion: 'calm',
    });

    await page.reload({ waitUntil: 'load' });
    await expect(page.locator('html')).toHaveAttribute('data-seed', 'oceanico');
    await expect(page.locator('html')).toHaveAttribute('data-mode', 'dark');
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'calm');
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute(
      'content',
      THEME_COLOR_MAP.oceanico.dark,
    );

    await assertZeroRuntimeErrors(telemetry);
  });

  test('T2-THM-01 & T2-THM-02: invalid or empty localStorage resets to defaults, and explicit light storage overrides dark system colorScheme', async ({
    browser,
    page,
  }) => {
    const telemetry = await attachTelemetry(page);
    await seedInvalidThemeStorage(page, { seed: 'neon', mode: 'ultra', motion: 'warp' });
    await gotoReady(page, '/');

    await expect(page.locator('html')).toHaveAttribute('data-seed', 'oslo');
    await expect(page.locator('html')).toHaveAttribute('data-mode', 'light');
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'expressive');
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#fafafa');

    await seedInvalidThemeStorage(page, { seed: '', mode: '', motion: '' });
    await gotoReady(page, '/');
    await expect(page.locator('html')).toHaveAttribute('data-seed', 'oslo');
    await expect(page.locator('html')).toHaveAttribute('data-mode', 'light');
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'expressive');

    await page.emulateMedia({ colorScheme: 'dark' });
    await seedThemeStorage(page, { mode: 'light' });
    await gotoReady(page, '/');
    await expect(page.locator('html')).toHaveAttribute('data-mode', 'light');
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#fafafa');

    await assertZeroRuntimeErrors(telemetry);

    // Test genuinely empty localStorage under prefers-color-scheme: dark in a fresh context with zero addInitScript
    const darkContext = await browser.newContext({
      locale: 'pt-BR',
      timezoneId: 'America/Sao_Paulo',
      colorScheme: 'dark',
    });
    try {
      const darkPage = await darkContext.newPage();
      const darkConsoleErrors: string[] = [];
      const darkPageErrors: string[] = [];
      darkPage.on('console', (msg) => {
        if (msg.type() === 'error') {
          darkConsoleErrors.push(msg.text());
        }
      });
      darkPage.on('pageerror', (err) => {
        darkPageErrors.push(err.message || String(err));
      });

      await gotoReady(darkPage, '/');

      const emptyStorage = await darkPage.evaluate((keys) => ({
        seed: window.localStorage.getItem(keys.seed),
        mode: window.localStorage.getItem(keys.mode),
        motion: window.localStorage.getItem(keys.motion),
      }), STORAGE_KEYS);
      expect(emptyStorage).toEqual({ seed: null, mode: null, motion: null });

      const darkEmulatedSeed = (await darkPage.locator('html').getAttribute('data-seed')) as SeedId;
      const darkEmulatedMode = (await darkPage.locator('html').getAttribute('data-mode')) as ModeId;
      expect(SEEDS).toContain(darkEmulatedSeed);
      expect(darkEmulatedMode).toBe('dark');

      const surface = await resolveRootSurfaceColor(darkPage);
      const metaTheme =
        (await darkPage.locator('meta[name="theme-color"]').getAttribute('content')) ?? '';
      expect(srgbToHex(surface)).toBe(metaTheme.toLowerCase());
      expect(THEME_COLOR_MAP[darkEmulatedSeed].dark).toBe(metaTheme.toLowerCase());

      await darkPage.reload({ waitUntil: 'load' });

      const emptyStorageAfterReload = await darkPage.evaluate((keys) => ({
        seed: window.localStorage.getItem(keys.seed),
        mode: window.localStorage.getItem(keys.mode),
        motion: window.localStorage.getItem(keys.motion),
      }), STORAGE_KEYS);
      expect(emptyStorageAfterReload).toEqual({ seed: null, mode: null, motion: null });

      await expect(darkPage.locator('html')).toHaveAttribute('data-mode', 'dark');
      const reloadedSeed = (await darkPage.locator('html').getAttribute('data-seed')) as SeedId;
      expect(SEEDS).toContain(reloadedSeed);

      const reloadedSurface = await resolveRootSurfaceColor(darkPage);
      const reloadedMetaTheme =
        (await darkPage.locator('meta[name="theme-color"]').getAttribute('content')) ?? '';
      expect(srgbToHex(reloadedSurface)).toBe(reloadedMetaTheme.toLowerCase());
      expect(THEME_COLOR_MAP[reloadedSeed].dark).toBe(reloadedMetaTheme.toLowerCase());

      expect(darkConsoleErrors).toEqual([]);
      expect(darkPageErrors).toEqual([]);
    } finally {
      await darkContext.close();
    }
  });

  test('T1-SHL-03 & T2-SHL-01: Aparência popover sizes, options, zero Mola across all routes, Escape focus return & outside click close', async ({
    page,
  }) => {
    const telemetry = await attachTelemetry(page);
    await gotoReady(page, '/');

    const trigger = page.getByRole('button', { name: /apar[êe]ncia/i });
    const triggerBox = await trigger.boundingBox();
    expect(triggerBox).not.toBeNull();
    expect(triggerBox?.width).toBeGreaterThanOrEqual(40);
    expect(triggerBox?.height).toBeGreaterThanOrEqual(40);
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');

    await trigger.focus();
    await page.keyboard.press('Enter');
    const { panel } = await openAppearancePopover(page);

    for (const seed of SEEDS) {
      const btn = panel.getByRole('button', { name: SEED_LABEL_PATTERNS[seed] });
      await expect(btn).toBeVisible();
      const box = await btn.boundingBox();
      expect(box?.height, `Seed button ${seed} height >= 40`).toBeGreaterThanOrEqual(40);
    }

    for (const labelPattern of [/claro/i, /escuro/i, /expressivas/i, /suaves/i]) {
      const btn = panel.getByRole('button', { name: labelPattern });
      await expect(btn).toBeVisible();
      const box = await btn.boundingBox();
      expect(box?.height, `Popover control ${labelPattern} height >= 40`).toBeGreaterThanOrEqual(40);
    }

    expect(await panel.innerText()).not.toMatch(/\bmola\b/i);

    await panel.getByRole('button', { name: SEED_LABEL_PATTERNS.terracota }).click();
    await page.keyboard.press('Escape');
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await expect(panel).toBeHidden();
    const isTriggerFocused = await trigger.evaluate((el) => document.activeElement === el);
    expect(isTriggerFocused, 'Escape must restore focus to Aparência trigger').toBe(true);

    await trigger.click();
    await expect(panel).toBeVisible();
    await page.locator('h1').click();
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await expect(panel).toBeHidden();

    for (const route of CANONICAL_ROUTES) {
      await gotoReady(page, route);
      const text = await page.evaluate(() => document.body.innerText);
      expect(text, `Route ${route} must not render "Mola"`).not.toMatch(/\bmola\b/i);
    }

    await assertZeroRuntimeErrors(telemetry);
  });

  test('T1-SHL-06: self-hosted Fraunces, DM Sans, and JetBrains Mono fonts load cleanly with transparent italic .accent-word', async ({
    page,
  }) => {
    const telemetry = await attachTelemetry(page);

    for (const route of CANONICAL_ROUTES) {
      await gotoReady(page, route);

      const fontAudit = await page.evaluate(() => {
        const rootStyle = window.getComputedStyle(document.documentElement);
        const displayVar = rootStyle.getPropertyValue('--font-display');
        const bodyVar = rootStyle.getPropertyValue('--font-body');
        const monoVar = rootStyle.getPropertyValue('--font-mono');

        const loadedFamilies = Array.from(document.fonts)
          .filter((font) => font.status === 'loaded')
          .map((font) => font.family.replace(/['"]/g, ''));

        const h1 = document.querySelector('h1');
        const h2 = document.querySelector('main h2');
        const bodyFont = window.getComputedStyle(document.body).fontFamily;
        const h1Font = h1 ? window.getComputedStyle(h1).fontFamily : '';
        const h2Font = h2 ? window.getComputedStyle(h2).fontFamily : '';
        const navFont = window.getComputedStyle(
          document.querySelector('header nav a') ?? document.body,
        ).fontFamily;
        const cardH3 = document.querySelector('main h3');
        const cardH3Font = cardH3 ? window.getComputedStyle(cardH3).fontFamily : '';
        const footerWordmark = document.querySelector('.footer-wordmark');
        const wordmarkFont = footerWordmark
          ? window.getComputedStyle(footerWordmark).fontFamily
          : '';
        const codePreFonts = Array.from(document.querySelectorAll('code, pre')).map(
          (el) => window.getComputedStyle(el).fontFamily,
        );
        const monoElementCount = Array.from(document.querySelectorAll('body *')).filter((el) => {
          const text = (el.textContent ?? '').trim();
          if (!text) return false;
          return /jetbrains\s*mono/i.test(window.getComputedStyle(el).fontFamily);
        }).length;

        const accent = document.querySelector('h1 .accent-word');
        const accentStyle = accent ? window.getComputedStyle(accent) : null;

        return {
          displayVar,
          bodyVar,
          monoVar,
          loadedFamilies,
          h1Font,
          h2Font,
          wordmarkFont,
          bodyFont,
          navFont,
          cardH3Font,
          codePreFonts,
          monoElementCount,
          hasAccentWord: Boolean(accent),
          accentFontStyle: accentStyle?.fontStyle ?? '',
          accentBg: accentStyle?.backgroundColor ?? '',
          bodyText: document.body.innerText,
        };
      });

      expect(fontAudit.displayVar).toMatch(/fraunces/i);
      expect(fontAudit.bodyVar).toMatch(/dm sans/i);
      expect(fontAudit.monoVar).toMatch(/jetbrains mono/i);

      expect(fontAudit.loadedFamilies.some((f) => /fraunces/i.test(f))).toBe(true);
      expect(fontAudit.loadedFamilies.some((f) => /dm sans/i.test(f))).toBe(true);
      expect(
        fontAudit.loadedFamilies.some((f) => /jetbrains\s*mono/i.test(f)),
        `${route} JetBrains Mono must be loaded in document.fonts`,
      ).toBe(true);
      expect(
        fontAudit.monoElementCount,
        `${route} must apply JetBrains Mono to mono badges/kickers/code`,
      ).toBeGreaterThan(0);
      for (const codeFont of fontAudit.codePreFonts) {
        expect(codeFont, `${route} <code>/<pre> computed fontFamily`).toMatch(/jetbrains\s*mono/i);
      }

      expect(fontAudit.h1Font).toMatch(/fraunces/i);
      if (fontAudit.h2Font) {
        expect(fontAudit.h2Font).toMatch(/fraunces/i);
      }
      if (route === '/' && fontAudit.wordmarkFont) {
        expect(fontAudit.wordmarkFont).toMatch(/fraunces/i);
      }
      expect(fontAudit.bodyFont).toMatch(/dm sans/i);
      expect(fontAudit.navFont).toMatch(/dm sans/i);
      if (fontAudit.cardH3Font) {
        expect(fontAudit.cardH3Font).toMatch(/dm sans/i);
      }

      if (route === '/') {
        expect(fontAudit.hasAccentWord, 'Home <h1> must include .accent-word').toBe(true);
      }
      if (fontAudit.hasAccentWord) {
        expect(fontAudit.accentFontStyle, `${route} .accent-word must be italic`).toBe('italic');
        expect(
          fontAudit.accentBg,
          `${route} .accent-word must have transparent background (no pill box)`,
        ).toBe('rgba(0, 0, 0, 0)');
      }

      expect(fontAudit.bodyText).toMatch(/[ãçêóúà]/i);
    }

    await assertZeroRuntimeErrors(telemetry);
  });

  test('T2-A11Y-03 & T2-A11Y-04: all 10 theme variants pass WCAG 1.4.3 text contrast (>=4.5:1) and WCAG 1.4.11 UI border/track contrast (>=3.0:1)', async ({
    page,
  }) => {
    test.setTimeout(90_000);
    const telemetry = await attachTelemetry(page);
    await gotoReady(page, '/');
    await page.locator('#simulador').scrollIntoViewIfNeeded();

    for (const seed of SEEDS) {
      for (const mode of MODES) {
        await selectSeedAndMode(page, seed, mode);
        // Close popover so it does not cover simulator measurements
        await page.keyboard.press('Escape');

        const surface = await resolveCssVarColor(page, '--md-surface');
        const containerLow = await resolveCssVarColor(page, '--md-surface-container-low');
        const containerLowest = await resolveCssVarColor(page, '--md-surface-container-lowest');
        const onSurface = await resolveCssVarColor(page, '--md-on-surface');
        const onSurfaceVariant = await resolveCssVarColor(page, '--md-on-surface-variant');
        const primary = await resolveCssVarColor(page, '--md-primary');
        const onPrimary = await resolveCssVarColor(page, '--md-on-primary');
        const outlineUi = await resolveCssVarColor(page, '--md-outline-ui');

        expect(
          contrastRatio(onSurface, surface),
          `${seed}/${mode} on-surface vs surface >= 4.5`,
        ).toBeGreaterThanOrEqual(4.5);
        expect(
          contrastRatio(onSurfaceVariant, surface),
          `${seed}/${mode} on-surface-variant vs surface >= 4.5`,
        ).toBeGreaterThanOrEqual(4.5);
        expect(
          contrastRatio(onSurface, containerLow),
          `${seed}/${mode} on-surface vs container-low >= 4.5`,
        ).toBeGreaterThanOrEqual(4.5);
        expect(
          contrastRatio(onPrimary, primary),
          `${seed}/${mode} on-primary vs primary >= 4.5`,
        ).toBeGreaterThanOrEqual(4.5);

        expect(
          contrastRatio(outlineUi, containerLow),
          `${seed}/${mode} --md-outline-ui vs container-low >= 3.0`,
        ).toBeGreaterThanOrEqual(3.0);
        expect(
          contrastRatio(outlineUi, containerLowest),
          `${seed}/${mode} --md-outline-ui vs container-lowest >= 3.0`,
        ).toBeGreaterThanOrEqual(3.0);

        const unselectedChip = page.locator('#simulador button[aria-pressed="false"]').first();
        await expect(unselectedChip, `${seed}/${mode} expected unselected simulator chip`).toBeVisible();
        await assertVisibleTopBorder(page, unselectedChip, `${seed}/${mode} live simulator chip`);

        const simInput = page.locator('#simulador input, #simulador textarea').first();
        await expect(simInput, `${seed}/${mode} expected simulator input/textarea`).toBeVisible();
        await assertVisibleTopBorder(page, simInput, `${seed}/${mode} live simulator input`);

        const solutionCard = page
          .locator('#simulador .sim-solution-card[aria-pressed="false"], #simulador .sim-solution-card')
          .first();
        await expect(solutionCard, `${seed}/${mode} expected .sim-solution-card`).toBeVisible();
        await assertVisibleTopBorder(page, solutionCard, `${seed}/${mode} .sim-solution-card`);

        const trackRatio = await measureSimulatorTrackContrast(page);
        expect(
          trackRatio,
          `${seed}/${mode} complexity meter track contrast >= 3.0 (WCAG 1.4.11)`,
        ).toBeGreaterThanOrEqual(3.0);
        expect(
          trackRatio,
          `${seed}/${mode} complexity meter track contrast >= 3.3 (above 2.27 baseline)`,
        ).toBeGreaterThanOrEqual(3.3);
      }
    }

    await gotoReady(page, '/manual/#glossario');
    const searchInput = page.locator('#glossario').getByRole('searchbox');
    await searchInput.scrollIntoViewIfNeeded();
    for (const mode of MODES) {
      await selectSeedAndMode(page, 'oslo', mode);
      await page.keyboard.press('Escape');
      await assertVisibleTopBorder(page, searchInput, `oslo/${mode} glossary search input`);
    }

    await assertZeroRuntimeErrors(telemetry);
  });

  test('T5-THM-STORAGE-01: storage-disabled (SecurityError) theme toggle, aria-pressed sync, and ClientRouter swap preservation', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      const throwBlocked = (): never => {
        throw new DOMException('Blocked', 'SecurityError');
      };
      Storage.prototype.getItem = throwBlocked;
      Storage.prototype.setItem = throwBlocked;
      Storage.prototype.removeItem = throwBlocked;
      Storage.prototype.clear = throwBlocked;
      Storage.prototype.key = throwBlocked;
    });

    const telemetry = await attachTelemetry(page);
    await gotoReady(page, '/');

    await expect(page.locator('html')).toHaveAttribute('data-seed', 'oslo');
    await expect(page.locator('html')).toHaveAttribute('data-mode', 'light');
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'expressive');

    const { panel } = await openAppearancePopover(page);

    const darkBtn = panel.locator('#modeDarkBtn');
    const lightBtn = panel.locator('#modeLightBtn');
    await darkBtn.click();
    await expect(page.locator('html')).toHaveAttribute('data-mode', 'dark');
    await expect(darkBtn).toHaveAttribute('aria-pressed', 'true');
    await expect(lightBtn).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute(
      'content',
      THEME_COLOR_MAP.oslo.dark,
    );

    await panel.locator('button[data-seed="terracota"]').click();
    await expect(page.locator('html')).toHaveAttribute('data-seed', 'terracota');
    await expect(page.locator('html')).toHaveAttribute('data-mode', 'dark');
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute(
      'content',
      THEME_COLOR_MAP.terracota.dark,
    );

    const calmBtn = panel.locator('#motionCalmBtn');
    await calmBtn.click();
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'calm');
    await expect(calmBtn).toHaveAttribute('aria-pressed', 'true');

    await page.keyboard.press('Escape');
    await page.locator('header nav').getByRole('link', { name: 'Como funciona' }).click();
    await expect(page).toHaveURL(/\/ciclo\/$/);

    await expect(page.locator('html')).toHaveAttribute('data-seed', 'terracota');
    await expect(page.locator('html')).toHaveAttribute('data-mode', 'dark');
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'calm');
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute(
      'content',
      THEME_COLOR_MAP.terracota.dark,
    );

    await assertZeroRuntimeErrors(telemetry);
  });
});
