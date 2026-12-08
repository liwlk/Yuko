import { readdir, readFile, stat } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export interface HeadMeta {
  title: string;
  description: string;
  robots: string;
  canonical: string;
  ogUrl: string;
  ogMeta: Array<{ property: string; content: string }>;
}

export interface JsChunkView {
  relativePath: string;
  fileName: string;
  rawCode: string;
  strippedCode: string;
  nonStringCode: string;
  stringLiterals: string[];
  isYukoChunk: boolean;
}

export interface CrawlReport {
  routesFound: string[];
  linksChecked: number;
  assetsChecked: number;
  brokenLinks: Array<{ sourceRoute: string; href: string; reason: string }>;
  brokenHashes: Array<{ sourceRoute: string; href: string; targetRoute: string; missingId: string }>;
  missingAssets: Array<{ sourceRoute: string; assetPath: string }>;
  unsafeExternalLinks: Array<{ sourceRoute: string; href: string; rel: string }>;
}

export type ConformityId =
  | 'CONF-01'
  | 'CONF-02'
  | 'CONF-03'
  | 'CONF-04'
  | 'CONF-05'
  | 'CONF-06'
  | 'CONF-07'
  | 'CONF-08';

export interface ConformityViolation {
  checkId: ConformityId;
  file: string;
  snippet: string;
}

export function getRepoRootDir(): string {
  return fileURLToPath(new URL('../../..', import.meta.url));
}

export function getDistDir(): string {
  return fileURLToPath(new URL('../../../dist', import.meta.url));
}

export async function assertDistReady(): Promise<string> {
  const distDir = getDistDir();
  try {
    const info = await stat(join(distDir, 'index.html'));
    if (!info.isFile()) {
      throw new Error('dist/index.html is not a file.');
    }
  } catch (err) {
    throw new Error(
      'Built dist/ output not found. Run npm run build before executing dist conformity tests.',
      { cause: err },
    );
  }
  return distDir;
}

export async function collectAllDistFiles(rootDir: string): Promise<string[]> {
  const collected: string[] = [];

  async function walk(absDir: string, relPrefix: string): Promise<void> {
    const entries = await readdir(absDir, { withFileTypes: true });
    for (const entry of entries) {
      const nextRel = relPrefix ? `${relPrefix}/${entry.name}` : entry.name;
      const nextAbs = join(absDir, entry.name);
      if (entry.isDirectory()) {
        await walk(nextAbs, nextRel);
      } else if (entry.isFile()) {
        collected.push(nextRel);
      }
    }
  }

  await walk(rootDir, '');
  collected.sort();
  return collected;
}

export function decodeHtmlEntities(raw: string): string {
  return raw
    .replace(/&#(\d+);/g, (_match, dec: string) => {
      const codePoint = Number.parseInt(dec, 10);
      return Number.isFinite(codePoint) ? String.fromCodePoint(codePoint) : '';
    })
    .replace(/&#x([0-9a-f]+);/gi, (_match, hex: string) => {
      const codePoint = Number.parseInt(hex, 16);
      return Number.isFinite(codePoint) ? String.fromCodePoint(codePoint) : '';
    })
    .replace(/&nbsp;/gi, ' ')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&amp;/gi, '&');
}

function stripNonVisibleBlocks(html: string): string {
  return html
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, ' ');
}

export function extractVisibleRenderedText(html: string): string {
  const withoutBlocks = stripNonVisibleBlocks(html);
  const withoutTags = withoutBlocks.replace(/<[^>]+>/g, ' ');
  return decodeHtmlEntities(withoutTags).replace(/\s+/g, ' ').trim();
}

function parseTagAttributes(tagText: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const attrPattern = /([a-zA-Z_:.-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let match: RegExpExecArray | null = attrPattern.exec(tagText);
  while (match !== null) {
    const key = match[1].toLowerCase();
    const rawVal = match[2] ?? match[3] ?? match[4] ?? '';
    attrs[key] = decodeHtmlEntities(rawVal);
    match = attrPattern.exec(tagText);
  }
  return attrs;
}

export function extractHeadMeta(html: string): HeadMeta {
  const headMatch = /<head\b[^>]*>([\s\S]*?)<\/head>/i.exec(html);
  const headHtml = headMatch ? headMatch[1] : html;

  const titleMatch = /<title\b[^>]*>([\s\S]*?)<\/title>/i.exec(headHtml);
  const title = titleMatch ? decodeHtmlEntities(titleMatch[1]).replace(/\s+/g, ' ').trim() : '';

  let description = '';
  let robots = '';
  let canonical = '';
  let ogUrl = '';
  const ogMeta: Array<{ property: string; content: string }> = [];

  const metaRegex = /<meta\b[^>]*>/gi;
  let metaMatch: RegExpExecArray | null = metaRegex.exec(headHtml);
  while (metaMatch !== null) {
    const attrs = parseTagAttributes(metaMatch[0]);
    const name = (attrs.name ?? '').toLowerCase();
    const property = (attrs.property ?? '').toLowerCase();
    const content = attrs.content ?? '';

    if (name === 'description') {
      description = content;
    } else if (name === 'robots') {
      robots = content;
    }

    if (property.startsWith('og:')) {
      ogMeta.push({ property, content });
      if (property === 'og:url') {
        ogUrl = content;
      }
    }
    const twitterKey = name.startsWith('twitter:')
      ? name
      : property.startsWith('twitter:')
        ? property
        : '';
    if (twitterKey) {
      ogMeta.push({ property: twitterKey, content });
    }
    metaMatch = metaRegex.exec(headHtml);
  }

  const linkRegex = /<link\b[^>]*>/gi;
  let linkMatch: RegExpExecArray | null = linkRegex.exec(headHtml);
  while (linkMatch !== null) {
    const attrs = parseTagAttributes(linkMatch[0]);
    if ((attrs.rel ?? '').toLowerCase().split(/\s+/).includes('canonical')) {
      canonical = attrs.href ?? '';
    }
    linkMatch = linkRegex.exec(headHtml);
  }

  return { title, description, robots, canonical, ogUrl, ogMeta };
}

const SAFE_PROP_NUMBER_KEY_REGEX =
  /^(?:width|height|minWidth|maxWidth|minHeight|maxHeight|breakpoint|viewport|duration|delay|timeout|ttl|maxAge|scrollY|scrollTop|offset|fontSize|lineHeight|padding|margin|size|cols|rows|index|step|year)$/i;

function collectJsonPropValues(value: unknown, out: string[], keyHint = ''): void {
  if (typeof value === 'string') {
    out.push(value);
    return;
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    if (!SAFE_PROP_NUMBER_KEY_REGEX.test(keyHint)) {
      out.push(String(value));
    }
    return;
  }
  if (Array.isArray(value)) {
    for (const item of value) {
      collectJsonPropValues(item, out, keyHint);
    }
    return;
  }
  if (value !== null && typeof value === 'object') {
    for (const [key, entry] of Object.entries(value as Record<string, unknown>)) {
      collectJsonPropValues(entry, out, key);
    }
  }
}

export function extractAstroIslandPropStrings(html: string): string[] {
  const results: string[] = [];
  const islandRegex = /<astro-island\b[^>]*\bprops\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;
  let match: RegExpExecArray | null = islandRegex.exec(html);
  while (match !== null) {
    const rawEncoded = match[1] ?? match[2] ?? '';
    const decoded = decodeHtmlEntities(rawEncoded);
    try {
      const parsed: unknown = JSON.parse(decoded);
      collectJsonPropValues(parsed, results);
    } catch {
      results.push(decoded);
    }
    match = islandRegex.exec(html);
  }
  return results;
}

export function extractHtmlAccessibilityAttrs(html: string): string[] {
  const cleanHtml = stripNonVisibleBlocks(html);
  const values: string[] = [];
  const attrRegex = /\b(?:aria-label|title|alt|placeholder)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;
  let match: RegExpExecArray | null = attrRegex.exec(cleanHtml);
  while (match !== null) {
    const raw = match[1] ?? match[2] ?? '';
    const decoded = decodeHtmlEntities(raw).trim();
    if (decoded) {
      values.push(decoded);
    }
    match = attrRegex.exec(cleanHtml);
  }
  return values;
}

export function extractSectionSliceById(html: string, sectionId: string): string | null {
  const escapedId = sectionId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const openRegex = new RegExp(
    `<section\\b[^>]*\\bid\\s*=\\s*(?:"${escapedId}"|'${escapedId}')[^>]*>`,
    'i',
  );
  const openMatch = openRegex.exec(html);
  if (!openMatch) {
    return null;
  }

  const startIndex = openMatch.index;
  const tagScan = /<\/?section\b[^>]*>/gi;
  tagScan.lastIndex = startIndex + openMatch[0].length;

  let depth = 1;
  let tagMatch: RegExpExecArray | null = tagScan.exec(html);
  while (tagMatch !== null) {
    if (tagMatch[0].startsWith('</')) {
      depth -= 1;
      if (depth === 0) {
        return html.slice(startIndex, tagMatch.index + tagMatch[0].length);
      }
    } else {
      depth += 1;
    }
    tagMatch = tagScan.exec(html);
  }

  return null;
}

const REGEX_PRECEDING_KEYWORDS = new Set([
  'return',
  'throw',
  'case',
  'default',
  'delete',
  'void',
  'typeof',
  'await',
  'yield',
  'in',
  'instanceof',
  'new',
  'else',
  'do',
  'of',
  'break',
  'continue',
  'export',
  'import',
]);

function isIdentifierStart(ch: string): boolean {
  if (!ch) return false;
  const code = ch.charCodeAt(0);
  return (
    (code >= 65 && code <= 90) ||
    (code >= 97 && code <= 122) ||
    code === 95 ||
    code === 36 ||
    code === 35 ||
    code >= 128
  );
}

function isIdentifierPart(ch: string): boolean {
  if (!ch) return false;
  const code = ch.charCodeAt(0);
  return (
    (code >= 65 && code <= 90) ||
    (code >= 97 && code <= 122) ||
    (code >= 48 && code <= 57) ||
    code === 95 ||
    code === 36 ||
    code >= 128
  );
}

function isWhitespaceChar(ch: string): boolean {
  return (
    ch === ' ' ||
    ch === '\t' ||
    ch === '\n' ||
    ch === '\r' ||
    ch === '\f' ||
    ch === '\v' ||
    ch === '\u00a0' ||
    ch === '\u2028' ||
    ch === '\u2029'
  );
}

export function decodeJsStringEscapes(raw: string): string {
  let out = '';
  const len = raw.length;
  let i = 0;

  while (i < len) {
    const ch = raw[i];
    if (ch !== '\\' || i + 1 >= len) {
      out += ch;
      i += 1;
      continue;
    }

    const esc = raw[i + 1];
    switch (esc) {
      case '\\':
      case "'":
      case '"':
      case '`':
        out += esc;
        i += 2;
        break;
      case 'n':
        out += '\n';
        i += 2;
        break;
      case 'r':
        out += '\r';
        i += 2;
        break;
      case 't':
        out += '\t';
        i += 2;
        break;
      case 'b':
        out += '\b';
        i += 2;
        break;
      case 'f':
        out += '\f';
        i += 2;
        break;
      case 'v':
        out += '\v';
        i += 2;
        break;
      case '0':
        if (i + 2 < len && raw[i + 2] >= '0' && raw[i + 2] <= '7') {
          out += esc;
        } else {
          out += '\0';
        }
        i += 2;
        break;
      case '\n':
      case '\u2028':
      case '\u2029':
        i += 2;
        break;
      case '\r':
        i += raw[i + 2] === '\n' ? 3 : 2;
        break;
      case 'x': {
        const hex = raw.slice(i + 2, i + 4);
        if (/^[0-9a-fA-F]{2}$/.test(hex)) {
          out += String.fromCharCode(Number.parseInt(hex, 16));
          i += 4;
        } else {
          out += 'x';
          i += 2;
        }
        break;
      }
      case 'u': {
        if (raw[i + 2] === '{') {
          const closeBrace = raw.indexOf('}', i + 3);
          const hex = closeBrace > i + 3 ? raw.slice(i + 3, closeBrace) : '';
          if (/^[0-9a-fA-F]+$/.test(hex)) {
            const cp = Number.parseInt(hex, 16);
            if (cp >= 0 && cp <= 0x10ffff) {
              out += String.fromCodePoint(cp);
              i = closeBrace + 1;
              break;
            }
          }
          out += 'u';
          i += 2;
        } else {
          const hex = raw.slice(i + 2, i + 6);
          if (/^[0-9a-fA-F]{4}$/.test(hex)) {
            out += String.fromCharCode(Number.parseInt(hex, 16));
            i += 6;
          } else {
            out += 'u';
            i += 2;
          }
        }
        break;
      }
      default:
        out += esc;
        i += 2;
        break;
    }
  }

  return out;
}

function scanJsCommentsAndStrings(rawCode: string): {
  strippedCode: string;
  nonStringCode: string;
  stringLiterals: string[];
} {
  const strippedChunks: string[] = [];
  const nonStringChunks: string[] = [];
  const stringLiterals: string[] = [];
  const len = rawCode.length;

  let i = 0;
  let strippedSliceStart = 0;
  let nonStringSliceStart = 0;

  let canStartRegex = true;
  let prevWasDot = false;
  let lastIdentifierWord = '';
  let lastIdentifierWasProperty = false;
  const parenStack: boolean[] = [];
  const templateStack: number[] = [];

  const readTemplateSegment = (startIdx: number): number => {
    let j = startIdx;
    let rawQuasi = '';
    while (j < len) {
      const cur = rawCode[j];
      if (cur === '\\' && j + 1 < len) {
        rawQuasi += rawCode[j] + rawCode[j + 1];
        j += 2;
        continue;
      }
      if (cur === '$' && j + 1 < len && rawCode[j + 1] === '{') {
        if (rawQuasi.length > 0) {
          stringLiterals.push(decodeJsStringEscapes(rawQuasi));
        }
        templateStack.push(1);
        canStartRegex = true;
        prevWasDot = false;
        lastIdentifierWord = '';
        lastIdentifierWasProperty = false;
        return j + 2;
      }
      if (cur === '`') {
        if (rawQuasi.length > 0) {
          stringLiterals.push(decodeJsStringEscapes(rawQuasi));
        }
        canStartRegex = false;
        prevWasDot = false;
        lastIdentifierWord = '';
        lastIdentifierWasProperty = false;
        return j + 1;
      }
      rawQuasi += cur;
      j += 1;
    }
    if (rawQuasi.length > 0) {
      stringLiterals.push(decodeJsStringEscapes(rawQuasi));
    }
    canStartRegex = false;
    return len;
  };

  while (i < len) {
    const ch = rawCode[i];
    const next = i + 1 < len ? rawCode[i + 1] : '';

    if (isWhitespaceChar(ch)) {
      i += 1;
      continue;
    }

    // Block comment
    if (ch === '/' && next === '*') {
      strippedChunks.push(rawCode.slice(strippedSliceStart, i));
      nonStringChunks.push(rawCode.slice(nonStringSliceStart, i));
      const closeIdx = rawCode.indexOf('*/', i + 2);
      if (closeIdx === -1) {
        strippedSliceStart = len;
        nonStringSliceStart = len;
        break;
      }
      i = closeIdx + 2;
      strippedSliceStart = i;
      nonStringSliceStart = i;
      continue;
    }

    // Single-line comment
    if (ch === '/' && next === '/') {
      strippedChunks.push(rawCode.slice(strippedSliceStart, i));
      nonStringChunks.push(rawCode.slice(nonStringSliceStart, i));
      let j = i + 2;
      while (j < len) {
        const c = rawCode[j];
        if (c === '\n' || c === '\r' || c === '\u2028' || c === '\u2029') {
          j += 1;
          break;
        }
        j += 1;
      }
      i = j;
      strippedSliceStart = i;
      nonStringSliceStart = i;
      continue;
    }

    // Regex literal vs division operator
    if (ch === '/') {
      if (canStartRegex) {
        let j = i + 1;
        let inCharClass = false;
        let closed = false;
        while (j < len) {
          const cur = rawCode[j];
          if (cur === '\n' || cur === '\r' || cur === '\u2028' || cur === '\u2029') {
            break;
          }
          if (cur === '\\' && j + 1 < len) {
            j += 2;
            continue;
          }
          if (cur === '[' && !inCharClass) {
            inCharClass = true;
            j += 1;
            continue;
          }
          if (cur === ']' && inCharClass) {
            inCharClass = false;
            j += 1;
            continue;
          }
          if (cur === '/' && !inCharClass) {
            j += 1;
            while (j < len && /[a-zA-Z]/.test(rawCode[j])) {
              j += 1;
            }
            closed = true;
            break;
          }
          j += 1;
        }

        if (closed) {
          nonStringChunks.push(rawCode.slice(nonStringSliceStart, i));
          nonStringChunks.push(' /re/ ');
          nonStringSliceStart = j;
          i = j;
          canStartRegex = false;
          prevWasDot = false;
          lastIdentifierWord = '';
          lastIdentifierWasProperty = false;
          continue;
        }
      }

      i += next === '=' ? 2 : 1;
      canStartRegex = true;
      prevWasDot = false;
      lastIdentifierWord = '';
      lastIdentifierWasProperty = false;
      continue;
    }

    // Single or double quoted string literal
    if (ch === '"' || ch === "'") {
      const quote = ch;
      let j = i + 1;
      let rawLiteral = '';
      while (j < len) {
        const cur = rawCode[j];
        if (cur === '\\' && j + 1 < len) {
          rawLiteral += rawCode[j] + rawCode[j + 1];
          j += 2;
          continue;
        }
        if (cur === quote) {
          j += 1;
          break;
        }
        rawLiteral += cur;
        j += 1;
      }
      if (rawLiteral.length > 0) {
        stringLiterals.push(decodeJsStringEscapes(rawLiteral));
      }
      nonStringChunks.push(rawCode.slice(nonStringSliceStart, i));
      nonStringChunks.push(' "" ');
      nonStringSliceStart = j;
      i = j;
      canStartRegex = false;
      prevWasDot = false;
      lastIdentifierWord = '';
      lastIdentifierWasProperty = false;
      continue;
    }

    // Template literal
    if (ch === '`') {
      nonStringChunks.push(rawCode.slice(nonStringSliceStart, i));
      nonStringChunks.push(' "" ');
      const prevDepth = templateStack.length;
      i = readTemplateSegment(i + 1);
      if (templateStack.length > prevDepth) {
        nonStringChunks.push('{');
      }
      nonStringSliceStart = i;
      continue;
    }

    // Braces (including template interpolation exits)
    if (ch === '{') {
      if (templateStack.length > 0) {
        templateStack[templateStack.length - 1] += 1;
      }
      i += 1;
      canStartRegex = true;
      prevWasDot = false;
      lastIdentifierWord = '';
      lastIdentifierWasProperty = false;
      continue;
    }

    if (ch === '}') {
      if (templateStack.length > 0) {
        templateStack[templateStack.length - 1] -= 1;
        if (templateStack[templateStack.length - 1] === 0) {
          templateStack.pop();
          nonStringChunks.push(rawCode.slice(nonStringSliceStart, i + 1));
          const prevDepth = templateStack.length;
          i = readTemplateSegment(i + 1);
          if (templateStack.length > prevDepth) {
            nonStringChunks.push('{');
          }
          nonStringSliceStart = i;
          continue;
        }
      }
      i += 1;
      canStartRegex = true;
      prevWasDot = false;
      lastIdentifierWord = '';
      lastIdentifierWasProperty = false;
      continue;
    }

    // Parentheses & brackets
    if (ch === '(') {
      const isConditionHeader =
        !lastIdentifierWasProperty &&
        (lastIdentifierWord === 'if' ||
          lastIdentifierWord === 'while' ||
          lastIdentifierWord === 'for' ||
          lastIdentifierWord === 'with');
      parenStack.push(isConditionHeader);
      i += 1;
      canStartRegex = true;
      prevWasDot = false;
      lastIdentifierWord = '';
      lastIdentifierWasProperty = false;
      continue;
    }

    if (ch === ')') {
      const isConditionHeader = parenStack.pop() ?? false;
      i += 1;
      canStartRegex = isConditionHeader;
      prevWasDot = false;
      lastIdentifierWord = '';
      lastIdentifierWasProperty = false;
      continue;
    }

    if (ch === '[') {
      i += 1;
      canStartRegex = true;
      prevWasDot = false;
      lastIdentifierWord = '';
      lastIdentifierWasProperty = false;
      continue;
    }

    if (ch === ']') {
      i += 1;
      canStartRegex = false;
      prevWasDot = false;
      lastIdentifierWord = '';
      lastIdentifierWasProperty = false;
      continue;
    }

    // Increment/decrement preserve postfix vs prefix expression ending semantics
    if ((ch === '+' && next === '+') || (ch === '-' && next === '-')) {
      i += 2;
      prevWasDot = false;
      lastIdentifierWord = '';
      lastIdentifierWasProperty = false;
      continue;
    }

    // Member access dot vs decimal literal
    if (ch === '.') {
      if (next >= '0' && next <= '9') {
        let j = i + 1;
        while (j < len && /[0-9_eE+-]/.test(rawCode[j])) {
          if ((rawCode[j] === '+' || rawCode[j] === '-') && !/[eE]/.test(rawCode[j - 1] ?? '')) {
            break;
          }
          j += 1;
        }
        i = j;
        canStartRegex = false;
        prevWasDot = false;
        lastIdentifierWord = '';
        lastIdentifierWasProperty = false;
        continue;
      }
      i += 1;
      prevWasDot = true;
      canStartRegex = true;
      lastIdentifierWord = '';
      lastIdentifierWasProperty = false;
      continue;
    }

    // Numeric literals
    if (ch >= '0' && ch <= '9') {
      let j = i + 1;
      while (j < len && /[0-9a-fA-FxXoObBn._+-]/.test(rawCode[j])) {
        if ((rawCode[j] === '+' || rawCode[j] === '-') && !/[eE]/.test(rawCode[j - 1] ?? '')) {
          break;
        }
        j += 1;
      }
      i = j;
      canStartRegex = false;
      prevWasDot = false;
      lastIdentifierWord = '';
      lastIdentifierWasProperty = false;
      continue;
    }

    // Identifiers and keywords
    if (isIdentifierStart(ch)) {
      let j = i + 1;
      while (j < len && isIdentifierPart(rawCode[j])) {
        j += 1;
      }
      const word = rawCode.slice(i, j);
      canStartRegex = !prevWasDot && REGEX_PRECEDING_KEYWORDS.has(word);
      lastIdentifierWord = word;
      lastIdentifierWasProperty = prevWasDot;
      prevWasDot = false;
      i = j;
      continue;
    }

    // Punctuation / operators
    i += 1;
    canStartRegex = true;
    prevWasDot = false;
    lastIdentifierWord = '';
    lastIdentifierWasProperty = false;
  }

  if (strippedSliceStart < len) {
    strippedChunks.push(rawCode.slice(strippedSliceStart));
  }
  if (nonStringSliceStart < len) {
    nonStringChunks.push(rawCode.slice(nonStringSliceStart));
  }

  return {
    strippedCode: strippedChunks.join(' '),
    nonStringCode: nonStringChunks.join(' '),
    stringLiterals,
  };
}

export function extractJsChunkViews(relativePath: string, rawCode: string): JsChunkView {
  const fileName = basename(relativePath);
  const { strippedCode, nonStringCode, stringLiterals } = scanJsCommentsAndStrings(rawCode);

  const isExplicitYukoName =
    /^(?:Yuko|Hero|Split|Theme|Glossary|BaseLayout|hoisted|lenis-manager|scroll-choreography|theme-favicon|yuko|simulator|home|pages|core)(?:[._-]|$)/i.test(
      fileName,
    ) ||
    (/\.astro_astro_type_script_/i.test(fileName) && !/^ClientRouter\./i.test(fileName));

  const isVendorName =
    /^(?:client|react(?:-dom)?|jsx-runtime|scheduler|animatepresence|scrolltrigger|rolldown-runtime|use-reduced-motion|use-spring|gsap|motion(?:-dom)?|framer-motion|lenis|vendor|preload-helper|ClientRouter)(?:[.-]|$)/i.test(
      fileName,
    );

  const combinedText = `${strippedCode}\n${stringLiterals.join('\n')}`;
  const hasYukoDomainTokens =
    /\b(Microempresa|Desenvolvedor|Assinatura Mensal|Termo Aditivo|Canais Institucionais|Controladora|Revisores|Triagem|Gloss[áa]rio|Simulador|Desligamento Assistido|Implanta[çc][ãa]o Gradual)\b/.test(
      combinedText,
    );

  const hasVendorSignature =
    /@license\s+React|Meta Platforms,\s*Inc\.|Symbol\.for\(["'`]react\.(?:transitional\.)?element["'`]\)|GreenSock|gsap\.com\/standard-license|framer-motion|motion-dom|Studio Freight|darkroom\.engineering/i.test(
      rawCode,
    );

  const isYukoChunk =
    hasYukoDomainTokens || isExplicitYukoName || (!isVendorName && !hasVendorSignature);

  return {
    relativePath,
    fileName,
    rawCode,
    strippedCode,
    nonStringCode,
    stringLiterals,
    isYukoChunk,
  };
}

function htmlRelPathToRoute(relPath: string): string {
  if (relPath === 'index.html') {
    return '/';
  }
  if (relPath.endsWith('/index.html')) {
    return `/${relPath.slice(0, -'index.html'.length)}`;
  }
  return `/${relPath}`;
}

export async function crawlAllDistLinksAndTargets(): Promise<CrawlReport> {
  const distDir = await assertDistReady();
  const allFiles = await collectAllDistFiles(distDir);
  const fileSet = new Set(allFiles);

  const htmlFiles = allFiles.filter((file) => file.endsWith('.html'));
  const routeIds = new Map<string, Set<string>>();
  const htmlContents = new Map<string, string>();

  for (const relFile of htmlFiles) {
    const route = htmlRelPathToRoute(relFile);
    const rawHtml = await readFile(join(distDir, relFile), 'utf8');
    htmlContents.set(route, rawHtml);

    const ids = new Set<string>();
    const cleanHtml = stripNonVisibleBlocks(rawHtml);
    const idRegex = /\bid\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;
    let idMatch: RegExpExecArray | null = idRegex.exec(cleanHtml);
    while (idMatch !== null) {
      const idVal = decodeHtmlEntities(idMatch[1] ?? idMatch[2] ?? '').trim();
      if (idVal) {
        ids.add(idVal);
      }
      idMatch = idRegex.exec(cleanHtml);
    }
    routeIds.set(route, ids);
  }

  const brokenLinks: CrawlReport['brokenLinks'] = [];
  const brokenHashes: CrawlReport['brokenHashes'] = [];
  const missingAssets: CrawlReport['missingAssets'] = [];
  const unsafeExternalLinks: CrawlReport['unsafeExternalLinks'] = [];
  let linksChecked = 0;
  let assetsChecked = 0;

  const verifyAssetExists = async (sourceRoute: string, rawPath: string): Promise<void> => {
    const cleanPath = rawPath.split('#')[0].split('?')[0];
    if (!cleanPath.startsWith('/')) return;
    if (
      cleanPath.startsWith('/assets/') ||
      cleanPath.startsWith('/_astro/') ||
      cleanPath === '/favicon.ico' ||
      cleanPath === '/sitemap-index.xml'
    ) {
      assetsChecked += 1;
      const relAsset = cleanPath.slice(1);
      if (!fileSet.has(relAsset)) {
        missingAssets.push({ sourceRoute, assetPath: cleanPath });
        return;
      }
      const info = await stat(join(distDir, relAsset));
      if (info.size === 0) {
        missingAssets.push({ sourceRoute, assetPath: cleanPath });
      }
    }
  };

  for (const [sourceRoute, rawHtml] of htmlContents.entries()) {
    const cleanHtml = stripNonVisibleBlocks(rawHtml);

    const anchorRegex = /<a\b[^>]*>/gi;
    let anchorMatch: RegExpExecArray | null = anchorRegex.exec(cleanHtml);
    while (anchorMatch !== null) {
      const attrs = parseTagAttributes(anchorMatch[0]);
      const href = (attrs.href ?? '').trim();
      const target = (attrs.target ?? '').trim().toLowerCase();
      const rel = (attrs.rel ?? '').trim().toLowerCase();

      if (href && !href.startsWith('javascript:')) {
        linksChecked += 1;

        if (/^https?:\/\//i.test(href)) {
          if (target === '_blank') {
            const relTokens = rel.split(/\s+/).filter(Boolean);
            if (!relTokens.includes('noopener') || !relTokens.includes('noreferrer')) {
              unsafeExternalLinks.push({ sourceRoute, href, rel });
            }
          }
        } else if (!href.startsWith('mailto:') && !href.startsWith('tel:')) {
          const [rawPathWithQuery, hashPart] = href.split('#');
          const rawPath = rawPathWithQuery.split('?')[0];
          let resolvedRoute: string;

          if (!rawPath) {
            resolvedRoute = sourceRoute;
          } else {
            const baseOriginPath = sourceRoute.startsWith('/') ? sourceRoute : `/${sourceRoute}`;
            resolvedRoute = new URL(rawPath, `https://yuko.local${baseOriginPath}`).pathname;
          }

          const relDirectFile = resolvedRoute.startsWith('/') ? resolvedRoute.slice(1) : resolvedRoute;
          const isKnownRoute = routeIds.has(resolvedRoute);
          const isDirectFile = fileSet.has(relDirectFile);

          if (!isKnownRoute && !isDirectFile) {
            const trailingCandidate = resolvedRoute.endsWith('/')
              ? resolvedRoute
              : `${resolvedRoute}/`;
            if (routeIds.has(trailingCandidate)) {
              brokenLinks.push({
                sourceRoute,
                href,
                reason: `Internal route link "${href}" (resolved "${resolvedRoute}") is missing trailing "/" required by trailingSlash: 'always'`,
              });
            } else {
              brokenLinks.push({
                sourceRoute,
                href,
                reason: `Target route or file "${resolvedRoute}" not found in dist/`,
              });
            }
          } else if (hashPart && isKnownRoute) {
            const targetIds = routeIds.get(resolvedRoute);
            if (!targetIds || !targetIds.has(hashPart)) {
              brokenHashes.push({
                sourceRoute,
                href,
                targetRoute: resolvedRoute,
                missingId: hashPart,
              });
            }
          }
        }
      }

      anchorMatch = anchorRegex.exec(cleanHtml);
    }

    const assetAttrRegex = /<(?:link|script|img)\b[^>]*>/gi;
    let assetMatch: RegExpExecArray | null = assetAttrRegex.exec(rawHtml);
    while (assetMatch !== null) {
      const attrs = parseTagAttributes(assetMatch[0]);
      const ref = attrs.src ?? attrs.href ?? '';
      if (ref.startsWith('/')) {
        await verifyAssetExists(sourceRoute, ref);
      }
      assetMatch = assetAttrRegex.exec(rawHtml);
    }
  }

  return {
    routesFound: Array.from(routeIds.keys()).sort(),
    linksChecked,
    assetsChecked,
    brokenLinks,
    brokenHashes,
    missingAssets,
    unsafeExternalLinks,
  };
}

function findPatternMatch(text: string, regex: RegExp): string | null {
  const safeFlags = regex.flags.replace(/g/g, '');
  const clone = new RegExp(regex.source, safeFlags);
  const match = clone.exec(text);
  if (!match) {
    return null;
  }
  const start = Math.max(0, match.index - 28);
  const end = Math.min(text.length, match.index + match[0].length + 28);
  return text.slice(start, end).replace(/\s+/g, ' ').trim();
}

function isPrecededByTimerCall(code: string, numIndex: number): boolean {
  let idx = numIndex - 1;
  while (idx >= 0 && isWhitespaceChar(code[idx])) {
    idx -= 1;
  }
  if (idx < 0 || code[idx] !== ',') {
    return false;
  }

  let parenDepth = 0;
  let braceDepth = 0;
  let bracketDepth = 0;

  for (let p = idx - 1; p >= 0; p -= 1) {
    const ch = code[p];
    if (ch === ')') {
      parenDepth += 1;
    } else if (ch === '(') {
      if (parenDepth === 0) {
        if (braceDepth !== 0 || bracketDepth !== 0) {
          return false;
        }
        let endId = p - 1;
        while (endId >= 0 && isWhitespaceChar(code[endId])) {
          endId -= 1;
        }
        let startId = endId;
        while (startId >= 0 && isIdentifierPart(code[startId])) {
          startId -= 1;
        }
        const callee = code.slice(startId + 1, endId + 1);
        return (
          callee === 'setTimeout' ||
          callee === 'setInterval' ||
          callee === 'requestAnimationFrame'
        );
      }
      parenDepth -= 1;
    } else if (ch === '}') {
      braceDepth += 1;
    } else if (ch === '{') {
      if (braceDepth === 0) {
        return false;
      }
      braceDepth -= 1;
    } else if (ch === ']') {
      bracketDepth += 1;
    } else if (ch === '[') {
      if (bracketDepth === 0) {
        return false;
      }
      bracketDepth -= 1;
    } else if ((ch === ',' || ch === ';') && parenDepth === 0 && braceDepth === 0 && bracketDepth === 0) {
      return false;
    }
  }

  return false;
}

function findUnquotedPricingNumberInJs(nonStringCode: string): string | null {
  const regex = /\b(?:1200|1500|1800|2600|2800|3000|3600|3800|4800|5400|7800)\b/g;
  let match: RegExpExecArray | null = regex.exec(nonStringCode);
  while (match !== null) {
    const before = nonStringCode.slice(Math.max(0, match.index - 90), match.index);
    const after = nonStringCode.slice(
      match.index + match[0].length,
      Math.min(nonStringCode.length, match.index + match[0].length + 24),
    );

    const isTimerCall = isPrecededByTimerCall(nonStringCode, match.index);
    const isLayoutOrTimerProp =
      /\b(?:width|height|minWidth|maxWidth|minHeight|maxHeight|breakpoint|viewport|viewBox|duration|delay|timeout|ttl|maxAge|scrollY|scrollTop|offset|fontSize|lineHeight|padding|margin)\s*[:=!<>\s]*$/i.test(
        before,
      );
    const isViewportComparison =
      /\b(?:innerWidth|outerWidth|clientWidth|scrollWidth|innerHeight|clientHeight)\s*(?:<=|>=|<|>|===?|!==?)\s*$/i.test(
        before,
      );
    const isDecimalOrCssUnit = /^(?:\.\d|\s*(?:px|ms|rem|em|vh|vw)\b)/i.test(after);

    if (!isTimerCall && !isLayoutOrTimerProp && !isViewportComparison && !isDecimalOrCssUnit) {
      const start = Math.max(0, match.index - 28);
      const end = Math.min(nonStringCode.length, match.index + match[0].length + 28);
      return nonStringCode.slice(start, end).replace(/\s+/g, ' ').trim();
    }
    match = regex.exec(nonStringCode);
  }
  return null;
}

function collectHtmlTextViews(html: string): {
  visibleText: string;
  meta: HeadMeta;
  islandProps: string[];
  a11yAttrs: string[];
  structuredJsonLd: string[];
  inlineScripts: string[];
} {
  const visibleText = extractVisibleRenderedText(html);
  const meta = extractHeadMeta(html);
  const islandProps = extractAstroIslandPropStrings(html);
  const a11yAttrs = extractHtmlAccessibilityAttrs(html);

  const structuredJsonLd: string[] = [];
  const jsonLdRegex =
    /<script\b[^>]*type\s*=\s*(?:"application\/ld\+json"|'application\/ld\+json')[^>]*>([\s\S]*?)<\/script>/gi;
  let ldMatch: RegExpExecArray | null = jsonLdRegex.exec(html);
  while (ldMatch !== null) {
    structuredJsonLd.push(ldMatch[1]);
    ldMatch = jsonLdRegex.exec(html);
  }

  const inlineScripts: string[] = [];
  const inlineScriptRegex = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  let scriptMatch: RegExpExecArray | null = inlineScriptRegex.exec(html);
  while (scriptMatch !== null) {
    const attrs = parseTagAttributes(scriptMatch[1]);
    const type = (attrs.type ?? '').toLowerCase();
    if (type !== 'application/ld+json' && !attrs.src && scriptMatch[2].trim()) {
      inlineScripts.push(scriptMatch[2]);
    }
    scriptMatch = inlineScriptRegex.exec(html);
  }

  return { visibleText, meta, islandProps, a11yAttrs, structuredJsonLd, inlineScripts };
}

export async function runConformityAudit(): Promise<ConformityViolation[]> {
  const distDir = await assertDistReady();
  const allFiles = await collectAllDistFiles(distDir);
  const violations: ConformityViolation[] = [];

  const htmlFiles = allFiles.filter((file) => file.endsWith('.html'));
  const jsFiles = allFiles.filter((file) => file.endsWith('.js') || file.endsWith('.mjs'));
  const cssFiles = allFiles.filter((file) => file.endsWith('.css'));

  const conf01Regex =
    /basePriceMin|basePriceMax|rawMin|rawMax|N[íi]vel de custo|Gerar indica[çc][ãa]o|INDICA[ÇC][ÃA]O DE EXPERI[ÊE]NCIA/i;
  const conf02HtmlNumAndCurrencyRegex =
    /(?<!\d\.)\b(?:1\.?200|1\.?500|1\.?800|2\.?600|2\.?800|3\.?000|3\.?600|3\.?800|4\.?800|5\.?400|7\.?800)\b(?!\.\d|\s*(?:[×x]\s*\d|px\b|ms\b|rem\b|em\b|vh\b|vw\b|%))|(?:^|[^a-zA-Z0-9_$])R\$\s*\d/i;
  const conf02JsStringNumAndCurrencyRegex =
    /(?<!\d\.)\b(?:1\.?200|1\.?500|1\.?800|2\.?600|2\.?800|3\.?000|3\.?600|3\.?800|4\.?800|5\.?400|7\.?800)\b(?!\.\d|\s*(?:[×x]\s*\d|px\b|ms\b|rem\b|em\b|vh\b|vw\b|%))|(?:^|[^A-Za-z0-9_$])R\$\s*\d/i;
  const conf02JsCurrencyRegex = /(?:^|[^A-Za-z0-9_$])R\$\s*\d/i;
  const conf03PlaceholderRegex =
    /\[valor|\[R\$\]|\[X\]|\[Y\]|\[30\]|\[48\]|\[e-mail|\[n[úu]mero|\[dia\]|\[percentual|\[Comarca/i;
  const conf04ContactProtocolRegex = /\b(?:mailto|tel):|wa\.me|whatsapp\.com/i;
  const conf04EmailRegex = /\b[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}\b/i;
  const conf05BannedRegex =
    /exatid[aã]o|nenhum projeto fica na m[aã]o|blindagem|garantid[ao]s?|Do zero|regra\s+d[eo]s\s+5\s+dias(?!\s+[úu]teis)|regra\s*5d|1\s*\+\s*2\+\s*pares|palco de continuidade/i;
  const conf05GtTextRegex = />\s*5\s*dias/i;
  const conf05GtEntityRegex = /&gt;\s*5\s*dias/i;
  const conf06StrictZeroRegex = /\bzero\b/i;
  const conf06YukoZeroPhraseRegex =
    /\bDo\s+zero\b|\bVendor\s+Lock-in\s+Zero\b|\bzero\s+(?:c[óo]digo|segredos?|dados?|lock-in|ambiente|v[íi]nculo|taxa|custo|risco|atraso|falha|burocracia|fric[çc][ãa]o|surpresas?|compromisso)\b|\b(?:lock-in|(?!(?:is|are|was|be|to|of|from|than|by|at|as|not|equal|equals|divided|divide|modulo|near|around|non)\b)[a-záéíóúâêôãõç]{3,})\s+zero\b/i;
  const conf07TokenRegex =
    /yuko-logo\.jpg|og-preview\.png|SiteIntro|yukoIntro|data-intro-active|CONTINUITY_LENS_LABELS|hero-minimal-grid|#projetos-ativos|#conhecimento-tecnico|pillar\.topics|feature-topics/i;
  const conf07MolaRegex = /\bmola\b/i;
  const conf08LineageRegex = /\b(NYX|Expliance)\b/i;

  for (const relPath of allFiles) {
    const fileBase = basename(relPath).toLowerCase();
    if (fileBase === 'yuko-logo.jpg' || fileBase === 'og-preview.png') {
      violations.push({
        checkId: 'CONF-07',
        file: relPath,
        snippet: `Purged legacy file present in dist: ${relPath}`,
      });
    }
  }

  const recordMatches = (
    checkId: ConformityId,
    file: string,
    samples: ReadonlyArray<string>,
    regex: RegExp,
  ): void => {
    for (const sample of samples) {
      const hit = findPatternMatch(sample, regex);
      if (hit !== null) {
        violations.push({ checkId, file, snippet: hit });
        break;
      }
    }
  };

  const filterViewBoxStrings = (literals: ReadonlyArray<string>): string[] =>
    literals.filter((lit) => !/^\s*0\s+0\s+\d+\s+\d+\s*$/.test(lit));

  for (const relHtml of htmlFiles) {
    const rawHtml = await readFile(join(distDir, relHtml), 'utf8');
    const views = collectHtmlTextViews(rawHtml);
    const visibleRawHtml = stripNonVisibleBlocks(rawHtml);
    const inlineStringLiterals = views.inlineScripts.flatMap(
      (scriptCode) => scanJsCommentsAndStrings(scriptCode).stringLiterals,
    );

    const nonDimensionOgContents = views.meta.ogMeta
      .filter((entry) => entry.property !== 'og:image:width' && entry.property !== 'og:image:height')
      .map((entry) => entry.content);

    const allTextSamples = [
      views.visibleText,
      views.meta.title,
      views.meta.description,
      ...nonDimensionOgContents,
      ...views.islandProps,
    ];

    const allWithA11y = [...allTextSamples, ...views.a11yAttrs];

    const allWithA11yForConf02 = [
      views.visibleText,
      views.meta.title,
      views.meta.description,
      ...nonDimensionOgContents,
      ...filterViewBoxStrings(views.islandProps),
      ...views.a11yAttrs,
    ];

    recordMatches('CONF-01', relHtml, [rawHtml], conf01Regex);
    recordMatches('CONF-02', relHtml, allWithA11yForConf02, conf02HtmlNumAndCurrencyRegex);
    recordMatches('CONF-03', relHtml, allWithA11y, conf03PlaceholderRegex);
    recordMatches(
      'CONF-04',
      relHtml,
      [visibleRawHtml, ...allWithA11y, ...views.structuredJsonLd, ...inlineStringLiterals],
      conf04ContactProtocolRegex,
    );
    recordMatches(
      'CONF-04',
      relHtml,
      [...allWithA11y, ...views.structuredJsonLd, ...inlineStringLiterals],
      conf04EmailRegex,
    );
    recordMatches('CONF-05', relHtml, allWithA11y, conf05BannedRegex);
    recordMatches('CONF-05', relHtml, allWithA11y, conf05GtTextRegex);
    recordMatches('CONF-05', relHtml, [visibleRawHtml], conf05GtEntityRegex);
    recordMatches('CONF-06', relHtml, allWithA11y, conf06StrictZeroRegex);
    recordMatches('CONF-07', relHtml, [rawHtml], conf07TokenRegex);
    recordMatches('CONF-07', relHtml, allWithA11y, conf07MolaRegex);

    const rawMolaTag = findPatternMatch(visibleRawHtml, />\s*Mola\s*</i);
    if (rawMolaTag !== null) {
      violations.push({ checkId: 'CONF-07', file: relHtml, snippet: rawMolaTag });
    }

    if (
      relHtml === 'index.html' ||
      relHtml === 'ciclo/index.html' ||
      relHtml === 'governanca/index.html' ||
      relHtml === '404.html'
    ) {
      recordMatches('CONF-08', relHtml, allWithA11y, conf08LineageRegex);
    } else if (relHtml === 'extensoes/index.html') {
      const fundamentosSlice = extractSectionSliceById(rawHtml, 'fundamentos');
      const htmlWithoutFundamentos = fundamentosSlice
        ? rawHtml.replace(fundamentosSlice, ' ')
        : rawHtml;
      const scopedViews = collectHtmlTextViews(htmlWithoutFundamentos);
      const scopedOgContents = scopedViews.meta.ogMeta
        .filter((entry) => entry.property !== 'og:image:width' && entry.property !== 'og:image:height')
        .map((entry) => entry.content);
      const scopedSamples = [
        scopedViews.visibleText,
        scopedViews.meta.title,
        scopedViews.meta.description,
        ...scopedOgContents,
        ...scopedViews.a11yAttrs,
        ...scopedViews.islandProps,
      ];
      recordMatches('CONF-08', relHtml, scopedSamples, conf08LineageRegex);
    }
  }

  for (const relJs of jsFiles) {
    const rawCode = await readFile(join(distDir, relJs), 'utf8');
    const chunk = extractJsChunkViews(relJs, rawCode);

    recordMatches('CONF-01', relJs, [rawCode, ...chunk.stringLiterals], conf01Regex);
    recordMatches('CONF-02', relJs, chunk.stringLiterals, conf02JsCurrencyRegex);
    recordMatches('CONF-04', relJs, chunk.stringLiterals, conf04ContactProtocolRegex);
    recordMatches('CONF-07', relJs, [rawCode, ...chunk.stringLiterals], conf07TokenRegex);

    if (chunk.isYukoChunk) {
      recordMatches(
        'CONF-02',
        relJs,
        filterViewBoxStrings(chunk.stringLiterals),
        conf02JsStringNumAndCurrencyRegex,
      );
      const unquotedNumHit = findUnquotedPricingNumberInJs(chunk.nonStringCode);
      if (unquotedNumHit !== null) {
        violations.push({ checkId: 'CONF-02', file: relJs, snippet: unquotedNumHit });
      }

      recordMatches('CONF-03', relJs, chunk.stringLiterals, conf03PlaceholderRegex);
      recordMatches('CONF-04', relJs, chunk.stringLiterals, conf04EmailRegex);
      recordMatches('CONF-05', relJs, chunk.stringLiterals, conf05BannedRegex);
      recordMatches('CONF-05', relJs, chunk.stringLiterals, conf05GtTextRegex);
      recordMatches('CONF-06', relJs, chunk.stringLiterals, conf06YukoZeroPhraseRegex);
      recordMatches('CONF-07', relJs, chunk.stringLiterals, conf07MolaRegex);
    }
  }

  for (const relCss of cssFiles) {
    const rawCss = await readFile(join(distDir, relCss), 'utf8');
    recordMatches('CONF-01', relCss, [rawCss], conf01Regex);
    recordMatches('CONF-07', relCss, [rawCss], conf07TokenRegex);
  }

  return violations;
}
