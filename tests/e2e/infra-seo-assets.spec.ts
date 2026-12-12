import { readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import {
  CANONICAL_ROUTES,
  DISCORD_INVITE_URL,
  FORBIDDEN_LEGACY_ASSETS,
  GITHUB_REPO_URL,
  REQUIRED_HEAD_ASSETS,
  SITE_ORIGIN,
} from './helpers/constants';
import { assertDistReady, collectAllDistFiles, getRepoRootDir } from './helpers/dist-crawler';
import { assertZeroRuntimeErrors, attachTelemetry, gotoReady } from './helpers/telemetry';

function parsePngDimensions(buffer: Buffer): { width: number; height: number } {
  const isPngSignature =
    buffer.length >= 24 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47;
  expect(isPngSignature, 'Asset is not a valid PNG binary').toBe(true);
  return {
    width: buffer.readUInt32BE(16),
    height: buffer.readUInt32BE(20),
  };
}

function collectJsonLdNodes(parsed: unknown): Array<Record<string, unknown>> {
  const nodes: Array<Record<string, unknown>> = [];
  const visit = (item: unknown): void => {
    if (Array.isArray(item)) {
      for (const child of item) {
        visit(child);
      }
      return;
    }
    if (item !== null && typeof item === 'object') {
      const record = item as Record<string, unknown>;
      if (typeof record['@type'] === 'string' || Array.isArray(record['@type'])) {
        nodes.push(record);
      }
      if (Array.isArray(record['@graph'])) {
        visit(record['@graph']);
      }
    }
  };
  visit(parsed);
  return nodes;
}

test.describe('Tier 1–2 Infrastructure, SEO, Assets & Hydration', () => {
  test('T1-SEO-01: all 5 canonical routes serve HTTP 200 with canonical, og:url, sitemap, single h1, and zero pillar.topics remnants', async ({
    page,
  }) => {
    const telemetry = await attachTelemetry(page);

    for (const route of CANONICAL_ROUTES) {
      await gotoReady(page, route);

      const expectedUrl = `${SITE_ORIGIN}${route}`;
      const headData = await page.evaluate(() => {
        const htmlEl = document.documentElement;
        const canonical = document.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? '';
        const ogUrl = document.querySelector('meta[property="og:url"]')?.getAttribute('content') ?? '';
        const sitemap = document.querySelector('link[rel="sitemap"]')?.getAttribute('href') ?? '';
        const h1Count = document.querySelectorAll('h1').length;
        const legacyTopicsCount = document.querySelectorAll('.feature-topics').length;
        return {
          lang: htmlEl.getAttribute('lang'),
          canonical,
          ogUrl,
          sitemap,
          h1Count,
          legacyTopicsCount,
          bodyText: document.body.innerText,
        };
      });

      expect(headData.lang, `Route ${route} lang attribute`).toBe('pt-BR');
      expect(headData.h1Count, `Route ${route} should have exactly 1 <h1>`).toBe(1);
      expect(headData.canonical, `Route ${route} canonical`).toBe(expectedUrl);
      expect(headData.ogUrl, `Route ${route} og:url`).toBe(expectedUrl);
      expect(headData.sitemap, `Route ${route} sitemap link`).toBe('/sitemap-index.xml');
      expect(headData.legacyTopicsCount, `Route ${route} must not render .feature-topics`).toBe(0);
      expect(headData.bodyText).not.toMatch(/pillar\.topics/i);
    }

    await assertZeroRuntimeErrors(telemetry);
  });

  test('T1-SEO-02 & T2-SEO-01: unmatched trailing-slash routes serve custom PT-BR 404 with noindex, omitted canonical/og:url, and recovery to /', async ({
    page,
  }) => {
    const telemetry = await attachTelemetry(page);
    const notFoundPaths = ['/rota-inexistente-404/', '/nao-existe/', '/a/b/c/'] as const;

    for (const path of notFoundPaths) {
      await gotoReady(page, path, { expectedStatus: 404 });

      const metaState = await page.evaluate(() => {
        const charsetMeta =
          document.querySelector('meta[charset]')?.getAttribute('charset')?.toLowerCase() ?? '';
        const robots =
          document.querySelector('meta[name="robots"]')?.getAttribute('content') ?? '';
        const canonicalCount = document.querySelectorAll('link[rel="canonical"]').length;
        const ogUrlCount = document.querySelectorAll('meta[property="og:url"]').length;
        const mainId = document.querySelector('main')?.getAttribute('id') ?? '';
        const h1Count = document.querySelectorAll('h1').length;
        const bodyText = document.body.innerText;
        return { charsetMeta, robots, canonicalCount, ogUrlCount, mainId, h1Count, bodyText };
      });

      expect(metaState.charsetMeta, `${path} <meta charset>`).toBe('utf-8');
      expect(metaState.robots.toLowerCase(), `${path} robots meta`).toContain('noindex');
      expect(metaState.robots.toLowerCase(), `${path} robots meta`).toContain('nofollow');
      expect(metaState.canonicalCount, `${path} must omit canonical`).toBe(0);
      expect(metaState.ogUrlCount, `${path} must omit og:url`).toBe(0);
      expect(metaState.mainId, `${path} <main id>`).toBe('conteudo');
      expect(metaState.h1Count, `${path} single <h1>`).toBe(1);
      expect(metaState.bodyText).not.toMatch(/Ã¡|Ã£|Ã§|Ã©/);
    }

    const slashlessRes = await page.request.get('/nao-existe');
    expect(slashlessRes.status(), 'Slashless unmatched route returns HTTP 404 in preview').toBe(404);

    await gotoReady(page, '/rota-inexistente-404/', { expectedStatus: 404 });
    const homeRecoveryLink = page.locator('main#conteudo a[href="/"]').first();
    await expect(homeRecoveryLink).toBeVisible();
    await homeRecoveryLink.click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator('h1')).toBeVisible();

    await assertZeroRuntimeErrors(telemetry, {
      allow404Urls: notFoundPaths,
      allowExpected404ConsoleError: true,
    });
  });

  test('T1-SEO-03: /robots.txt and /sitemap-index.xml expose production origin, all 5 canonical routes, and exclude 404/localhost', async ({
    page,
  }) => {
    const robotsRes = await page.request.get('/robots.txt');
    expect(robotsRes.status()).toBe(200);
    expect(robotsRes.headers()['content-type'] ?? '').toContain('text/plain');
    const robotsBody = await robotsRes.text();
    expect(robotsBody).toMatch(/User-agent:\s*\*/i);
    expect(robotsBody).toMatch(/Allow:\s*\//i);
    expect(robotsBody).toContain(`Sitemap: ${SITE_ORIGIN}/sitemap-index.xml`);
    expect(robotsBody).not.toMatch(/localhost|127\.0\.0\.1/i);

    const indexRes = await page.request.get('/sitemap-index.xml');
    expect(indexRes.status()).toBe(200);
    const indexXml = await indexRes.text();
    expect(indexXml).toContain('<sitemapindex');

    const childLocMatches = Array.from(indexXml.matchAll(/<loc>(.*?)<\/loc>/gi)).map(
      (match) => match[1].trim(),
    );
    expect(childLocMatches.length).toBeGreaterThanOrEqual(1);
    for (const loc of childLocMatches) {
      expect(loc).toMatch(new RegExp(`^${SITE_ORIGIN.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}/`));
    }

    const firstChildPath = new URL(childLocMatches[0]).pathname;
    const childRes = await page.request.get(firstChildPath);
    expect(childRes.status()).toBe(200);
    const childXml = await childRes.text();
    expect(childXml).toContain('<urlset');
    expect(childXml).not.toMatch(/localhost|127\.0\.0\.1|\/404/i);

    for (const route of CANONICAL_ROUTES) {
      expect(childXml, `Sitemap must list canonical route ${route}`).toContain(
        `<loc>${SITE_ORIGIN}${route}</loc>`,
      );
    }
  });

  test('T1-SEO-04: head titles and meta descriptions satisfy character limits, §1.3, P11 NYX/Expliance scoping, and zero working-title leaks', async ({
    page,
  }) => {
    const telemetry = await attachTelemetry(page);

    for (const route of CANONICAL_ROUTES) {
      await gotoReady(page, route);
      const head = await page.evaluate(() => {
        const title = document.title;
        const description =
          document.querySelector('meta[name="description"]')?.getAttribute('content') ?? '';
        const heroLead =
          (
            document.querySelector('.hero-lead') ??
            document.querySelector('main#conteudo > section:first-of-type p')
          )?.textContent ?? '';
        return { title, description, heroLead };
      });

      expect(head.title.length, `${route} title non-empty`).toBeGreaterThan(0);
      expect(head.title, `${route} title must omit working name Cadência`).not.toMatch(/cad[êe]ncia/i);
      expect(head.description, `${route} description must omit Cadência`).not.toMatch(/cad[êe]ncia/i);

      if (route === '/') {
        expect(head.description.length).toBeGreaterThan(0);
        expect(head.description.length).toBeLessThanOrEqual(160);
        expect(head.description).toMatch(/implanta[çc][ãa]o gradual/i);
        expect(head.description).toMatch(/2\+/);
        expect(head.description).toMatch(/reposit[óo]rio/i);
        expect(head.description).toMatch(/lgpd/i);
      } else if (route === '/extensoes/') {
        expect(head.description.length).toBeGreaterThan(0);
        expect(head.description.length).toBeLessThanOrEqual(155);
        expect(head.title).not.toMatch(/\b(nyx|expliance)\b/i);
        expect(head.description).not.toMatch(/\b(nyx|expliance)\b/i);
        expect(head.heroLead).not.toMatch(/\b(nyx|expliance)\b/i);
      } else {
        expect(head.description.length).toBeGreaterThan(0);
        expect(head.description.length).toBeLessThanOrEqual(160);
      }
    }

    await assertZeroRuntimeErrors(telemetry);
  });

  test('T1-SEO-05: Oslo brand icons, OG metadata, PNG dimensions, /_astro/* bundle integrity, and legacy JPEG/PNG deletion', async ({
    page,
  }) => {
    const telemetry = await attachTelemetry(page);
    const discoveredAstroAssets = new Set<string>();

    for (const route of CANONICAL_ROUTES) {
      await gotoReady(page, route);
      const headAssets = await page.evaluate(() => {
        const ico = document.querySelector('link[rel="icon"][href$="/favicon.ico"]')?.getAttribute('href') ?? '';
        const svgIcon =
          document.querySelector('link[rel="icon"][type="image/svg+xml"]')?.getAttribute('href') ?? '';
        const appleTouch =
          document.querySelector('link[rel="apple-touch-icon"]')?.getAttribute('href') ?? '';
        const appleSizes =
          document.querySelector('link[rel="apple-touch-icon"]')?.getAttribute('sizes') ?? '';
        const ogImage = document.querySelector('meta[property="og:image"]')?.getAttribute('content') ?? '';
        const ogSecure =
          document.querySelector('meta[property="og:image:secure_url"]')?.getAttribute('content') ?? '';
        const ogWidth =
          document.querySelector('meta[property="og:image:width"]')?.getAttribute('content') ?? '';
        const ogHeight =
          document.querySelector('meta[property="og:image:height"]')?.getAttribute('content') ?? '';
        const ogAlt =
          document.querySelector('meta[property="og:image:alt"]')?.getAttribute('content') ?? '';
        const twitterCard =
          document.querySelector('meta[name="twitter:card"]')?.getAttribute('content') ?? '';

        const astroUrls: string[] = [];
        for (const el of document.querySelectorAll('script[src], link[href]')) {
          const val = el.getAttribute('src') ?? el.getAttribute('href') ?? '';
          if (val.startsWith('/_astro/')) {
            astroUrls.push(val);
          }
        }

        return {
          ico,
          svgIcon,
          appleTouch,
          appleSizes,
          ogImage,
          ogSecure,
          ogWidth,
          ogHeight,
          ogAlt,
          twitterCard,
          astroUrls,
        };
      });

      expect(headAssets.ico).toBe('/favicon.ico');
      expect(headAssets.svgIcon).toMatch(/^data:image\/svg\+xml|\/assets\/favicon\.svg$/);
      expect(headAssets.appleTouch).toBe('/assets/apple-touch-icon.png');
      expect(headAssets.appleSizes).toBe('180x180');
      expect(headAssets.ogImage).toBe(`${SITE_ORIGIN}/assets/og-yuko-v2.png`);
      expect(headAssets.ogSecure).toBe(`${SITE_ORIGIN}/assets/og-yuko-v2.png`);
      expect(headAssets.ogWidth).toBe('1200');
      expect(headAssets.ogHeight).toBe('630');
      expect(headAssets.ogAlt.trim().length).toBeGreaterThan(10);
      expect(headAssets.twitterCard).toBe('summary_large_image');

      for (const astroUrl of headAssets.astroUrls) {
        discoveredAstroAssets.add(astroUrl);
      }
    }

    for (const assetPath of REQUIRED_HEAD_ASSETS) {
      const res = await page.request.get(assetPath);
      expect(res.status(), `Required asset ${assetPath}`).toBe(200);
      const bytes = await res.body();
      expect(bytes.byteLength, `Non-empty bytes for ${assetPath}`).toBeGreaterThan(0);

      if (assetPath === '/assets/og-yuko-v2.png') {
        expect(parsePngDimensions(bytes)).toEqual({ width: 1200, height: 630 });
      } else if (assetPath === '/assets/apple-touch-icon.png') {
        expect(parsePngDimensions(bytes)).toEqual({ width: 180, height: 180 });
      }
    }

    for (const deletedPath of FORBIDDEN_LEGACY_ASSETS) {
      const res = await page.request.get(deletedPath);
      expect(res.status(), `Deleted legacy asset ${deletedPath} must return 404`).toBe(404);
    }

    expect(discoveredAstroAssets.size).toBeGreaterThan(0);
    for (const astroUrl of discoveredAstroAssets) {
      const res = await page.request.get(astroUrl);
      expect(res.status(), `Asset ${astroUrl}`).toBe(200);
      const body = await res.body();
      expect(body.byteLength, `Non-empty ${astroUrl}`).toBeGreaterThan(0);
    }

    await assertZeroRuntimeErrors(telemetry);
  });

  test('T1-SEO-06: JSON-LD emits grounded Organization + WebSite schemas without fabricated contact data', async ({
    page,
  }) => {
    const telemetry = await attachTelemetry(page);

    for (const route of CANONICAL_ROUTES) {
      await gotoReady(page, route);
      const rawScripts = await page.evaluate(() =>
        Array.from(document.querySelectorAll('script[type="application/ld+json"]')).map(
          (el) => el.textContent ?? '',
        ),
      );
      expect(rawScripts.length, `Route ${route} should emit JSON-LD`).toBeGreaterThanOrEqual(1);

      const allNodes: Array<Record<string, unknown>> = [];
      for (const raw of rawScripts) {
        expect(raw).not.toMatch(/"(?:email|telephone|address|streetAddress|priceRange)"|wa\.me|mailto:|tel:/i);
        const parsed: unknown = JSON.parse(raw);
        allNodes.push(...collectJsonLdNodes(parsed));
      }

      const orgNode = allNodes.find((node) => node['@type'] === 'Organization');
      const siteNode = allNodes.find((node) => node['@type'] === 'WebSite');

      expect(orgNode, `Route ${route} missing Organization JSON-LD`).toBeDefined();
      expect(siteNode, `Route ${route} missing WebSite JSON-LD`).toBeDefined();

      expect(orgNode?.name).toBe('Yuko');
      expect([SITE_ORIGIN, `${SITE_ORIGIN}/`]).toContain(orgNode?.url);
      const sameAs = Array.isArray(orgNode?.sameAs) ? orgNode.sameAs.map(String) : [];
      expect(sameAs).toContain(GITHUB_REPO_URL);
      expect(sameAs).toContain(DISCORD_INVITE_URL);

      expect(siteNode?.name).toBe('Yuko');
      expect([SITE_ORIGIN, `${SITE_ORIGIN}/`]).toContain(siteNode?.url);
      expect(siteNode?.inLanguage).toBe('pt-BR');

      const faqNode = allNodes.find((node) => node['@type'] === 'FAQPage');
      if (route === '/') {
        expect(faqNode, 'Home route / must emit FAQPage JSON-LD').toBeDefined();
        const mainEntity = Array.isArray(faqNode?.mainEntity)
          ? (faqNode.mainEntity as Array<Record<string, unknown>>)
          : [];
        expect(mainEntity.length).toBe(7);
        for (const q of mainEntity) {
          expect(q['@type']).toBe('Question');
          expect(String(q.name ?? '').trim().length).toBeGreaterThan(5);
          const ans = q.acceptedAnswer as Record<string, unknown> | undefined;
          expect(ans?.['@type']).toBe('Answer');
          expect(String(ans?.text ?? '').trim().length).toBeGreaterThan(15);
        }
      }
    }

    await assertZeroRuntimeErrors(telemetry);
  });

  test('T1-SEO-07: root vercel.json enforces cleanUrls, trailingSlash, immutable /_astro/* cache, and self-hosted CSP', async () => {
    const vercelRaw = await readFile(join(getRepoRootDir(), 'vercel.json'), 'utf8');
    const config = JSON.parse(vercelRaw) as {
      cleanUrls?: boolean;
      trailingSlash?: boolean;
      headers?: Array<{
        source?: string;
        headers?: Array<{ key?: string; value?: string }>;
      }>;
    };

    expect(config.cleanUrls).toBe(true);
    expect(config.trailingSlash).toBe(true);
    const rules = config.headers ?? [];

    const headerValue = (source: string, key: string): string => {
      const rule = rules.find((r) => r.source === source);
      expect(rule, `Missing vercel.json header rule for ${source}`).toBeDefined();
      const entry = rule?.headers?.find((h) => h.key?.toLowerCase() === key.toLowerCase());
      expect(entry, `Missing header ${key} on ${source}`).toBeDefined();
      return entry?.value ?? '';
    };

    const astroCache = headerValue('/_astro/(.*)', 'Cache-Control');
    expect(astroCache).toContain('public');
    expect(astroCache).toContain('max-age=31536000');
    expect(astroCache).toContain('immutable');

    const assetsCache = headerValue('/assets/(.*)', 'Cache-Control');
    expect(assetsCache).toContain('public');
    expect(assetsCache).toContain('max-age=');

    expect(headerValue('/(.*)', 'X-Content-Type-Options')).toBe('nosniff');
    expect(headerValue('/(.*)', 'X-Frame-Options')).toBe('DENY');
    expect(headerValue('/(.*)', 'Referrer-Policy')).toBe('strict-origin-when-cross-origin');

    const permissionsPolicy = headerValue('/(.*)', 'Permissions-Policy');
    expect(permissionsPolicy).toContain('camera=()');
    expect(permissionsPolicy).toContain('microphone=()');
    expect(permissionsPolicy).toContain('geolocation=()');

    const csp = headerValue('/(.*)', 'Content-Security-Policy');
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("font-src 'self'");
    expect(csp).toContain("style-src 'self' 'unsafe-inline'");
    expect(csp).toContain("img-src 'self' data:");
    expect(csp).not.toMatch(/fonts\.googleapis\.com|fonts\.gstatic\.com/i);
  });

  test('T1-SSR-01 & T1-HYD-01: SSR renders complete sections without JS, and client:visible islands hydrate cleanly on anchor navigation', async ({
    browser,
    page,
  }) => {
    const noJsContext = await browser.newContext({
      javaScriptEnabled: false,
      locale: 'pt-BR',
      timezoneId: 'America/Sao_Paulo',
    });

    try {
      const noJsPage = await noJsContext.newPage();
      await noJsPage.goto('/', { waitUntil: 'load' });
      await expect(noJsPage.locator('h1')).toBeVisible();
      await expect(noJsPage.locator('#atuacao')).not.toBeEmpty();
      await expect(noJsPage.locator('#continuidade')).not.toBeEmpty();
      await expect(noJsPage.locator('#pilares')).not.toBeEmpty();
      await expect(noJsPage.locator('#simulador')).not.toBeEmpty();

      const firstFaq = noJsPage.locator('#duvidas details').first();
      await expect(firstFaq).toBeVisible();
      const wasOpen = await firstFaq.evaluate((el) => (el as HTMLDetailsElement).open);
      await firstFaq.locator('summary').click();
      const nowOpen = await firstFaq.evaluate((el) => (el as HTMLDetailsElement).open);
      expect(nowOpen).toBe(!wasOpen);

      await noJsPage.goto('/manual/', { waitUntil: 'load' });
      await expect(noJsPage.locator('#quadro dl')).toBeVisible();
      await expect(noJsPage.locator('#glossario')).not.toBeEmpty();
    } finally {
      await noJsContext.close();
    }

    const telemetry = await attachTelemetry(page);
    await gotoReady(page, '/');
    const preScrollText = await page.evaluate(() => ({
      scrollY: window.scrollY,
      continuidadeLen: document.querySelector('#continuidade')?.textContent?.trim().length ?? 0,
      pilaresLen: document.querySelector('#pilares')?.textContent?.trim().length ?? 0,
      simuladorLen: document.querySelector('#simulador')?.textContent?.trim().length ?? 0,
    }));
    expect(preScrollText.scrollY).toBe(0);
    expect(preScrollText.continuidadeLen).toBeGreaterThan(20);
    expect(preScrollText.pilaresLen).toBeGreaterThan(20);
    expect(preScrollText.simuladorLen).toBeGreaterThan(20);

    await gotoReady(page, '/ciclo/');
    await gotoReady(page, '/#simulador');
    const devTab = page.locator('#simulador').getByRole('tab', { name: /desenvolvedor/i });
    await expect(async () => {
      await devTab.click();
      await expect(devTab).toHaveAttribute('aria-selected', 'true', { timeout: 350 });
    }).toPass({ timeout: 10_000 });

    await gotoReady(page, '/manual/#glossario');
    const glossarySearch = page.locator('#glossario').getByRole('searchbox');
    const liveStatus = page.locator('#glossario [aria-live="polite"]').first();
    const initialCountText = (await liveStatus.textContent()) ?? '';
    await expect(async () => {
      await glossarySearch.fill('');
      await glossarySearch.fill('LGPD');
      await expect(liveStatus).not.toHaveText(initialCountText, { timeout: 350 });
    }).toPass({ timeout: 10_000 });

    await assertZeroRuntimeErrors(telemetry);
  });

  test('T5-INFRA-CSP-01: live vercel.json Content-Security-Policy enforcement across all routes & zero data:font/ CSS scan', async ({
    page,
  }) => {
    test.setTimeout(60_000);
    const repoRoot = getRepoRootDir();
    const vercelRaw = await readFile(join(repoRoot, 'vercel.json'), 'utf8');
    const vercelConfig = JSON.parse(vercelRaw) as {
      headers?: Array<{
        source?: string;
        headers?: Array<{ key?: string; value?: string }>;
      }>;
    };

    const globalRule = vercelConfig.headers?.find((r) => r.source === '/(.*)');
    expect(globalRule, 'vercel.json must define /(.*) security headers').toBeDefined();

    const injectedHeaders: Record<string, string> = {};
    for (const h of globalRule?.headers ?? []) {
      if (!h.key || !h.value) continue;
      const lowerKey = h.key.toLowerCase();
      if (lowerKey === 'content-security-policy') {
        injectedHeaders[lowerKey] = h.value
          .replace(/;\s*upgrade-insecure-requests\s*/gi, '')
          .replace(/\bupgrade-insecure-requests\s*;?\s*/gi, '')
          .trim();
      } else {
        injectedHeaders[lowerKey] = h.value;
      }
    }
    expect(injectedHeaders['content-security-policy']).toBeTruthy();

    await page.route('**/*', async (route) => {
      const url = route.request().url();
      if (!url.startsWith('http://127.0.0.1:')) {
        await route.continue();
        return;
      }
      const response = await route.fetch();
      await route.fulfill({
        response,
        headers: {
          ...response.headers(),
          ...injectedHeaders,
        },
      });
    });

    const telemetry = await attachTelemetry(page);
    const routesToVisit = [...CANONICAL_ROUTES, '/rota-inexistente-404/'] as const;

    for (const route of routesToVisit) {
      await gotoReady(page, route, {
        expectedStatus: route === '/rota-inexistente-404/' ? 404 : 200,
      });

      if (route === '/') {
        await page.locator('#continuidade').scrollIntoViewIfNeeded();
        await page.locator('#simulador').scrollIntoViewIfNeeded();
        const apTrigger = page.getByRole('button', { name: /apar[êe]ncia/i });
        await apTrigger.click();
        const controlsId = await apTrigger.getAttribute('aria-controls');
        if (controlsId) {
          await page.locator(`#${controlsId} button[data-seed="oceanico"]`).click();
          await page.locator(`#${controlsId} #modeDarkBtn`).click();
          await page.keyboard.press('Escape');
        }

        const loadedFonts = await page.evaluate(() =>
          Array.from(document.fonts)
            .filter((f) => f.status === 'loaded')
            .map((f) => f.family.replace(/['"]/g, '')),
        );
        expect(loadedFonts.some((f) => /fraunces/i.test(f))).toBe(true);
        expect(loadedFonts.some((f) => /dm sans/i.test(f))).toBe(true);
        expect(loadedFonts.some((f) => /jetbrains\s*mono/i.test(f))).toBe(true);
      } else if (route === '/manual/') {
        const glossInput = page.locator('#glossario').getByRole('searchbox');
        await glossInput.scrollIntoViewIfNeeded();
        await expect(async () => {
          await glossInput.fill('');
          await glossInput.fill('LGPD');
          await expect(page.locator('#glossaryStatus')).toContainText('LGPD', { timeout: 350 });
        }).toPass({ timeout: 10_000 });
      }
    }

    const distDir = await assertDistReady();
    const distFiles = await collectAllDistFiles(distDir);
    const cssFiles = distFiles.filter((f) => f.startsWith('_astro/') && f.endsWith('.css'));
    expect(cssFiles.length).toBeGreaterThan(0);

    for (const cssFile of cssFiles) {
      const css = await readFile(join(distDir, cssFile), 'utf8');
      expect(css, `${cssFile} must not embed data:font/`).not.toMatch(/url\([^)]*data:font\//i);
      expect(css, `${cssFile} must not reference external https?:// urls`).not.toMatch(
        /url\([^)]*https?:\/\//i,
      );
    }

    await assertZeroRuntimeErrors(telemetry, {
      allow404Urls: ['/rota-inexistente-404/'],
      allowExpected404ConsoleError: true,
    });
  });

  test('T5-CI-PARITY-01: .github/workflows/ci.yml quality gates, package.json scripts, and dist/ required_files parity', async () => {
    const repoRoot = getRepoRootDir();
    await assertDistReady();

    const [ciRaw, pkgRaw] = await Promise.all([
      readFile(join(repoRoot, '.github/workflows/ci.yml'), 'utf8'),
      readFile(join(repoRoot, 'package.json'), 'utf8'),
    ]);

    const pkg = JSON.parse(pkgRaw) as { scripts?: Record<string, string> };
    expect(pkg.scripts?.typecheck).toBeTruthy();
    expect(pkg.scripts?.lint).toBeTruthy();
    expect(pkg.scripts?.build).toBeTruthy();

    expect(ciRaw).toContain('npm run typecheck');
    expect(ciRaw).toContain('tsc -p tests/e2e/tsconfig.json --noEmit');
    expect(ciRaw).toContain('eslint --max-warnings=0 .');
    expect(ciRaw).toContain('npm run build');
    expect(ciRaw).toContain('npx playwright test');
    expect(ciRaw).toContain("vars.ENABLE_VERCEL_DEPLOY == 'true'");

    const blockMatch = /required_files=\(([\s\S]*?)\)/.exec(ciRaw);
    expect(blockMatch, 'ci.yml must define required_files=(...)').not.toBeNull();
    const requiredFiles = Array.from((blockMatch?.[1] ?? '').matchAll(/"([^"]+)"/g)).map(
      (m) => m[1],
    );
    expect(requiredFiles.length).toBeGreaterThanOrEqual(9);

    for (const relPath of requiredFiles) {
      const info = await stat(join(repoRoot, relPath));
      expect(info.isFile(), `${relPath} must be a file`).toBe(true);
      expect(info.size, `${relPath} must be non-empty`).toBeGreaterThan(0);
    }
  });
});
