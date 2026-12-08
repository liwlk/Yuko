import { existsSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { chromium, defineConfig, devices } from '@playwright/test';

const isCI = Boolean(process.env.CI);
const rawPort = process.env.PLAYWRIGHT_PORT?.trim() ?? '';
const parsedPort = /^\d+$/.test(rawPort) ? Number.parseInt(rawPort, 10) : Number.NaN;
const previewPort =
  Number.isFinite(parsedPort) && parsedPort > 0 && parsedPort <= 65535 ? parsedPort : 4329;
const baseURL = `http://127.0.0.1:${previewPort}`;

function ensurePlaywrightBrowsersPath(): void {
  if (process.env.PLAYWRIGHT_BROWSERS_PATH?.trim()) {
    return;
  }

  try {
    const defaultPath = chromium.executablePath();
    if (defaultPath && existsSync(defaultPath)) {
      return;
    }
  } catch {
    // Fall back to /opt/ms-playwright when default browser path is unavailable.
  }

  if (existsSync('/opt/ms-playwright')) {
    process.env.PLAYWRIGHT_BROWSERS_PATH = '/opt/ms-playwright';
  }
}

function getDefaultPlaywrightCacheDir(): string {
  if (process.platform === 'linux') {
    return join(process.env.XDG_CACHE_HOME || join(homedir(), '.cache'), 'ms-playwright');
  }
  if (process.platform === 'darwin') {
    return join(homedir(), 'Library', 'Caches', 'ms-playwright');
  }
  if (process.platform === 'win32') {
    return join(process.env.LOCALAPPDATA || join(homedir(), 'AppData', 'Local'), 'ms-playwright');
  }
  return join(homedir(), '.cache', 'ms-playwright');
}

function hasFfmpegBinaryInDir(browsersDir: string): boolean {
  if (!existsSync(browsersDir)) {
    return false;
  }

  const binaryNames =
    process.platform === 'win32'
      ? ['ffmpeg-win64.exe', 'ffmpeg.exe']
      : process.platform === 'darwin'
        ? ['ffmpeg-mac', 'ffmpeg']
        : ['ffmpeg-linux', 'ffmpeg'];

  try {
    const entries = readdirSync(browsersDir, { withFileTypes: true });
    return entries.some(
      (entry) =>
        entry.isDirectory() &&
        entry.name.startsWith('ffmpeg-') &&
        binaryNames.some((binaryName) => existsSync(join(browsersDir, entry.name, binaryName)))
    );
  } catch {
    return false;
  }
}

function hasPlaywrightFfmpeg(): boolean {
  const configuredPath = process.env.PLAYWRIGHT_BROWSERS_PATH?.trim();
  if (configuredPath) {
    const resolvedDir =
      configuredPath === '0'
        ? join(process.cwd(), 'node_modules', 'playwright-core', '.local-browsers')
        : resolve(process.env.INIT_CWD || process.cwd(), configuredPath);
    return hasFfmpegBinaryInDir(resolvedDir);
  }

  const candidateDirs = new Set<string>([getDefaultPlaywrightCacheDir()]);
  try {
    const defaultChromium = chromium.executablePath();
    if (defaultChromium && existsSync(defaultChromium)) {
      candidateDirs.add(dirname(dirname(defaultChromium)));
    }
  } catch {
    // Ignore when Chromium default path cannot be resolved.
  }

  for (const dir of candidateDirs) {
    if (hasFfmpegBinaryInDir(dir)) {
      return true;
    }
  }

  return false;
}

function resolveChromiumExecutablePath(): string | undefined {
  const overridePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH?.trim();
  if (overridePath) {
    return overridePath;
  }

  try {
    const defaultPath = chromium.executablePath();
    if (defaultPath && existsSync(defaultPath)) {
      return undefined;
    }
  } catch {
    // Fallback candidates below handle stripped Playwright environment paths.
  }

  const fallbackCandidates = [
    '/opt/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell',
    '/opt/ms-playwright/chromium-1255/chrome-linux64/chrome',
    '/usr/bin/google-chrome',
  ];

  for (const candidate of fallbackCandidates) {
    if (existsSync(candidate)) {
      return candidate;
    }
  }

  return undefined;
}

ensurePlaywrightBrowsersPath();

const defaultReportDir = isCI ? 'playwright-report' : '/tmp/yuko-playwright-report';
const defaultResultsDir = isCI ? 'test-results' : '/tmp/yuko-playwright-results';
const reportDir = process.env.PLAYWRIGHT_REPORT_DIR?.trim() || defaultReportDir;
const resultsDir = process.env.PLAYWRIGHT_RESULTS_DIR?.trim() || defaultResultsDir;

const resolvedExecutablePath = resolveChromiumExecutablePath();
const hasFfmpeg = hasPlaywrightFfmpeg();

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  workers: isCI ? 2 : undefined,
  timeout: 35_000,
  expect: {
    timeout: 7_500,
  },
  reporter: isCI
    ? [['github'], ['html', { open: 'never', outputFolder: reportDir }]]
    : [['list'], ['html', { open: 'never', outputFolder: reportDir }]],
  outputDir: resultsDir,
  use: {
    baseURL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: hasFfmpeg ? 'retain-on-failure' : 'off',
    locale: 'pt-BR',
    timezoneId: 'America/Sao_Paulo',
    viewport: { width: 1280, height: 720 },
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1280, height: 720 },
        launchOptions: resolvedExecutablePath ? { executablePath: resolvedExecutablePath } : undefined,
      },
    },
  ],
  webServer: {
    command: `npx astro preview --port ${previewPort} --host 127.0.0.1 --ignore-lock`,
    url: baseURL,
    reuseExistingServer: !isCI && !rawPort,
    timeout: 60_000,
    stdout: 'pipe',
    stderr: 'pipe',
  },
});
