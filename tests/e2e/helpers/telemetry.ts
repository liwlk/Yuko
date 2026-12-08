import { expect } from '@playwright/test';
import type { ConsoleMessage, Page, Request, Response } from '@playwright/test';
import { STORAGE_KEYS } from './constants';

const rawPort = process.env.PLAYWRIGHT_PORT?.trim() ?? '';
const parsedPort = /^\d+$/.test(rawPort) ? Number.parseInt(rawPort, 10) : Number.NaN;
const previewPort =
  Number.isFinite(parsedPort) && parsedPort > 0 && parsedPort <= 65535 ? parsedPort : 4329;
const LOCAL_ORIGIN = `http://127.0.0.1:${previewPort}`;

export interface TelemetryHandle {
  readonly page: Page;
  readonly consoleErrors: string[];
  readonly pageErrors: string[];
  readonly localRequestFailures: string[];
  readonly localRequestAborts: Array<{ url: string; reason: string }>;
  readonly externalRequestFailures: Array<{ url: string; reason: string }>;
  readonly httpErrors: Array<{ url: string; status: number }>;
  readonly fontCdnRequests: string[];
  readonly externalRequests: string[];
  readonly cspConsoleViolations: string[];
  snapshotExternalRequestCount: () => number;
}

export interface TelemetryAssertionOptions {
  allow404Urls?: ReadonlyArray<string | RegExp>;
  allowExpected404ConsoleError?: boolean;
  allowExternalAborts?: boolean;
  allowLocalAborts?: boolean;
}

export async function attachTelemetry(page: Page): Promise<TelemetryHandle> {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];
  const localRequestFailures: string[] = [];
  const localRequestAborts: Array<{ url: string; reason: string }> = [];
  const externalRequestFailures: Array<{ url: string; reason: string }> = [];
  const httpErrors: Array<{ url: string; status: number }> = [];
  const fontCdnRequests: string[] = [];
  const externalRequests: string[] = [];
  const cspConsoleViolations: string[] = [];

  await page.addInitScript(() => {
    const win = window as unknown as {
      __yukoCspViolations?: Array<{
        violatedDirective: string;
        effectiveDirective: string;
        blockedURI: string;
      }>;
      __yukoCspInstalled?: boolean;
    };

    if (!win.__yukoCspInstalled) {
      win.__yukoCspInstalled = true;
      win.__yukoCspViolations = [];
      document.addEventListener('securitypolicyviolation', (event) => {
        win.__yukoCspViolations?.push({
          violatedDirective: event.violatedDirective,
          effectiveDirective: event.effectiveDirective,
          blockedURI: event.blockedURI,
        });
      });
    }
  });

  page.on('console', (msg: ConsoleMessage) => {
    const text = msg.text();
    if (msg.type() === 'error') {
      consoleErrors.push(text);
    }
    if (/content security policy|securitypolicyviolation|refused to (?:load|execute|apply|connect)/i.test(text)) {
      cspConsoleViolations.push(text);
    }
  });

  page.on('pageerror', (error: Error) => {
    pageErrors.push(error.message || String(error));
  });

  page.on('request', (request: Request) => {
    const url = request.url();
    if (/fonts\.googleapis\.com|fonts\.gstatic\.com/i.test(url)) {
      fontCdnRequests.push(url);
    }
    const isLocalOrInternal =
      url.startsWith(LOCAL_ORIGIN) ||
      url.startsWith('data:') ||
      url.startsWith('blob:') ||
      url.startsWith('about:');
    if (!isLocalOrInternal) {
      externalRequests.push(url);
    }
  });

  page.on('requestfailed', (request: Request) => {
    const url = request.url();
    const reason = request.failure()?.errorText ?? 'unknown';
    const isAbort = /ERR_ABORTED/i.test(reason);
    const isLocalOrFont =
      url.startsWith(LOCAL_ORIGIN) ||
      /font|\.woff2?(?:$|\?)/i.test(url);

    if (isLocalOrFont) {
      if (isAbort) {
        localRequestAborts.push({ url, reason });
      } else {
        localRequestFailures.push(`${url} (${reason})`);
      }
    } else {
      externalRequestFailures.push({ url, reason });
    }
  });

  page.on('response', (response: Response) => {
    const status = response.status();
    const url = response.url();
    if (url.startsWith(LOCAL_ORIGIN) && status >= 400) {
      httpErrors.push({ url, status });
    }
  });

  return {
    page,
    consoleErrors,
    pageErrors,
    localRequestFailures,
    localRequestAborts,
    externalRequestFailures,
    httpErrors,
    fontCdnRequests,
    externalRequests,
    cspConsoleViolations,
    snapshotExternalRequestCount: () => externalRequests.length,
  };
}

export async function gotoReady(
  page: Page,
  route: string,
  options?: {
    waitUntil?: 'load' | 'domcontentloaded';
    expectedStatus?: number;
  },
): Promise<Response> {
  const waitUntil = options?.waitUntil ?? 'load';
  const expectedStatus = options?.expectedStatus ?? 200;

  let response: Response | null;
  try {
    response = await page.goto(route, { waitUntil });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (!/ERR_ABORTED/i.test(message)) {
      throw error;
    }
    response = await page.goto(route, { waitUntil });
  }

  expect(response, `Expected HTTP response when navigating to ${route}`).not.toBeNull();
  if (!response) {
    throw new Error(`Null navigation response for ${route}`);
  }
  expect(response.status(), `Unexpected status for ${route}`).toBe(expectedStatus);

  if (waitUntil !== 'domcontentloaded') {
    await page.evaluate(async () => {
      await document.fonts.ready;
    });
    try {
      await page.waitForFunction(
        () => document.querySelectorAll('astro-island[client="load"][ssr]').length === 0,
        undefined,
        { timeout: 5_000 },
      );
      await page.evaluate(
        () =>
          new Promise<void>((resolve) => {
            requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
          }),
      );
    } catch {
      // Bounded settle for client:load islands.
    }
    try {
      await page.waitForLoadState('networkidle', { timeout: 3_000 });
    } catch {
      // Bounded settle; genuine HTTP/network errors are still strictly asserted by telemetry.
    }

    const hasMissingStylesheet = await page.evaluate(() => {
      const links = Array.from(document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]'));
      return links.some((link) => link.sheet === null);
    });
    if (hasMissingStylesheet) {
      const retryRes = await page.reload({ waitUntil });
      if (retryRes) {
        response = retryRes;
      }
      await page.evaluate(async () => {
        await document.fonts.ready;
      });
      await page.waitForLoadState('networkidle', { timeout: 3_000 }).catch(() => undefined);
    }
  }

  return response;
}

export async function seedThemeStorage(
  page: Page,
  values: Partial<{ seed: string; mode: string; motion: string }>,
): Promise<void> {
  await page.addInitScript(
    ({ keys, vals }) => {
      if (vals.seed !== undefined) {
        window.localStorage.setItem(keys.seed, vals.seed);
      }
      if (vals.mode !== undefined) {
        window.localStorage.setItem(keys.mode, vals.mode);
      }
      if (vals.motion !== undefined) {
        window.localStorage.setItem(keys.motion, vals.motion);
      }
    },
    { keys: STORAGE_KEYS, vals: values },
  );
}

export async function seedInvalidThemeStorage(
  page: Page,
  values: { seed: string; mode: string; motion: string } = {
    seed: 'neon',
    mode: 'ultra',
    motion: 'warp',
  },
): Promise<void> {
  await seedThemeStorage(page, values);
}

function matchesAllowPattern(url: string, patterns: ReadonlyArray<string | RegExp>): boolean {
  return patterns.some((pattern) => {
    if (typeof pattern === 'string') {
      return url.includes(pattern);
    }
    return pattern.test(url);
  });
}

export async function assertZeroRuntimeErrors(
  telemetry: TelemetryHandle,
  options?: TelemetryAssertionOptions,
): Promise<void> {
  let domCspViolations: Array<{
    violatedDirective: string;
    effectiveDirective: string;
    blockedURI: string;
  }> = [];

  try {
    domCspViolations = await telemetry.page.evaluate(() => {
      const win = window as unknown as {
        __yukoCspViolations?: Array<{
          violatedDirective: string;
          effectiveDirective: string;
          blockedURI: string;
        }>;
      };
      return win.__yukoCspViolations ?? [];
    });
  } catch {
    // Page may be on about:blank or closed; rely on captured console/network telemetry.
  }

  const filteredConsoleErrors = options?.allowExpected404ConsoleError
    ? telemetry.consoleErrors.filter(
        (msg) => !/Failed to load resource: the server responded with a status of 404/i.test(msg),
      )
    : telemetry.consoleErrors;

  const allow404Urls = options?.allow404Urls ?? [];
  const unexpectedHttpErrors = telemetry.httpErrors.filter(
    (entry) => !(entry.status === 404 && matchesAllowPattern(entry.url, allow404Urls)),
  );

  const unexpectedExternalFailures = telemetry.externalRequestFailures.filter((entry) => {
    if (options?.allowExternalAborts && /ERR_ABORTED/i.test(entry.reason)) {
      return false;
    }
    return true;
  });

  const allowLocalAborts = options?.allowLocalAborts ?? true;
  const unexpectedLocalFailures = allowLocalAborts
    ? telemetry.localRequestFailures
    : [
        ...telemetry.localRequestFailures,
        ...telemetry.localRequestAborts.map((entry) => `${entry.url} (${entry.reason})`),
      ];

  expect(filteredConsoleErrors, 'Expected zero console.error logs').toEqual([]);
  expect(telemetry.pageErrors, 'Expected zero uncaught pageerror exceptions').toEqual([]);
  expect(unexpectedLocalFailures, 'Expected zero local or font request failures').toEqual([]);
  expect(unexpectedExternalFailures, 'Expected zero unexpected external request failures').toEqual([]);
  expect(unexpectedHttpErrors, 'Expected zero unexpected HTTP >= 400 responses').toEqual([]);
  expect(telemetry.fontCdnRequests, 'Expected zero requests to Google Fonts CDN').toEqual([]);
  expect(telemetry.cspConsoleViolations, 'Expected zero CSP console violations').toEqual([]);
  expect(domCspViolations, 'Expected zero securitypolicyviolation DOM events').toEqual([]);
}
