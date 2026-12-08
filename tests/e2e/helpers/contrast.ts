import type { Locator, Page } from '@playwright/test';

export interface SrgbColor {
  r: number;
  g: number;
  b: number;
  a: number;
  outOfGamut?: boolean;
}

export type MeasurableColorProp =
  | 'color'
  | 'borderTopColor'
  | 'backgroundColor'
  | 'stroke'
  | 'outlineColor';

export interface ElementColorMeasurement {
  fg: SrgbColor;
  bg: SrgbColor;
  ratio: number;
}

const FLOAT_PATTERN = /^[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?$/;

function clamp01(value: number): number {
  if (Number.isNaN(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

function parseNumericValue(raw: string): number | null {
  const token = raw.trim();
  if (!FLOAT_PATTERN.test(token)) {
    return null;
  }
  const parsed = Number.parseFloat(token);
  return Number.isFinite(parsed) ? parsed : null;
}

function parseComponent(token: string, maxForPct: number): number | null {
  const clean = token.trim().toLowerCase();
  if (clean === 'none') {
    return 0;
  }
  if (clean.endsWith('%')) {
    const pct = parseNumericValue(clean.slice(0, -1));
    return pct === null ? null : (pct / 100) * maxForPct;
  }
  return parseNumericValue(clean);
}

function parseAlpha(token: string | undefined): number | null {
  if (token === undefined) {
    return 1;
  }
  const clean = token.trim().toLowerCase();
  if (clean === 'none') {
    return 0;
  }
  if (clean.endsWith('%')) {
    const pct = parseNumericValue(clean.slice(0, -1));
    return pct === null ? null : clamp01(pct / 100);
  }
  const num = parseNumericValue(clean);
  return num === null ? null : clamp01(num);
}

function parseHueDeg(token: string): number | null {
  const clean = token.trim().toLowerCase();
  if (clean === 'none') {
    return 0;
  }
  if (clean.endsWith('deg')) {
    return parseNumericValue(clean.slice(0, -3));
  }
  if (clean.endsWith('grad')) {
    const grad = parseNumericValue(clean.slice(0, -4));
    return grad === null ? null : grad * 0.9;
  }
  if (clean.endsWith('rad')) {
    const rad = parseNumericValue(clean.slice(0, -3));
    return rad === null ? null : (rad * 180) / Math.PI;
  }
  if (clean.endsWith('turn')) {
    const turn = parseNumericValue(clean.slice(0, -4));
    return turn === null ? null : turn * 360;
  }
  return parseNumericValue(clean);
}

function linearChannelToSrgb(cLin: number): number {
  const c = clamp01(cLin);
  return c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
}

function oklabToSrgb(L: number, a: number, b: number, alpha: number): SrgbColor {
  const l_ = L + 0.3963377773761749 * a + 0.2158037573099136 * b;
  const m_ = L - 0.1055613458156586 * a - 0.0638541728258133 * b;
  const s_ = L - 0.0894841775298119 * a - 1.2914855480194092 * b;

  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;

  const rLinRaw = +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
  const gLinRaw = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
  const bLinRaw = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s;

  const outOfGamut =
    rLinRaw < -1e-4 ||
    rLinRaw > 1.0001 ||
    gLinRaw < -1e-4 ||
    gLinRaw > 1.0001 ||
    bLinRaw < -1e-4 ||
    bLinRaw > 1.0001;

  return {
    r: linearChannelToSrgb(rLinRaw),
    g: linearChannelToSrgb(gLinRaw),
    b: linearChannelToSrgb(bLinRaw),
    a: alpha,
    outOfGamut,
  };
}

function parseHexColor(hex: string): SrgbColor | null {
  const digits = hex.slice(1);
  if (!/^[0-9a-f]+$/i.test(digits)) {
    return null;
  }
  if (digits.length === 3 || digits.length === 4) {
    const r = (Number.parseInt(digits[0], 16) * 17) / 255;
    const g = (Number.parseInt(digits[1], 16) * 17) / 255;
    const b = (Number.parseInt(digits[2], 16) * 17) / 255;
    const a = digits.length === 4 ? (Number.parseInt(digits[3], 16) * 17) / 255 : 1;
    return { r, g, b, a };
  }
  if (digits.length === 6 || digits.length === 8) {
    const r = Number.parseInt(digits.slice(0, 2), 16) / 255;
    const g = Number.parseInt(digits.slice(2, 4), 16) / 255;
    const b = Number.parseInt(digits.slice(4, 6), 16) / 255;
    const a = digits.length === 8 ? Number.parseInt(digits.slice(6, 8), 16) / 255 : 1;
    return { r, g, b, a };
  }
  return null;
}

function splitSlashArgs(inner: string): { mainPart: string; alphaPart: string | undefined } | null {
  const parts = inner.split('/');
  if (parts.length > 2) {
    return null;
  }
  return {
    mainPart: parts[0].trim(),
    alphaPart: parts[1]?.trim(),
  };
}

export function parseCssColor(input: string): SrgbColor | null {
  const trimmed = input.trim();
  if (!trimmed) {
    return null;
  }
  const lower = trimmed.toLowerCase();
  if (lower === 'transparent') {
    return { r: 0, g: 0, b: 0, a: 0 };
  }
  if (lower.startsWith('#')) {
    return parseHexColor(lower);
  }

  const fnMatch = /^([a-z-]+)\(([\s\S]*)\)$/i.exec(trimmed);
  if (!fnMatch) {
    return null;
  }
  const fnName = fnMatch[1].toLowerCase();
  const body = fnMatch[2].trim();

  if (fnName === 'rgb' || fnName === 'rgba') {
    const split = splitSlashArgs(body);
    if (!split) return null;

    let rgbTokens: string[];
    let alphaToken = split.alphaPart;

    if (split.mainPart.includes(',')) {
      const commaTokens = split.mainPart.split(',').map((item) => item.trim());
      if (commaTokens.length === 4 && alphaToken === undefined) {
        rgbTokens = commaTokens.slice(0, 3);
        alphaToken = commaTokens[3];
      } else {
        rgbTokens = commaTokens;
      }
    } else {
      rgbTokens = split.mainPart.split(/\s+/).filter(Boolean);
    }

    if (rgbTokens.length !== 3) {
      return null;
    }

    const channels = rgbTokens.map((tok) => {
      const c = tok.trim().toLowerCase();
      if (c === 'none') return 0;
      if (c.endsWith('%')) {
        const pct = parseNumericValue(c.slice(0, -1));
        return pct === null ? null : clamp01(pct / 100);
      }
      const num = parseNumericValue(c);
      return num === null ? null : clamp01(num / 255);
    });

    const alpha = parseAlpha(alphaToken);
    if (channels.some((ch) => ch === null) || alpha === null) {
      return null;
    }
    return {
      r: channels[0] as number,
      g: channels[1] as number,
      b: channels[2] as number,
      a: alpha,
    };
  }

  if (fnName === 'color') {
    const split = splitSlashArgs(body);
    if (!split) return null;
    const tokens = split.mainPart.split(/\s+/).filter(Boolean);
    if (tokens.length !== 4) return null;

    const colorSpace = tokens[0].toLowerCase();
    if (colorSpace !== 'srgb' && colorSpace !== 'srgb-linear') {
      return null;
    }

    const rRaw = parseComponent(tokens[1], 1);
    const gRaw = parseComponent(tokens[2], 1);
    const bRaw = parseComponent(tokens[3], 1);
    const alpha = parseAlpha(split.alphaPart);
    if (rRaw === null || gRaw === null || bRaw === null || alpha === null) {
      return null;
    }

    const outOfGamut =
      rRaw < -1e-4 ||
      rRaw > 1 + 1e-4 ||
      gRaw < -1e-4 ||
      gRaw > 1 + 1e-4 ||
      bRaw < -1e-4 ||
      bRaw > 1 + 1e-4;

    if (colorSpace === 'srgb-linear') {
      return {
        r: linearChannelToSrgb(rRaw),
        g: linearChannelToSrgb(gRaw),
        b: linearChannelToSrgb(bRaw),
        a: alpha,
        outOfGamut,
      };
    }

    return {
      r: clamp01(rRaw),
      g: clamp01(gRaw),
      b: clamp01(bRaw),
      a: alpha,
      outOfGamut,
    };
  }

  if (fnName === 'oklab') {
    const split = splitSlashArgs(body);
    if (!split) return null;
    const tokens = split.mainPart.split(/\s+/).filter(Boolean);
    if (tokens.length !== 3) return null;

    const lVal = parseComponent(tokens[0], 1);
    const aVal = parseComponent(tokens[1], 0.4);
    const bVal = parseComponent(tokens[2], 0.4);
    const alpha = parseAlpha(split.alphaPart);
    if (lVal === null || aVal === null || bVal === null || alpha === null) {
      return null;
    }
    return oklabToSrgb(clamp01(lVal), aVal, bVal, alpha);
  }

  if (fnName === 'oklch') {
    const split = splitSlashArgs(body);
    if (!split) return null;
    const tokens = split.mainPart.split(/\s+/).filter(Boolean);
    if (tokens.length !== 3) return null;

    const lVal = parseComponent(tokens[0], 1);
    const cVal = parseComponent(tokens[1], 0.4);
    const hDeg = parseHueDeg(tokens[2]);
    const alpha = parseAlpha(split.alphaPart);
    if (lVal === null || cVal === null || hDeg === null || alpha === null) {
      return null;
    }

    const chroma = Math.max(0, cVal);
    const hRad = (hDeg * Math.PI) / 180;
    return oklabToSrgb(clamp01(lVal), chroma * Math.cos(hRad), chroma * Math.sin(hRad), alpha);
  }

  return null;
}

export function compositeOver(fg: SrgbColor, bg: SrgbColor): SrgbColor {
  const outA = fg.a + bg.a * (1 - fg.a);
  if (outA <= 0) {
    return { r: 0, g: 0, b: 0, a: 0 };
  }
  return {
    r: clamp01((fg.r * fg.a + bg.r * bg.a * (1 - fg.a)) / outA),
    g: clamp01((fg.g * fg.a + bg.g * bg.a * (1 - fg.a)) / outA),
    b: clamp01((fg.b * fg.a + bg.b * bg.a * (1 - fg.a)) / outA),
    a: clamp01(outA),
  };
}

export function srgbChannelToLinear(c: number): number {
  const clamped = clamp01(c);
  return clamped <= 0.04045 ? clamped / 12.92 : Math.pow((clamped + 0.055) / 1.055, 2.4);
}

export function relativeLuminance(color: Pick<SrgbColor, 'r' | 'g' | 'b'>): number {
  return (
    0.2126 * srgbChannelToLinear(color.r) +
    0.7152 * srgbChannelToLinear(color.g) +
    0.0722 * srgbChannelToLinear(color.b)
  );
}

export function contrastRatio(fg: SrgbColor, bg: SrgbColor): number {
  const effectiveFg = fg.a < 1 ? compositeOver(fg, bg) : fg;
  const l1 = relativeLuminance(effectiveFg);
  const l2 = relativeLuminance(bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

export function srgbToHex(color: Pick<SrgbColor, 'r' | 'g' | 'b'>): string {
  const toByteHex = (channel: number): string =>
    Math.round(clamp01(channel) * 255)
      .toString(16)
      .padStart(2, '0');
  return `#${toByteHex(color.r)}${toByteHex(color.g)}${toByteHex(color.b)}`;
}

export async function resolveCssVarColor(page: Page, varName: string): Promise<SrgbColor> {
  const normalizedName = varName.startsWith('--') ? varName : `--${varName}`;
  const resolution = await page.evaluate((name) => {
    const declaredValue = window
      .getComputedStyle(document.documentElement)
      .getPropertyValue(name)
      .trim();
    if (!declaredValue) {
      return { declaredValue: '', rawColor: '', inheritedFallback: false };
    }

    const wrapA = document.createElement('span');
    wrapA.style.position = 'fixed';
    wrapA.style.visibility = 'hidden';
    wrapA.style.pointerEvents = 'none';
    wrapA.style.color = 'rgb(1, 2, 3)';

    const wrapB = document.createElement('span');
    wrapB.style.position = 'fixed';
    wrapB.style.visibility = 'hidden';
    wrapB.style.pointerEvents = 'none';
    wrapB.style.color = 'rgb(254, 253, 252)';

    const probeA = document.createElement('span');
    probeA.style.color = `var(${name})`;
    const probeB = document.createElement('span');
    probeB.style.color = `var(${name})`;

    wrapA.appendChild(probeA);
    wrapB.appendChild(probeB);
    document.body.appendChild(wrapA);
    document.body.appendChild(wrapB);
    try {
      const colorA = window.getComputedStyle(probeA).color;
      const colorB = window.getComputedStyle(probeB).color;
      return {
        declaredValue,
        rawColor: colorA,
        inheritedFallback: colorA !== colorB,
      };
    } finally {
      wrapA.remove();
      wrapB.remove();
    }
  }, normalizedName);

  if (!resolution.declaredValue) {
    throw new Error(`CSS custom property ${normalizedName} is missing or empty on :root`);
  }
  if (resolution.inheritedFallback) {
    throw new Error(
      `CSS custom property ${normalizedName} resolved as invalid/inherited color (declared: "${resolution.declaredValue}")`,
    );
  }

  const parsed = parseCssColor(resolution.rawColor);
  if (!parsed) {
    throw new Error(
      `Unable to parse computed CSS color "${resolution.rawColor}" for variable ${normalizedName} (declared: "${resolution.declaredValue}")`,
    );
  }
  return parsed;
}

export async function resolveRootSurfaceColor(page: Page): Promise<SrgbColor> {
  return resolveCssVarColor(page, '--md-surface');
}

export async function measureElementColors(
  page: Page,
  target: string | Locator,
  options?: {
    fgProp?: MeasurableColorProp;
    includeSelfBg?: boolean;
  },
): Promise<ElementColorMeasurement | null> {
  const fgProp: MeasurableColorProp = options?.fgProp ?? 'color';
  const includeSelfBg = options?.includeSelfBg ?? true;

  const measured =
    typeof target === 'string'
      ? await page.evaluate(
          ({ selector, prop, selfBg }) => {
            const el = document.querySelector(selector);
            if (!el) return null;
            const computed = window.getComputedStyle(el);
            const fgRaw = computed[prop];
            const bgStackRaw: string[] = [];
            let cur: Element | null = selfBg ? el : el.parentElement;
            while (cur) {
              bgStackRaw.push(window.getComputedStyle(cur).backgroundColor);
              cur = cur.parentElement;
            }
            return { fgRaw, bgStackRaw };
          },
          { selector: target, prop: fgProp, selfBg: includeSelfBg },
        )
      : await target.first().evaluate(
          (el, { prop, selfBg }) => {
            const computed = window.getComputedStyle(el);
            const fgRaw = computed[prop];
            const bgStackRaw: string[] = [];
            let cur: Element | null = selfBg ? el : el.parentElement;
            while (cur) {
              bgStackRaw.push(window.getComputedStyle(cur).backgroundColor);
              cur = cur.parentElement;
            }
            return { fgRaw, bgStackRaw };
          },
          { prop: fgProp, selfBg: includeSelfBg },
        );

  if (!measured) {
    return null;
  }

  const fg = parseCssColor(measured.fgRaw);
  if (!fg) {
    return null;
  }

  let bgAcc: SrgbColor = { r: 1, g: 1, b: 1, a: 1 };
  for (let i = measured.bgStackRaw.length - 1; i >= 0; i -= 1) {
    const layer = parseCssColor(measured.bgStackRaw[i]);
    if (layer && layer.a > 0) {
      bgAcc = compositeOver(layer, bgAcc);
    }
  }

  const effectiveFg =
    (fgProp !== 'backgroundColor' || !includeSelfBg) && fg.a > 0 && fg.a < 1
      ? compositeOver(fg, bgAcc)
      : fg;
  return {
    fg: effectiveFg,
    bg: bgAcc,
    ratio: contrastRatio(effectiveFg, bgAcc),
  };
}
