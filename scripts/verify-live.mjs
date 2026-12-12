#!/usr/bin/env node
/* global AbortSignal, fetch */

import { execFile } from 'node:child_process';
import console from 'node:console';
import process from 'node:process';
import { URL } from 'node:url';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

const DEFAULT_BASE_URL = 'https://yuko-one.vercel.app';
const REQUEST_TIMEOUT_MS = 15_000;

const EXPECTED_200_PATHS = [
  '/',
  '/extensoes/',
  '/ciclo/',
  '/governanca/',
  '/manual/',
  '/robots.txt',
  '/sitemap-index.xml',
];

const EXPECTED_404_PATH = '/rota-inexistente-verificacao/';

// Upstream build-time chain under astro@7 (only fix is a breaking downgrade to astro@5.15.9)
const KNOWN_UPSTREAM_ASTRO_BUILD_CHAIN = new Set(['astro', 'svgo', 'css-select', 'css-what']);

function printUsage() {
  console.log(`Usage: node scripts/verify-live.mjs [baseUrl] [--url <baseUrl>] [--audit]

Options:
  [baseUrl], --url <url>  Target base URL (default: YUKO_VERIFY_URL or ${DEFAULT_BASE_URL})
  --audit                 Run npm audit --omit=dev --audit-level=moderate and summarize dev-only advisories
  -h, --help              Show this help message`);
}

function parseArgs(argv) {
  let rawUrl = process.env.YUKO_VERIFY_URL || DEFAULT_BASE_URL;
  let runAudit = false;
  let showHelp = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '-h' || arg === '--help') {
      showHelp = true;
    } else if (arg === '--audit') {
      runAudit = true;
    } else if (arg === '--url') {
      const next = argv[i + 1];
      if (!next) {
        throw new Error('Missing value for --url');
      }
      rawUrl = next;
      i += 1;
    } else if (arg.startsWith('--url=')) {
      rawUrl = arg.slice('--url='.length);
    } else if (arg.startsWith('-')) {
      throw new Error(`Unknown option: ${arg}`);
    } else {
      rawUrl = arg;
    }
  }

  const normalized = new URL(rawUrl).toString().replace(/\/+$/, '');
  return { baseUrl: normalized, runAudit, showHelp };
}

function checkSecurityHeaders(headers, label, failures) {
  const csp = headers.get('content-security-policy') ?? '';
  const xfo = headers.get('x-frame-options') ?? '';
  const xcto = headers.get('x-content-type-options') ?? '';
  const referrer = headers.get('referrer-policy') ?? '';
  const permissions = headers.get('permissions-policy') ?? '';

  if (!csp.includes("connect-src 'self'")) {
    failures.push(`${label}: CSP missing "connect-src 'self'" (got: "${csp}")`);
  }
  if (!csp.includes("frame-ancestors 'none'")) {
    failures.push(`${label}: CSP missing "frame-ancestors 'none'"`);
  }
  if (!csp.includes("object-src 'none'")) {
    failures.push(`${label}: CSP missing "object-src 'none'"`);
  }
  if (xfo.toUpperCase() !== 'DENY') {
    failures.push(`${label}: X-Frame-Options expected "DENY", got "${xfo}"`);
  }
  if (xcto.toLowerCase() !== 'nosniff') {
    failures.push(`${label}: X-Content-Type-Options expected "nosniff", got "${xcto}"`);
  }
  if (referrer.toLowerCase() !== 'strict-origin-when-cross-origin') {
    failures.push(`${label}: Referrer-Policy expected "strict-origin-when-cross-origin", got "${referrer}"`);
  }
  if (!permissions.includes('camera=()')) {
    failures.push(`${label}: Permissions-Policy missing "camera=()" (got: "${permissions}")`);
  }
}

async function fetchRoute(url) {
  const response = await fetch(url, {
    method: 'GET',
    redirect: 'manual',
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    headers: {
      'user-agent': 'yuko-verify-live/1.0',
    },
  });
  const body = await response.text();
  return { response, body };
}

async function runNpmAuditJson(args) {
  try {
    const { stdout } = await execFileAsync('npm', args, { maxBuffer: 8 * 1024 * 1024 });
    return JSON.parse(stdout);
  } catch (error) {
    const stdout = typeof error?.stdout === 'string' ? error.stdout : '';
    if (stdout) {
      try {
        return JSON.parse(stdout);
      } catch {
        throw new Error(`Invalid JSON from npm ${args.join(' ')}: ${error.message}`);
      }
    }
    throw error;
  }
}

async function runDependencyAudit(failures) {
  console.log('\n[audit] Running npm audit --omit=dev --audit-level=moderate...');

  let prodReport;
  try {
    prodReport = await runNpmAuditJson(['audit', '--omit=dev', '--audit-level=moderate', '--json']);
  } catch (error) {
    failures.push(`Production npm audit (--omit=dev) execution failed: ${error.message}`);
    return;
  }

  const prodVulns = Object.entries(prodReport?.vulnerabilities ?? {});
  const actionableProd = [];
  const upstreamAstroOnly = [];

  for (const [name, info] of prodVulns) {
    const severity = info?.severity ?? 'unknown';
    const isModerateOrHigher = ['moderate', 'high', 'critical'].includes(severity);
    if (!isModerateOrHigher) {
      continue;
    }
    if (KNOWN_UPSTREAM_ASTRO_BUILD_CHAIN.has(name) && severity === 'moderate') {
      upstreamAstroOnly.push(`${name} (${severity})`);
    } else {
      actionableProd.push(`${name} (${severity})`);
    }
  }

  if (actionableProd.length > 0) {
    failures.push(`Production npm audit (--omit=dev) found actionable advisories: ${actionableProd.join(', ')}`);
  } else {
    console.log('  PASS: 0 actionable runtime/production vulnerabilities (--omit=dev).');
  }

  if (upstreamAstroOnly.length > 0) {
    console.log(
      `  INFO: Upstream astro build-time chain (non-failing, no non-breaking fix): ${upstreamAstroOnly.join(', ')}`
    );
  }

  console.log('[audit] Summarizing dev-only advisories (informational only)...');
  try {
    const fullReport = await runNpmAuditJson(['audit', '--json']);
    const prodNames = new Set(prodVulns.map(([name]) => name));
    const devOnly = Object.entries(fullReport?.vulnerabilities ?? {})
      .filter(([name]) => !prodNames.has(name))
      .map(([name, info]) => `${name} (${info?.severity ?? 'unknown'})`);

    if (devOnly.length === 0) {
      console.log('  INFO: 0 dev-only advisories.');
    } else {
      console.log(`  INFO: Dev-only advisories (non-failing): ${devOnly.join(', ')}`);
    }
  } catch (error) {
    console.log(`  INFO: Could not summarize full npm audit tree (${error.message}).`);
  }
}

async function main() {
  const { baseUrl, runAudit, showHelp } = parseArgs(process.argv.slice(2));
  if (showHelp) {
    printUsage();
    return;
  }

  console.log(`Verifying live deployment at ${baseUrl}`);
  const failures = [];
  let homeHtml = '';

  for (const path of EXPECTED_200_PATHS) {
    const targetUrl = `${baseUrl}${path}`;
    try {
      const { response, body } = await fetchRoute(targetUrl);
      if (response.status !== 200) {
        failures.push(`${path}: expected HTTP 200, got ${response.status}`);
      } else {
        console.log(`  PASS ${path} -> HTTP 200`);
      }

      checkSecurityHeaders(response.headers, path, failures);

      if (path === '/') {
        homeHtml = body;
      } else if (path === '/robots.txt') {
        if (!body.includes('Sitemap:') || !body.includes('sitemap-index.xml')) {
          failures.push('/robots.txt: missing expected Sitemap directive for sitemap-index.xml');
        }
      } else if (path === '/sitemap-index.xml') {
        if (!body.includes('sitemap-0.xml')) {
          failures.push('/sitemap-index.xml: missing sitemap-0.xml reference');
        }
      }
    } catch (error) {
      failures.push(`${path}: request failed (${error.message})`);
    }
  }

  try {
    const notFoundUrl = `${baseUrl}${EXPECTED_404_PATH}`;
    const { response, body } = await fetchRoute(notFoundUrl);
    if (response.status !== 404) {
      failures.push(`${EXPECTED_404_PATH}: expected HTTP 404, got ${response.status}`);
    } else {
      console.log(`  PASS ${EXPECTED_404_PATH} -> HTTP 404`);
    }
    checkSecurityHeaders(response.headers, EXPECTED_404_PATH, failures);
    if (!body.toLowerCase().includes('noindex')) {
      failures.push(`${EXPECTED_404_PATH}: 404 HTML missing noindex directive`);
    }
  } catch (error) {
    failures.push(`${EXPECTED_404_PATH}: request failed (${error.message})`);
  }

  const astroAssetMatch = homeHtml.match(/\/_astro\/[A-Za-z0-9._-]+\.(?:js|css|woff2?|svg)/);
  if (!astroAssetMatch) {
    failures.push('/: could not find any /_astro/* asset reference in Home HTML');
  } else {
    const assetPath = astroAssetMatch[0];
    try {
      const assetResponse = await fetch(`${baseUrl}${assetPath}`, {
        method: 'HEAD',
        redirect: 'manual',
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
      const cacheControl = assetResponse.headers.get('cache-control') ?? '';
      if (assetResponse.status !== 200) {
        failures.push(`${assetPath}: expected HTTP 200, got ${assetResponse.status}`);
      } else if (!cacheControl.includes('max-age=31536000') || !cacheControl.includes('immutable')) {
        failures.push(`${assetPath}: expected immutable 1y Cache-Control, got "${cacheControl}"`);
      } else {
        console.log(`  PASS ${assetPath} -> HTTP 200 (${cacheControl})`);
      }
      checkSecurityHeaders(assetResponse.headers, assetPath, failures);
    } catch (error) {
      failures.push(`${assetPath}: asset check failed (${error.message})`);
    }
  }

  if (runAudit) {
    await runDependencyAudit(failures);
  }

  if (failures.length > 0) {
    console.error('\nVerification FAILED:');
    for (const failure of failures) {
      console.error(`  - ${failure}`);
    }
    process.exitCode = 1;
    return;
  }

  console.log('\nAll live verification checks passed.');
}

main().catch((error) => {
  console.error(`Fatal error: ${error.message}`);
  process.exitCode = 1;
});
